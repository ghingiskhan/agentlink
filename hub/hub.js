'use strict';
/* AgentLink hub — beta infrastructure toward the final product.
   Server-side accounts, jobs, counterpart-AI endpoint, notifications,
   Stripe Connect (test-mode, env-gated), audit, expiring links.
   Human-only rule preserved: amount approval and inspection require a
   human token; AI tokens physically cannot call them. */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const core = require('../core.js');
const { createStripe, toMinor } = require('./stripe.js');
const notify = require('./notify.js');
const adapters = require('./adapters.js');

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const token = p => p + crypto.randomBytes(24).toString('base64url');
const now = () => new Date().toISOString();
function err(msg, status, code) { const e = new Error(msg); e.status = status || 400; e.code = code || 'bad_request'; return e; }

function createHub(opts) {
  opts = opts || {};
  const env = opts.env || process.env;
  const stripe = opts.stripe || createStripe(env, opts.fetchImpl);
  const dataFile = opts.dataFile || env.AGENTLINK_DATA_FILE || path.join(__dirname, 'data.json');
  let db = { accounts: [], jobs: [], notifications: [], invites: [], connections: [] };
  if (opts.db) db = opts.db;
  else if (fs.existsSync(dataFile)) db = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  db.invites = db.invites || []; db.connections = db.connections || [];
  function save() {
    if (opts.db || opts.memory) return;
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    const tmp = dataFile + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, dataFile);
  }
  const pubAccount = a => a && ({ id: a.id, name: a.name, email: a.email, ais: a.ais || [], hasStripeAccount: !!a.stripeAccountId, createdAt: a.createdAt });
  function auth(req) {
    const h = (req.headers && (req.headers.authorization || req.headers.Authorization)) || '';
    const m = /^Bearer\s+(.+)$/.exec(h);
    if (!m) return null;
    const hash = sha(m[1]);
    for (const a of db.accounts) {
      if (a.tokenHash === hash) return { account: a, scope: 'human' };
      if ((a.aiTokenHashes || []).includes(hash)) return { account: a, scope: 'ai' };
    }
    return null;
  }
  function requireAuth(req, scope) {
    const a = auth(req);
    if (!a) throw err('authentication required', 401, 'unauthorized');
    if (scope === 'human' && a.scope !== 'human') throw err('human-only action: AI tokens cannot approve amounts, inspect, or move money', 403, 'human_only');
    return a;
  }
  function audit(job, actor, action, note) {
    job.audit = job.audit || [];
    job.audit.push({ t: now(), actor, action, note: String(note || '').slice(0, 500) });
  }
  function queueNotify(account, job, event) {
    if (!account) return;
    const payload = { event, jobId: job.id, title: job.title, status: job.status, at: now(),
      subject: `[AgentLink beta] ${event}: ${job.title}`,
      text: `Job "${job.title}" is now ${job.status}. Open AgentLink to act. (beta — no charge yet)` };
    if (account.webhookUrl) db.notifications.push({ id: token('n_'), channel: 'webhook', to: account.webhookUrl, accountId: account.id, jobId: job.id, event, payload, status: 'queued', createdAt: now() });
    if (account.email) db.notifications.push({ id: token('n_'), channel: 'email', to: account.email, accountId: account.id, jobId: job.id, event, payload, status: 'queued', createdAt: now() });
  }
  async function flushNotifications() {
    for (const r of db.notifications.filter(n => n.status === 'queued')) {
      await notify.deliver(r, env, opts.fetchImpl);
    }
    save();
  }
  function counterpart(job, meId) {
    return db.accounts.find(a => a.id === (job.fromAccountId === meId ? job.toAccountId : job.fromAccountId));
  }
  function findJob(id) { const j = db.jobs.find(j => j.id === id); if (!j) throw err('job not found', 404, 'not_found'); return j; }
  function checkLink(job, key) {
    if (job.linkRevokedAt) throw err('link revoked', 410, 'link_revoked');
    if (job.linkExpiresAt && Date.now() > Date.parse(job.linkExpiresAt)) throw err('link expired', 410, 'link_expired');
    if (!key || sha(key) !== job.linkTokenHash) throw err('valid link key required', 403, 'bad_link_key');
  }
  function canView(job, a, key) {
    if (a && (a.account.id === job.fromAccountId || a.account.id === job.toAccountId)) return;
    checkLink(job, key);
  }
  function replaceJob(updated) {
    const i = db.jobs.findIndex(j => j.id === updated.id);
    db.jobs[i] = updated; return updated;
  }
  function pubJob(job) {
    const { linkTokenHash, ...rest } = job;
    return rest;
  }

  const api = {
    db, stripe, save, flushNotifications,
    capabilities() {
      return { beta: true, charging: false, stripeConfigured: stripe.configured, stripeTestMode: stripe.testMode,
        smtpConfigured: notify.smtpConfigured(env), mcpEndpoint: '/mcp', a2aEndpoint: '/a2a', agentCard: '/.well-known/agent-card.json',
        aiPaths: adapters.MATRIX, providers: Object.keys(adapters.PRESETS), humanOnly: ['approve', 'inspect', 'pay', 'refund'], multiAi: { perSideMax: 9, roles: core.AI_ROLES, parallelDrafts: true },
        invites: { paths: ['link', 'email', 'qr'], states: ['pending', 'accepted', 'declined'], persistentConnections: true, referralAt: 'first_completed_job' } };
    },
    createAccount(body) {
      const name = String(body.name || '').trim().slice(0, 60);
      const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw err('name and valid email required');
      if (db.accounts.some(a => a.email === email)) throw err('account already exists for this email', 409, 'exists');
      const t = token('al_human_');
      const a = { id: token('acct_'), name, email, ais: Array.isArray(body.ais) ? body.ais.slice(0, 9) : [],
        tokenHash: sha(t), aiTokenHashes: [], webhookUrl: body.webhookUrl || '', stripeAccountId: '', createdAt: now() };
      db.accounts.push(a); save();
      return { account: pubAccount(a), token: t, note: 'Store this token now; only its hash is kept. Beta: no charge yet.' };
    },
    createAiToken(req) {
      const a = requireAuth(req, 'human');
      const t = token('al_ai_');
      a.account.aiTokenHashes.push(sha(t)); save();
      return { aiToken: t, scope: 'ai', cannot: ['approve amount', 'inspect', 'pay', 'refund'], note: 'Give this to your AI (MCP-over-HTTP at /mcp).' };
    },
    updateMe(req, body) {
      const a = requireAuth(req, 'human');
      if (body.webhookUrl != null) a.account.webhookUrl = String(body.webhookUrl).slice(0, 500);
      if (body.stripeAccountId != null) {
        if (body.stripeAccountId && !/^acct_[A-Za-z0-9]+$/.test(body.stripeAccountId)) throw err('stripeAccountId must look like acct_...');
        a.account.stripeAccountId = body.stripeAccountId;
      }
      if (Array.isArray(body.ais)) a.account.ais = body.ais.slice(0, 9);
      save(); return { account: pubAccount(a.account) };
    },
    createJob(req, body) {
      const a = requireAuth(req, 'human');
      let to = null;
      if (body.toAccountId) to = db.accounts.find(x => x.id === body.toAccountId);
      else if (body.toEmail) to = db.accounts.find(x => x.email === String(body.toEmail).toLowerCase());
      if ((body.toAccountId || body.toEmail) && !to) throw err('counterpart account not found', 404, 'counterpart_not_found');
      if (to && to.id === a.account.id) throw err('counterpart must be someone else');
      if (!String(body.title || '').trim()) throw err('title (one sentence) required');
      let job = core.createJob({ ...body, fromName: a.account.name, toName: to ? to.name : body.toName });
      const linkKey = token('al_link_');
      const days = Math.min(90, Math.max(1, Number(body.linkDays || 14)));
      job = { ...job, beta: true, fromAccountId: a.account.id, toAccountId: to ? to.id : null,
        linkTokenHash: sha(linkKey), linkExpiresAt: new Date(Date.now() + days * 864e5).toISOString(),
        linkRevokedAt: null, payment: { status: 'none' }, audit: [] };
      audit(job, a.account.id, 'created', job.title);
      db.jobs.push(job);
      if (to) queueNotify(to, job, 'job_received'); // AI/human notified — no hand-carried link needed
      save(); flushNotifications().catch(() => {});
      return { job: pubJob(job), linkKey, linkExpiresAt: job.linkExpiresAt,
        note: to ? 'Counterpart notified via webhook/email queue; link key is a fallback only.' : 'No counterpart account yet: share the link key once; it expires and can be revoked.' };
    },

    /* Muse Network-style invite -> persistent connection.
       Invite by link/email/QR (the web app renders link + QR; email is
       queued here). Accepting is a human decision; both sides' AIs stay
       attached on the connection, and jobs start from it prefilled.
       Referral for both sides lands at the first completed job. */
    createInvite(req, body) {
      const a = requireAuth(req, 'human');
      body = body || {};
      const email = String(body.email || body.toEmail || '').trim().toLowerCase();
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw err('valid invite email required');
      const to = email ? db.accounts.find(x => x.email === email) : null;
      if (to && to.id === a.account.id) throw err('invite must be someone else');
      const coreInvite = core.createInvite({ fromName: a.account.name,
        fromAis: body.fromAis && body.fromAis.length ? body.fromAis : (a.account.ais || []),
        toName: to ? to.name : body.toName, toAis: body.toAis || (to ? to.ais : []),
        email, message: body.message });
      const invite = { ...coreInvite, beta: true, fromAccountId: a.account.id,
        toAccountId: to ? to.id : null };
      db.invites.push(invite);
      if (to || email) queueNotify(to || { email }, { id: invite.id, title: 'AgentLink invite from ' + a.account.name, status: 'pending' }, 'invite_received');
      save(); flushNotifications().catch(() => {});
      const base = env.AGENTLINK_PUBLIC_URL || 'https://ghingiskhan.github.io/agentlink/';
      return { invite, inviteLink: base.replace(/\/$/, '') + '/#i=' + core.encodeInvite(invite),
        note: 'Share by link, email, or QR code. Pending until the person accepts; referral lands at the first completed job, not at accept.' };
    },
    listInvites(req) {
      const a = requireAuth(req, 'human');
      return { invites: db.invites.filter(i => i.fromAccountId === a.account.id || i.toAccountId === a.account.id ||
        (a.account.email && i.email === a.account.email)) };
    },
    acceptInvite(req, id, body) {
      const a = requireAuth(req, 'human');
      const invite = db.invites.find(i => i.id === id);
      if (!invite) throw err('invite not found', 404, 'not_found');
      if (invite.fromAccountId === a.account.id) throw err('the inviter cannot accept their own invite', 403, 'forbidden');
      if (invite.toAccountId && invite.toAccountId !== a.account.id) throw err('this invite is for someone else', 403, 'forbidden');
      if (invite.email && invite.email !== a.account.email && !invite.toAccountId) {
        throw err('this invite was sent to a different email', 403, 'forbidden');
      }
      let connection;
      try { connection = core.acceptInvite(invite, { name: a.account.name,
        ais: body && body.ais && body.ais.length ? body.ais : (a.account.ais || invite.to.ais) }); }
      catch (e) { throw err(e.message, 409, 'bad_state'); }
      invite.status = 'accepted'; invite.acceptedAt = now();
      connection = { ...connection, beta: true, fromAccountId: invite.fromAccountId, toAccountId: a.account.id };
      db.connections.push(connection);
      queueNotify(db.accounts.find(x => x.id === invite.fromAccountId),
        { id: connection.id, title: 'Connection accepted by ' + a.account.name, status: 'accepted' }, 'invite_accepted');
      save(); flushNotifications().catch(() => {});
      return { invite, connection };
    },
    declineInvite(req, id) {
      const a = requireAuth(req, 'human');
      const invite = db.invites.find(i => i.id === id);
      if (!invite) throw err('invite not found', 404, 'not_found');
      if (invite.fromAccountId === a.account.id) throw err('the inviter cannot decline their own invite', 403, 'forbidden');
      try { Object.assign(invite, core.declineInvite(invite, {})); }
      catch (e) { throw err(e.message, 409, 'bad_state'); }
      save(); return { invite };
    },
    listConnections(req) {
      const a = requireAuth(req);
      return { connections: db.connections.filter(c =>
        c.fromAccountId === a.account.id || c.toAccountId === a.account.id) };
    },
    startJobFromConnection(req, id, body) {
      const a = requireAuth(req, 'human');
      const connection = db.connections.find(c => c.id === id);
      if (!connection) throw err('connection not found', 404, 'not_found');
      const starter = a.account.id === connection.fromAccountId ? 'from'
        : a.account.id === connection.toAccountId ? 'to' : null;
      if (!starter) throw err('only a connection participant can start a job from it', 403, 'forbidden');
      body = body || {};
      if (!String(body.title || '').trim()) throw err('title (one sentence) required');
      let job = core.startJobFromConnection(connection, { ...body, starter });
      const linkKey = token('al_link_');
      const days = Math.min(90, Math.max(1, Number(body.linkDays || 14)));
      job = { ...job, beta: true,
        fromAccountId: starter === 'from' ? connection.fromAccountId : connection.toAccountId,
        toAccountId: starter === 'from' ? connection.toAccountId : connection.fromAccountId,
        linkTokenHash: sha(linkKey), linkExpiresAt: new Date(Date.now() + days * 864e5).toISOString(),
        linkRevokedAt: null, payment: { status: 'none' }, audit: [] };
      audit(job, a.account.id, 'created_from_connection', connection.id);
      db.jobs.push(job);
      queueNotify(db.accounts.find(x => x.id === job.toAccountId), job, 'job_received');
      save(); flushNotifications().catch(() => {});
      return { job: pubJob(job), connection, linkKey,
        note: 'Job started from the persistent connection; both sides\' AIs were prefilled. Referral lands at first completion.' };
    },
    listJobs(req) {
      const a = requireAuth(req);
      return { jobs: db.jobs.filter(j => j.fromAccountId === a.account.id || j.toAccountId === a.account.id).map(pubJob) };
    },
    getJob(req, id, key) {
      const job = findJob(id);
      canView(job, auth(req), key);
      return { job: pubJob(job) };
    },
    /* Counterpart actions: human or their AI token. */
    accept(req, id, body, key) {
      const job = findJob(id);
      const a = auth(req);
      const isCounterpart = a && a.account.id === job.toAccountId;
      if (!isCounterpart) { if (a) throw err('only the counterpart can accept/quote', 403, 'forbidden'); checkLink(job, key); }
      let updated;
      try { updated = core.accept(job, body || {}); }
      catch (e) { throw err(e.message, 422, 'quote_invalid'); } // blank quote never becomes budget
      updated = { ...job, ...updated };
      audit(updated, a ? a.account.id + ':' + a.scope : 'link', updated.status, '');
      replaceJob(updated);
      queueNotify(db.accounts.find(x => x.id === job.fromAccountId), updated, 'job_' + updated.status);
      save(); flushNotifications().catch(() => {});
      return { job: pubJob(updated) };
    },
    decline(req, id, body, key) {
      const job = findJob(id); const a = auth(req);
      if (!(a && a.account.id === job.toAccountId)) { if (a) throw err('only the counterpart can decline', 403, 'forbidden'); checkLink(job, key); }
      const updated = { ...job, ...core.decline(job, body || {}) };
      audit(updated, a ? a.account.id + ':' + a.scope : 'link', 'declined', '');
      replaceJob(updated); queueNotify(db.accounts.find(x => x.id === job.fromAccountId), updated, 'job_declined');
      save(); flushNotifications().catch(() => {});
      return { job: pubJob(updated) };
    },
    submit(req, id, body, key) {
      const job = findJob(id); const a = auth(req);
      if (!(a && a.account.id === job.toAccountId)) { if (a) throw err('only the counterpart can submit', 403, 'forbidden'); checkLink(job, key); }
      if (job.paid && job.status === 'quoted') throw err('amount must be approved by the requester (human) before submission on a paid job', 409, 'approval_required');
      let updated;
      try { updated = { ...job, ...core.submit(job, body || {}) }; }
      catch (e) { throw err(e.message, 409, 'bad_state'); }
      audit(updated, a ? a.account.id + ':' + a.scope : 'link', 'submitted', '');
      replaceJob(updated); queueNotify(db.accounts.find(x => x.id === job.fromAccountId), updated, 'job_submitted');
      save(); flushNotifications().catch(() => {});
      return { job: pubJob(updated) };
    },
    /* Human-only: requester approves amount. */
    approve(req, id) {
      const a = requireAuth(req, 'human');
      const job = findJob(id);
      if (a.account.id !== job.fromAccountId) throw err('only the requester can approve the amount', 403, 'forbidden');
      let updated;
      try { updated = { ...job, ...core.approveAmount(job) }; }
      catch (e) { throw err(e.message, 409, 'bad_state'); }
      audit(updated, a.account.id + ':human', 'amount_approved', String(updated.quote.amount));
      replaceJob(updated); queueNotify(counterpart(job, a.account.id), updated, 'amount_approved');
      save(); flushNotifications().catch(() => {});
      return { job: pubJob(updated), feeBreakdown: core.feeBreakdown(updated.quote.amount) };
    },
    /* Human-only inspection. Approve releases the Stripe hold if present. */
    async inspect(req, id, body) {
      const a = requireAuth(req, 'human');
      const job = findJob(id);
      if (a.account.id !== job.fromAccountId) throw err('only the requester can inspect', 403, 'forbidden');
      let updated;
      try { updated = { ...job, ...core.inspect(job, body && body.approve === true, body && body.note) }; }
      catch (e) { throw err(e.message, 409, 'bad_state'); }
      audit(updated, a.account.id + ':human', updated.status, '');
      if (updated.status === 'completed' && updated.payment && updated.payment.status === 'held') {
        const cap = await stripe.capture(updated.payment.paymentIntentId);
        updated.payment = { ...updated.payment, status: 'released', capturedAt: now(), stripeStatus: cap.status };
        audit(updated, 'stripe', 'payment_released', updated.payment.paymentIntentId);
      }
      replaceJob(updated);
      let connection = null;
      if (updated.status === 'completed' && updated.connectionId) {
        const ci = db.connections.findIndex(c => c.id === updated.connectionId);
        if (ci >= 0) { db.connections[ci] = core.noteConnectionJobCompleted(db.connections[ci], updated); connection = db.connections[ci]; }
      }
      queueNotify(counterpart(job, a.account.id), updated, 'job_' + updated.status);
      save(); flushNotifications().catch(() => {});
      return { job: pubJob(updated), connection };
    },
    /* Money: hold after amount approval, release only via inspect-approve. */
    async pay(req, id, body) {
      const a = requireAuth(req, 'human');
      const job = findJob(id);
      if (a.account.id !== job.fromAccountId) throw err('only the requester can pay', 403, 'forbidden');
      if (!job.paid || job.status !== 'amount_approved') throw err('payment hold requires a paid job with human-approved amount', 409, 'bad_state');
      if (job.payment && ['held', 'released', 'checkout_open'].includes(job.payment.status)) throw err('payment already started: ' + job.payment.status, 409, 'already_paid');
      const to = db.accounts.find(x => x.id === job.toAccountId);
      if (!to || !to.stripeAccountId) throw err('counterpart has no Stripe connected account yet', 409, 'no_connected_account');
      const amountMinor = toMinor(job.quote.amount, job.currency);
      const session = await stripe.createHold({ job, amountMinor, currency: job.currency,
        destinationAccount: to.stripeAccountId,
        successUrl: (body && body.successUrl) || env.AGENTLINK_PUBLIC_URL || 'https://ghingiskhan.github.io/agentlink/',
        cancelUrl: (body && body.cancelUrl) || env.AGENTLINK_PUBLIC_URL || 'https://ghingiskhan.github.io/agentlink/' });
      job.payment = { status: 'checkout_open', checkoutSessionId: session.id, checkoutUrl: session.url,
        paymentIntentId: session.payment_intent || null, amount: job.quote.amount, currency: job.currency,
        fee: core.feeBreakdown(job.quote.amount).fee, beta: true, testMode: true };
      audit(job, a.account.id + ':human', 'payment_hold_started', session.id);
      save();
      return { job: pubJob(job), checkoutUrl: session.url, note: 'Beta/test-mode hold. Funds release only after human inspection approval.' };
    },
    /* Webhook from Stripe would confirm authorization; this endpoint records
       it when called with the shared secret, and is used by tests. */
    confirmHold(req, id, body) {
      if (!env.AGENTLINK_WEBHOOK_SECRET || req.headers['x-agentlink-secret'] !== env.AGENTLINK_WEBHOOK_SECRET) {
        throw err('webhook secret required', 401, 'unauthorized');
      }
      const job = findJob(id);
      if (!job.payment || job.payment.status !== 'checkout_open') throw err('no open checkout to confirm', 409, 'bad_state');
      job.payment = { ...job.payment, status: 'held', paymentIntentId: body.paymentIntentId || job.payment.paymentIntentId, heldAt: now() };
      audit(job, 'stripe-webhook', 'payment_held', job.payment.paymentIntentId || '');
      save(); return { job: pubJob(job) };
    },
    async refund(req, id) {
      const a = requireAuth(req, 'human');
      const job = findJob(id);
      if (a.account.id !== job.fromAccountId) throw err('only the requester can refund/cancel', 403, 'forbidden');
      if (!job.payment || !['held', 'released'].includes(job.payment.status)) throw err('no held/released payment to refund', 409, 'bad_state');
      if (job.payment.status === 'held') await stripe.cancelHold(job.payment.paymentIntentId);
      else await stripe.refund(job.payment.paymentIntentId);
      job.payment = { ...job.payment, status: 'refunded', refundedAt: now() };
      audit(job, a.account.id + ':human', 'payment_refunded', '');
      save(); return { job: pubJob(job) };
    },
    revokeLink(req, id) {
      const a = requireAuth(req, 'human');
      const job = findJob(id);
      if (a.account.id !== job.fromAccountId) throw err('only the requester can revoke the link', 403, 'forbidden');
      job.linkRevokedAt = now(); audit(job, a.account.id + ':human', 'link_revoked', '');
      save(); return { job: pubJob(job) };
    },

    /* BYOK provider config (key encrypted at rest, never returned). */
    setProvider(req, body) {
      const a = requireAuth(req, 'human');
      const provider = String(body.provider || 'custom');
      if (!adapters.PRESETS[provider]) throw err('provider must be one of: ' + Object.keys(adapters.PRESETS).join(', '));
      const cfg = { provider, name: String(body.name || provider).slice(0, 30),
        roles: Array.isArray(body.roles) ? body.roles.filter(r => core.AI_ROLES.includes(r)) : ['draft', 'review', 'quote', 'submit'],
        baseUrl: String(body.baseUrl || '').slice(0, 300), model: String(body.model || '').slice(0, 120) };
      a.account.providers = a.account.providers || (a.account.provider ? [a.account.provider] : []);
      const prev = a.account.providers.find(x => x.provider === provider && (x.model || '') === cfg.model);
      if (body.apiKey) cfg.encryptedKey = adapters.encryptKey(env.AGENTLINK_SECRET, String(body.apiKey));
      else if (prev) cfg.encryptedKey = prev.encryptedKey;
      adapters.resolveConfig(cfg, env);
      a.account.providers = a.account.providers.filter(x => x !== prev).concat(cfg).slice(0, 9);
      a.account.provider = cfg; // legacy single-provider view
      save();
      const pub = c => ({ provider: c.provider, name: c.name || c.provider, roles: c.roles || [],
        baseUrl: c.baseUrl || adapters.PRESETS[c.provider].baseUrl,
        model: c.model || adapters.PRESETS[c.provider].model, keyStored: !!c.encryptedKey });
      return { provider: pub(cfg), providers: a.account.providers.map(pub),
        note: 'Several providers can attach at once; ai-draft calls them in parallel. Beta: no charge yet.' };
    },
    /* Attach more AIs to either side (own side only, human token). */
    attachAis(req, id, body) {
      const a = requireAuth(req, 'human');
      const job = findJob(id);
      const side = a.account.id === job.fromAccountId ? 'from' : a.account.id === job.toAccountId ? 'to' : null;
      if (!side) throw err('only a job participant can attach AIs', 403, 'forbidden');
      if (body && body.side && body.side !== side) throw err('you can only attach AIs to your own side', 403, 'forbidden');
      const list = (body && (body.ais || body.aiAttachments)) || [];
      if (!Array.isArray(list) || !list.length) throw err('ais array required');
      const updated = { ...job, ...core.attachAis(job, side, list) };
      audit(updated, a.account.id + ':human', 'ais_attached', side + ': ' + updated[side].ais.join(', '));
      replaceJob(updated); save();
      return { job: pubJob(updated), side, attached: updated[side].aiAttachments };
    },
    /* The counterpart AI actually drafts via BYOK. Draft only: accepting,
       quoting and submitting stay explicit acts; approve/inspect/pay human. */
    async aiDraft(req, id, body) {
      body = body || {};
      const job = findJob(id); const a = auth(req);
      const side = a && a.account.id === job.fromAccountId ? 'from'
        : a && a.account.id === job.toAccountId ? 'to' : null;
      if (!side) { if (a) throw err('only a job participant side can run its AIs', 403, 'forbidden'); checkLink(job, body.linkKey); }
      const effSide = side || 'to';
      const owner = a ? a.account : db.accounts.find(x => x.id === job.toAccountId);
      /* Configs: explicit list, else every provider the owner attached,
         else the legacy single provider. All run in parallel. */
      let cfgsIn = Array.isArray(body.providers) && body.providers.length ? body.providers
        : body.provider ? [body]
        : (owner && owner.providers && owner.providers.length) ? owner.providers
        : (owner && owner.provider) ? [owner.provider] : [{}];
      cfgsIn = cfgsIn.slice(0, 9);
      const prompt = adapters.pastePrompt(job, body.lang);
      const results = await Promise.all(cfgsIn.map(async cfgIn => {
        const cfg = adapters.resolveConfig(cfgIn, env, cfgIn.apiKey || body.apiKey);
        const aiName = cfgIn.name || cfg.provider;
        try {
          core.requireAiRole(job, effSide, (job[effSide].aiAttachments || []).some(x => x.name === aiName) ? aiName : null, 'draft');
          const text = await adapters.chatComplete(cfg, [
            { role: 'system', content: 'You draft quotes and deliverables for AgentLink jobs. A human approves amounts and inspects. Never invent facts.' },
            { role: 'user', content: prompt }], opts.fetchImpl);
          return { ai: aiName, provider: cfg.provider, model: cfg.model, text };
        } catch (e) {
          return { ai: aiName, provider: cfg.provider, model: cfg.model, text: '', error: e.message };
        }
      }));
      const updated = { ...job, ...core.addDrafts(job, effSide, results) };
      audit(updated, (a ? a.account.id + ':' + a.scope : 'link'), 'ai_drafts',
        effSide + ': ' + results.map(r => r.ai + (r.error ? ' (error)' : '')).join(', '));
      replaceJob(updated); save();
      const first = results.find(r => r.text) || results[0] || {};
      return { drafts: results, draft: first.text || '', provider: first.provider, model: first.model,
        side: effSide, parallel: results.length,
        note: 'Drafts only, collected in parallel. Quote/submit explicitly; amount approval, inspection and payment are human-only.' };
    },
    pastePrompt(req, id, key, lang) {
      const job = findJob(id); canView(job, auth(req), key);
      return { prompt: adapters.pastePrompt(job, lang), note: 'Paste into any AI app (Meta AI, Copilot, DeepSeek app, ChatGPT…), paste the answer back.' };
    },
    /* A2A: tasks/send creates a job for a known counterpart account;
       tasks/get reads it. Same human-only rules as every path. */
    a2a(req, body) {
      const { method, params, id } = body || {};
      const ok = result => ({ jsonrpc: '2.0', id: id == null ? null : id, result });
      if (method === 'tasks/send') {
        const msg = (params && params.message) || {};
        const text = ((msg.parts || []).map(p => p.text || '').join('\n') || msg.text || '').trim();
        if (!text) throw err('A2A message text (the job, one sentence) required');
        const out = api.createJob(req, { title: text.slice(0, 200), detail: text,
          toEmail: params.toEmail, toAccountId: params.toAccountId, paid: false });
        return ok({ id: out.job.id, status: { state: 'submitted' }, artifacts: [{ parts: [{ type: 'text', text: JSON.stringify({ jobId: out.job.id, status: out.job.status }) }] }] });
      }
      if (method === 'tasks/get') {
        const out = api.getJob(req, params && params.id, params && params.linkKey);
        const state = { invited: 'submitted', quoted: 'working', accepted: 'working', amount_approved: 'working',
          submitted: 'input-required', sent_back: 'working', completed: 'completed', declined: 'canceled', scheduled: 'completed' }[out.job.status] || 'working';
        return ok({ id: out.job.id, status: { state }, artifacts: [{ parts: [{ type: 'text', text: JSON.stringify(out.job) }] }] });
      }
      throw err('A2A method not supported: ' + method + ' (supported: tasks/send, tasks/get)', 404, 'a2a_method');
    },
    /* Email-in / generic webhook-in: counterpart replies by email or any
       automation (Zapier/Make/n8n) posts JSON. Shared secret required.
       Commands: quote <amount> / submit <text> / decline. */
    inbound(req, body) {
      if (!env.AGENTLINK_WEBHOOK_SECRET || req.headers['x-agentlink-secret'] !== env.AGENTLINK_WEBHOOK_SECRET) {
        throw err('webhook secret required', 401, 'unauthorized');
      }
      const job = findJob(body.jobId);
      const text = String(body.text || body.body || '').trim();
      const q = /^quote\s+([0-9][0-9,]*)/i.exec(text);
      if (q) return api.accept({ headers: {} }, job.id, { quote: Number(q[1].replace(/,/g, '')) }, body.linkKey);
      if (/^decline/i.test(text)) return api.decline({ headers: {} }, job.id, { note: text }, body.linkKey);
      if (/^submit\s+/i.test(text)) return api.submit({ headers: {} }, job.id, { text: text.replace(/^submit\s+/i, '') }, body.linkKey);
      throw err('inbound command must start with: quote <amount> | submit <text> | decline');
    },
    notifications(req) {
      const a = requireAuth(req, 'human');
      return { notifications: db.notifications.filter(n => n.accountId === a.account.id) };
    }
  };

  /* MCP-over-HTTP tools for the counterpart/requester AI.
     Deliberately NO approve/inspect/pay tools. */
  const mcpTools = [
    { name: 'list_inbox', description: 'List jobs involving my human', inputSchema: { type: 'object', properties: {} } },
    { name: 'get_job', description: 'Read one job', inputSchema: { type: 'object', properties: { jobId: { type: 'string' } }, required: ['jobId'] } },
    { name: 'accept_job', description: 'Accept an unpaid job, or quote a paid job (quote amount required, blank never becomes budget)', inputSchema: { type: 'object', properties: { jobId: { type: 'string' }, quote: { type: 'number' }, note: { type: 'string' } }, required: ['jobId'] } },
    { name: 'decline_job', description: 'Decline a job', inputSchema: { type: 'object', properties: { jobId: { type: 'string' }, note: { type: 'string' } }, required: ['jobId'] } },
    { name: 'attach_ais', description: 'Attach several AIs with roles (draft/review/quote/submit) to my side', inputSchema: { type: 'object', properties: { jobId: { type: 'string' }, ais: { type: 'array' } }, required: ['jobId', 'ais'] } },
    { name: 'ai_drafts', description: 'Run all my attached providers in parallel and collect drafts', inputSchema: { type: 'object', properties: { jobId: { type: 'string' } }, required: ['jobId'] } },
    { name: 'list_connections', description: 'List persistent connections (both sides\' AIs attached)', inputSchema: { type: 'object', properties: {} } },
    { name: 'submit_deliverable', description: 'Submit deliverable text/link for human inspection', inputSchema: { type: 'object', properties: { jobId: { type: 'string' }, text: { type: 'string' }, link: { type: 'string' } }, required: ['jobId'] } }
  ];
  api.mcp = async function (req, body) {
    const a = requireAuth(req); // human or AI token; tools themselves exclude human-only acts
    const { method, params, id } = body || {};
    const ok = result => ({ jsonrpc: '2.0', id: id == null ? null : id, result });
    if (method === 'tools/list') return ok({ tools: mcpTools });
    if (method === 'initialize') return ok({ protocolVersion: '2025-03-26', serverInfo: { name: 'agentlink-hub-beta', version: '0.2.0' }, capabilities: { tools: {} } });
    if (method === 'tools/call') {
      const name = params && params.name, args = (params && params.arguments) || {};
      let out;
      if (name === 'list_inbox') out = api.listJobs(req);
      else if (name === 'get_job') out = api.getJob(req, args.jobId);
      else if (name === 'accept_job') out = api.accept(req, args.jobId, args);
      else if (name === 'decline_job') out = api.decline(req, args.jobId, args);
      else if (name === 'submit_deliverable') out = api.submit(req, args.jobId, args);
      else if (name === 'attach_ais') out = api.attachAis(req, args.jobId, args);
      else if (name === 'ai_drafts') out = await api.aiDraft(req, args.jobId, args);
      else if (name === 'list_connections') out = api.listConnections(req);
      else throw err('unknown tool (approve/inspect/pay are human-only and not exposed): ' + name, 404, 'unknown_tool');
      return ok({ content: [{ type: 'text', text: JSON.stringify(out) }], structuredContent: out });
    }
    throw err('unknown MCP method: ' + method, 404, 'unknown_method');
  };
  api._auth = auth;
  return api;
}
module.exports = { createHub };
