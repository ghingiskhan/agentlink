/* InvitePair core — shared by the web app, the MCP server, and tests.
   No server, no account: a job travels inside the link itself.
   Human-only rule: amount approval and inspection are human actions.
   Nothing in here moves money or messages another person's AI. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AgentLinkCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var AIS = ['Muse', 'GrokBot', 'Claude', 'ChatGPT', 'DeepSeek', 'Gemini', 'Neon', 'Other'];
  /* Roles an attached AI may hold. approve/inspect/pay are never AI roles:
     they stay human-only no matter how many AIs attach. */
  var AI_ROLES = ['draft', 'review', 'quote', 'submit'];
  var FEE_RATE = 0.05; // proposal, not a decided price. Shown as such in the UI.

  function now() { return new Date().toISOString(); }
  function id() {
    return 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function clean(s, max) {
    return String(s == null ? '' : s).trim().slice(0, max || 2000);
  }

  function aiList(list, single) {
    var out = [];
    (Array.isArray(list) ? list : (single ? [single] : [])).forEach(function (a) {
      a = clean(a, 30);
      if (a && a !== 'None' && out.indexOf(a) < 0) out.push(a);
    });
    return out.slice(0, 12);
  }

  /* Attachments: several AIs per side, each with roles. Strings get the
     side's default roles; objects {name|ai, roles, provider, model} keep
     theirs. Legacy ais/ai arrays stay in sync for old links. */
  function aiAttachments(list, single, defaultRoles) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : (single ? [single] : [])).forEach(function (a) {
      var name = clean(typeof a === 'string' ? a : (a && (a.name || a.ai)), 30);
      if (!name || name === 'None' || seen[name]) return;
      seen[name] = 1;
      var roles = (a && Array.isArray(a.roles) ? a.roles : defaultRoles)
        .filter(function (r) { return AI_ROLES.indexOf(r) >= 0; });
      out.push({ name: name, roles: roles.length ? roles : defaultRoles.slice(),
        provider: clean(a && a.provider, 30), model: clean(a && a.model, 80) });
    });
    return out.slice(0, 12);
  }
  function syncAis(person) {
    person.ais = (person.aiAttachments || []).map(function (a) { return a.name; });
    person.ai = person.ais[0] || '';
    return person;
  }
  function attachAis(job, side, list) {
    var j = clone(job);
    var person = side === 'from' ? j.from : j.to;
    var defaults = side === 'from' ? ['draft', 'review'] : ['draft', 'review', 'quote', 'submit'];
    var merged = aiAttachments((person.aiAttachments || []).concat(list || []), null, defaults);
    /* Later entries win on roles for the same AI name. */
    var byName = {};
    (list || []).forEach(function (a) {
      var n = clean(typeof a === 'string' ? a : (a && (a.name || a.ai)), 30);
      if (n) byName[n] = a;
    });
    merged.forEach(function (a) {
      var upd = byName[a.name];
      if (upd && Array.isArray(upd.roles)) {
        var roles = upd.roles.filter(function (r) { return AI_ROLES.indexOf(r) >= 0; });
        if (roles.length) a.roles = roles;
      }
    });
    person.aiAttachments = merged; syncAis(person);
    push(j, person.name, 'ais_attached', side + ': ' + person.ais.join(', '));
    return j;
  }
  /* Role gate: only enforced when the acting AI is named (byAi). A named AI
     must be attached to that side with the role; humans are unaffected. */
  function requireAiRole(job, side, byAi, role) {
    if (!byAi) return;
    var person = side === 'from' ? job.from : job.to;
    var att = (person.aiAttachments || []).filter(function (a) { return a.name === byAi; })[0];
    if (!att) throw new Error(byAi + ' is not attached to this job');
    if (att.roles.indexOf(role) < 0) throw new Error(byAi + ' lacks role ' + role + ' (has: ' + att.roles.join(', ') + ')');
  }
  function addDrafts(job, side, drafts) {
    var j = clone(job);
    j.drafts = (j.drafts || []).concat((drafts || []).map(function (d) {
      return { side: side, ai: clean(d.ai || d.provider, 30), provider: clean(d.provider, 30),
        model: clean(d.model, 80), text: clean(d.text, 6000), error: clean(d.error, 300), at: now() };
    }));
    push(j, side === 'from' ? j.from.name : j.to.name, 'ai_drafts',
      (drafts || []).map(function (d) { return d.ai || d.provider; }).join(', '));
    return j;
  }

  function createJob(input) {
    input = input || {};
    /* Money is opt-in only. Unless the sender explicitly marks a paid job,
       no budget is stored and none is ever shown or asked for. */
    var paid = input.paid === true;
    var fromAtt = aiAttachments(input.fromAis, input.fromAi, ['draft', 'review']);
    var toAtt = aiAttachments(input.toAis, input.toAi, ['draft', 'review', 'quote', 'submit']);
    var fromAis = fromAtt.map(function (a) { return a.name; });
    var toAis = toAtt.map(function (a) { return a.name; });
    var job = {
      v: 1,
      id: id(),
      type: ['work', 'quote', 'schedule', 'free'].indexOf(input.type) >= 0 ? input.type : 'free',
      paid: paid,
      from: { name: clean(input.fromName, 60), ai: fromAis[0] || '', ais: fromAis, aiAttachments: fromAtt },
      to: { name: clean(input.toName, 60), ai: toAis[0] || '', ais: toAis, aiAttachments: toAtt },
      title: clean(input.title, 280),
      detail: clean(input.detail, 4000),
      deadline: clean(input.deadline, 40),        // '' means undecided, never invented
      budget: !paid || input.budget === '' || input.budget == null ? null : Number(input.budget),
      currency: clean(input.currency, 8) || 'JPY',
      deliverable: clean(input.deliverable, 200),
      candidates: Array.isArray(input.candidates) ? input.candidates.map(function (c) { return clean(c, 60); }).filter(Boolean).slice(0, 6) : [],
      timezone: clean(input.timezone, 40),   // shown with schedule candidates; '' = not stated
      status: 'invited',
      quote: null,
      submission: null,
      picked: '',
      referral: null,
      drafts: [],
      events: []
    };
    push(job, job.from.name, 'created', job.title);
    return job;
  }

  function push(job, actor, action, note) {
    job.events.push({ t: now(), actor: clean(actor, 60), action: action, note: clean(note, 500) });
    return job;
  }
  function clone(job) { return JSON.parse(JSON.stringify(job)); }

  function accept(job, opts) {
    opts = opts || {};
    var j = clone(job);
    if (opts.ais || opts.ai) j = attachAis(j, 'to', opts.ais || [opts.ai]);
    requireAiRole(j, 'to', opts.byAi, j.paid ? 'quote' : 'draft');
    if (opts.name) j.to.name = clean(opts.name, 60);
    if (j.type === 'schedule' && opts.picked) {
      j.picked = clean(opts.picked, 60);
      j.status = 'scheduled';
      push(j, j.to.name, 'scheduled', j.picked);
      return completeReferral(j);
    }
    if (!j.paid) {
      /* Unpaid ask: accepting never creates a quote or an amount. */
      j.quote = null;
      j.status = 'accepted';
      push(j, j.to.name, 'accepted', clean(opts.note, 1000));
      return j;
    }
    /* A blank quote must never silently become the budget cap.
       The counterpart types the amount they are committing to, or nothing moves. */
    if (opts.quote === '' || opts.quote == null) {
      throw new Error('quote amount is required for a paid job');
    }
    var amount = Number(opts.quote);
    if (!isFinite(amount) || amount <= 0) {
      throw new Error('quote amount must be a positive number');
    }
    j.quote = { amount: amount, note: clean(opts.note, 1000), at: now() };
    j.status = 'quoted';
    push(j, j.to.name, 'quoted', amount == null ? '' : String(amount));
    return j;
  }

  function decline(job, opts) {
    opts = opts || {};
    var j = clone(job);
    if (opts.ais || opts.ai) j = attachAis(j, 'to', opts.ais || [opts.ai]);
    j.status = 'declined';
    push(j, j.to.name, 'declined', clean(opts.note, 500));
    return j;
  }

  /* Human-only. The UI must show amount, fee (proposal) and net before this. */
  function approveAmount(job) {
    var j = clone(job);
    if (j.status !== 'quoted') throw new Error('approveAmount requires status=quoted, got ' + j.status);
    j.status = 'amount_approved';
    push(j, j.from.name, 'amount_approved', j.quote && j.quote.amount != null ? String(j.quote.amount) : '');
    return j;
  }

  function submit(job, opts) {
    opts = opts || {};
    var j = clone(job);
    if (['accepted', 'amount_approved', 'sent_back', 'quoted'].indexOf(j.status) < 0) {
      throw new Error('submit requires an approved or sent-back job, got ' + j.status);
    }
    requireAiRole(j, 'to', opts.byAi, 'submit');
    if (!clean(opts.text, 6000) && !clean(opts.link, 500)) {
      throw new Error('submission needs text or a link');
    }
    j.submission = { text: clean(opts.text, 6000), link: clean(opts.link, 500), at: now() };
    j.status = 'submitted';
    push(j, j.to.name, 'submitted', j.submission.link || j.submission.text.slice(0, 80));
    return j;
  }

  /* Human-only inspection. approve=true completes; false sends back with a reason. */
  function inspect(job, approve, note) {
    var j = clone(job);
    if (j.status !== 'submitted') throw new Error('inspect requires status=submitted, got ' + j.status);
    if (approve) {
      j.status = 'completed';
      push(j, j.from.name, 'completed', clean(note, 500));
      return completeReferral(j);
    }
    j.status = 'sent_back';
    push(j, j.from.name, 'sent_back', clean(note, 500));
    return j;
  }

  /* Referral benefit goes to BOTH sides, at first completion — not at signup.
     This open version records the benefit; it does not pay anything out. */
  function completeReferral(job) {
    if (!job.referral) {
      job.referral = {
        grantedAt: now(),
        both: { connectionSlots: 2, feeDiscountNote: 'proposal' },
        note: 'Recorded only. No payment or credit is issued by this open version.'
      };
      push(job, 'InvitePair', 'referral_granted', 'both sides');
    }
    return job;
  }

  /* Activity times are stored as UTC ISO strings but must never be shown
     bare: render in the viewer's local timezone, with its label. */
  function formatEventTime(iso, locale, timeZone) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var opts = { year: 'numeric', month: 'numeric', day: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: false, timeZoneName: 'short' };
    if (timeZone) opts.timeZone = timeZone;
    try { return new Intl.DateTimeFormat(locale || 'en-US', opts).format(d); }
    catch (e) { return d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC'; }
  }

  function feeBreakdown(amount) {
    if (amount == null || isNaN(amount)) return null;
    var fee = Math.round(amount * FEE_RATE);
    return { amount: amount, feeRate: FEE_RATE, fee: fee, net: amount - fee, proposal: true };
  }


  /* --- Muse Network-style invite -> persistent connection ---
     Invite a person and their AIs (link / email / QR). Accepting creates
     a persistent connection with both sides' AIs attached; jobs then
     start from the connection, prefilled. Referral benefit for BOTH
     sides lands at the connection's first completed job, not at invite
     or accept. Amount approval/inspection/payment stay human-only. */
  function person(name, ais, defaultRoles) {
    var att = aiAttachments(ais, null, defaultRoles);
    return { name: clean(name, 60), ai: att.length ? att[0].name : '',
      ais: att.map(function (a) { return a.name; }), aiAttachments: att };
  }
  var INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000; /* invites expire after 7 days */
  function createInvite(input) {
    input = input || {};
    var from = person(input.fromName, input.fromAis, ['draft', 'review']);
    var to = person(input.toName, input.toAis, ['draft', 'review']);
    var email = clean(input.email, 200).toLowerCase();
    /* Trust floor: a named inviter with at least one AI of their own,
       and a named counterpart (name or email). No anonymous invites. */
    if (!from.name) throw new Error('inviter name is required');
    if (!from.ais.length) throw new Error('inviter must select at least one AI');
    if (!to.name && !email) throw new Error('counterpart name or email is required');
    var created = input.createdAt && !isNaN(new Date(input.createdAt).getTime())
      ? new Date(input.createdAt) : new Date();
    var invite = {
      v: 1, kind: 'invite', id: 'i' + id().slice(1),
      from: from, to: to,
      /* Email stays on the inviter's device (for the mailto button and
         hub matching). It is never written into the invite link. */
      email: email,
      message: clean(input.message, 500),
      status: 'pending', createdAt: created.toISOString(),
      expiresAt: new Date(created.getTime() + INVITE_TTL_MS).toISOString(),
      events: []
    };
    push(invite, invite.from.name, 'invite_created', invite.to.name || invite.email);
    return invite;
  }
  /* Expiry is always recomputed as createdAt + 7 days. An expiresAt
     value carried in a link or record is never trusted: editing it
     cannot extend (or shorten) an invite. No valid createdAt means
     the invite cannot be honoured at all, so it counts as expired. */
  function expiryOfInvite(invite) {
    var created = invite && invite.createdAt
      ? new Date(invite.createdAt).getTime() : NaN;
    return isNaN(created) ? null : created + INVITE_TTL_MS;
  }
  function isInviteExpired(invite, at) {
    var expiry = expiryOfInvite(invite);
    if (expiry === null) return true;
    var t = at ? new Date(at).getTime() : Date.now();
    return t > expiry;
  }
  function sameAiSet(a, b) {
    var norm = function (list) {
      return (Array.isArray(list) ? list : [])
        .map(function (x) { return clean(x, 30); }).filter(Boolean).sort();
    };
    var x = norm(a), y = norm(b);
    return x.length === y.length && x.every(function (v, i) { return v === y[i]; });
  }
  /* Link decoding is strict: only the 12 AI cards the app offers,
     and ids in a plain charset. Anything else in a link is rejected
     outright instead of being trimmed into something plausible. */
  var AI_ALLOWLIST = ['Claude', 'ChatGPT', 'Gemini', 'Grok', 'DeepSeek',
    'Mistral', 'Perplexity', 'Copilot', 'Meta AI', 'Muse',
    'Ollama / LM Studio', 'Other'];
  var ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
  function isValidId(v) { return typeof v === 'string' && ID_RE.test(v); }
  function requireId(v, label) {
    if (!isValidId(v)) throw new Error(label + ' id is invalid');
    return v;
  }
  function checkEncoded(str) {
    if (typeof str !== 'string' || str.length > 8192 ||
        !/^[A-Za-z0-9_-]+$/.test(str))
      throw new Error('link encoding is invalid');
  }
  function checkAiList(list, label, required) {
    if (!Array.isArray(list)) throw new Error(label + ' AIs must be a list');
    if (list.length > 12) throw new Error(label + ' lists more than 12 AIs');
    var seen = {};
    list.forEach(function (a) {
      if (AI_ALLOWLIST.indexOf(a) < 0)
        throw new Error(label + ' AI is not one of the 12: ' + clean(a, 30));
      if (seen[a]) throw new Error(label + ' AI is duplicated: ' + a);
      seen[a] = 1;
    });
    if (required && !list.length)
      throw new Error(label + ' must list at least one AI');
    return list;
  }
  function checkText(v, label, required) {
    if (typeof v !== 'string') throw new Error(label + ' must be text');
    if (required && !clean(v, 60)) throw new Error(label + ' is required');
    return v;
  }
  /* Inviter fingerprint: same name and same AI set. A revisit or a
     receipt only counts as the same invite when both match. */
  function samePersonFingerprint(a, b) {
    if (!a || !b) return false;
    var na = clean(a.name, 60), nb = clean(b.name, 60);
    if (!na || na !== nb) return false;
    if (!Array.isArray(a.ais) || !a.ais.length) return false;
    return sameAiSet(a.ais, b.ais);
  }
  /* Plain asymmetric counting: the same limit on both sides, but the
     actual numbers may differ. Active pairs = the smaller count; the
     rest stand by until the other side adds more. */
  function pairSummary(a, b) {
    a = Math.max(0, Number(a) || 0); b = Math.max(0, Number(b) || 0);
    return { active: Math.min(a, b), standbyMine: Math.max(0, a - b),
      standbyTheirs: Math.max(0, b - a) };
  }
  function acceptInvite(invite, opts) {
    opts = opts || {};
    if (!invite || invite.kind !== 'invite') throw new Error('not an invite');
    if (invite.status !== 'pending') throw new Error('invite is not pending: ' + invite.status);
    if (isInviteExpired(invite, opts.now)) throw new Error('invite has expired');
    /* An explicitly empty selection stays empty (it must not fall back
       to the inviter's guess); accepting requires a name and >=1 AI. */
    var chosen = Array.isArray(opts.ais) ? opts.ais : invite.to.ais;
    var to = person(opts.name !== undefined ? opts.name : invite.to.name, chosen, ['draft', 'review']);
    if (!to.name) throw new Error('your name is required to accept');
    if (!to.ais.length) throw new Error('select at least one AI to accept');
    var connection = {
      v: 1, kind: 'connection', id: 'c' + id().slice(1), inviteId: invite.id,
      from: JSON.parse(JSON.stringify(invite.from)), to: to, mySide: 'to',
      shareScope: SHARE_SCOPES.indexOf(opts.scope) >= 0 ? opts.scope : 'none',
      counterpartScope: null,
      status: 'accepted', createdAt: invite.createdAt, acceptedAt: now(),
      firstJobCompletedAt: null, referral: null, events: []
    };
    push(connection, invite.from.name, 'invite_created', '');
    push(connection, to.name, 'invite_accepted', to.ais.join(', '));
    return connection;
  }
  function declineInvite(invite, opts) {
    opts = opts || {};
    if (!invite || invite.kind !== 'invite') throw new Error('not an invite');
    if (invite.status !== 'pending') throw new Error('invite is not pending: ' + invite.status);
    var inv = clone(invite);
    if (opts.name) inv.to.name = clean(opts.name, 60);
    inv.status = 'declined'; /* terminal: a declined invite cannot be accepted later */
    inv.declinedAt = now();
    push(inv, inv.to.name, 'invite_declined', clean(opts.note, 500));
    return inv;
  }
  function revokeInvite(invite) {
    if (!invite || invite.kind !== 'invite') throw new Error('not an invite');
    if (invite.status !== 'pending') throw new Error('invite is not pending: ' + invite.status);
    var inv = clone(invite);
    inv.status = 'revoked'; inv.revokedAt = now();
    push(inv, inv.from.name, 'invite_revoked', '');
    return inv;
  }
  function disconnectConnection(connection) {
    if (!connection || connection.kind !== 'connection') throw new Error('not a connection');
    var c = clone(connection);
    c.status = 'disconnected'; c.disconnectedAt = now();
    push(c, c.from.name, 'connection_disconnected', '');
    return c;
  }
  /* Receipts: the invitee sends an accept receipt back (link/QR); the
     inviter opening it completes their pending invite on their device.
     A decline receipt does the same for a decline. No server involved. */
  function b64encode(json) {
    var b64;
    if (typeof Buffer !== 'undefined') b64 = Buffer.from(json, 'utf8').toString('base64');
    else b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64decode(str) {
    var b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
    return decodeURIComponent(escape(atob(b64)));
  }
  function validScope(scope) {
    return SHARE_SCOPES.indexOf(scope) >= 0 ? scope : 'none';
  }
  function receiptTime(iso, label) {
    var t = new Date(iso).getTime();
    if (!iso || isNaN(t)) throw new Error(label + ' time is invalid');
    return t;
  }
  /* A receipt is only honoured inside the invite window: not before
     the invite was created (5 min clock-skew allowance), not after
     expiry, and not from the future. */
  function checkReceiptWindow(invite, iso, label, at) {
    var t = receiptTime(iso, label);
    var created = receiptTime(invite.createdAt, 'invite created');
    var expires = created + INVITE_TTL_MS; /* recomputed, never trusted */
    var nowT = at ? new Date(at).getTime() : Date.now();
    if (t < created - 5 * 60 * 1000) throw new Error(label + ' predates the invite');
    if (t > expires) throw new Error(label + ' is after the invite expired');
    if (t > nowT + 5 * 60 * 1000) throw new Error(label + ' is in the future');
  }
  function requireReceiptPerson(person, label) {
    if (!person || !clean(person.name, 60)) throw new Error(label + ' name is required in receipt');
    if (!Array.isArray(person.ais) || !person.ais.filter(function (a) { return clean(a, 30); }).length)
      throw new Error(label + ' must list at least one AI in receipt');
  }
  /* The accepter's share scope travels in the receipt as their scope.
     It is stored separately (counterpartScope) and never overwrites
     the inviter's own scope, which stays at its default of none. */
  function encodeAcceptReceipt(connection, scope) {
    return b64encode(JSON.stringify(['a', connection.inviteId || '', connection.id,
      connection.from.name, connection.from.ais, connection.to.name,
      connection.to.ais, connection.acceptedAt || now(),
      validScope(scope !== undefined ? scope : connection.shareScope)]));
  }
  function decodeAcceptReceipt(str) {
    checkEncoded(str);
    var t = JSON.parse(b64decode(str));
    if (!Array.isArray(t) || t[0] !== 'a' || t.length < 8 || t.length > 9)
      throw new Error('not an accept receipt');
    requireId(t[1], 'receipt invite');
    requireId(t[2], 'receipt connection');
    checkText(t[3], 'inviter name', true);
    checkAiList(t[4], 'inviter', true);
    checkText(t[5], 'accepter name', true);
    checkAiList(t[6], 'accepter', true);
    checkText(t[7], 'accept time', true);
    var receipt = { kind: 'accept_receipt', inviteId: clean(t[1], 40),
      connectionId: clean(t[2], 40),
      from: person(t[3], t[4], ['draft', 'review']),
      to: person(t[5], t[6], ['draft', 'review']),
      acceptedAt: clean(t[7], 40),
      shareScope: t[8] === undefined ? 'none' : validScope(t[8]) };
    if (t[8] !== undefined && SHARE_SCOPES.indexOf(t[8]) < 0)
      throw new Error('receipt share scope is invalid');
    if (!receipt.inviteId) throw new Error('receipt invite id is required');
    requireReceiptPerson(receipt.from, 'inviter');
    requireReceiptPerson(receipt.to, 'accepter');
    receiptTime(receipt.acceptedAt, 'accept');
    return receipt;
  }
  function encodeDeclineReceipt(invite) {
    if (!clean(invite.to && invite.to.name, 60))
      throw new Error('your name is required for a decline receipt');
    return b64encode(JSON.stringify(['d', invite.id, invite.from.name,
      invite.to.name, invite.declinedAt || now()]));
  }
  function decodeDeclineReceipt(str) {
    checkEncoded(str);
    var t = JSON.parse(b64decode(str));
    if (!Array.isArray(t) || t[0] !== 'd' || t.length !== 5)
      throw new Error('not a decline receipt');
    requireId(t[1], 'receipt invite');
    checkText(t[2], 'inviter name', true);
    checkText(t[3], 'decliner name', true);
    checkText(t[4], 'decline time', true);
    var receipt = { kind: 'decline_receipt', inviteId: clean(t[1], 40),
      fromName: clean(t[2], 60), toName: clean(t[3], 60),
      declinedAt: clean(t[4], 40) };
    if (!receipt.inviteId) throw new Error('receipt invite id is required');
    if (!receipt.fromName) throw new Error('inviter name is required in receipt');
    if (!receipt.toName) throw new Error('decliner name is required in receipt');
    receiptTime(receipt.declinedAt, 'decline');
    return receipt;
  }
  /* Inviter side: match a receipt to a pending invite and complete it. */
  function applyAcceptReceipt(invite, receipt, opts) {
    opts = opts || {};
    if (!invite || invite.kind !== 'invite') throw new Error('not an invite');
    if (!receipt || receipt.kind !== 'accept_receipt') throw new Error('not an accept receipt');
    requireId(invite.id, 'invite');
    requireId(receipt.inviteId, 'receipt invite');
    requireId(receipt.connectionId, 'receipt connection');
    if (receipt.inviteId !== invite.id)
      throw new Error('receipt does not match this invite');
    if (invite.status !== 'pending') throw new Error('invite is not pending: ' + invite.status);
    checkAiList(receipt.from && receipt.from.ais, 'inviter', true);
    checkAiList(receipt.to && receipt.to.ais, 'accepter', true);
    requireReceiptPerson(receipt.from, 'inviter');
    requireReceiptPerson(receipt.to, 'accepter');
    if (receipt.from.name !== invite.from.name)
      throw new Error('receipt inviter name does not match this invite');
    if (!sameAiSet(receipt.from.ais, invite.from.ais))
      throw new Error('receipt inviter AIs do not match this invite');
    checkReceiptWindow(invite, receipt.acceptedAt, 'accept', opts.now);
    var connection = {
      v: 1, kind: 'connection', id: receipt.connectionId || ('c' + id().slice(1)),
      inviteId: invite.id, mySide: 'from',
      shareScope: 'none', counterpartScope: validScope(receipt.shareScope),
      from: JSON.parse(JSON.stringify(invite.from)),
      to: JSON.parse(JSON.stringify(receipt.to)),
      status: 'accepted', createdAt: invite.createdAt,
      acceptedAt: receipt.acceptedAt || now(),
      firstJobCompletedAt: null, referral: null, events: []
    };
    push(connection, invite.from.name, 'invite_created', '');
    push(connection, connection.to.name, 'invite_accepted', connection.to.ais.join(', '));
    var done = clone(invite); done.status = 'accepted';
    done.acceptedAt = connection.acceptedAt;
    return { invite: done, connection: connection };
  }
  function applyDeclineReceipt(invite, receipt, opts) {
    opts = opts || {};
    if (!invite || invite.kind !== 'invite') throw new Error('not an invite');
    if (!receipt || receipt.kind !== 'decline_receipt') throw new Error('not a decline receipt');
    requireId(invite.id, 'invite');
    requireId(receipt.inviteId, 'receipt invite');
    if (receipt.inviteId !== invite.id)
      throw new Error('receipt does not match this invite');
    if (invite.status !== 'pending') throw new Error('invite is not pending: ' + invite.status);
    if (!clean(receipt.fromName, 60)) throw new Error('inviter name is required in receipt');
    if (!clean(receipt.toName, 60)) throw new Error('decliner name is required in receipt');
    if (receipt.fromName !== invite.from.name)
      throw new Error('receipt inviter name does not match this invite');
    checkReceiptWindow(invite, receipt.declinedAt, 'decline', opts.now);
    var done = clone(invite); done.status = 'declined';
    done.declinedAt = receipt.declinedAt || now();
    push(done, done.to.name, 'invite_declined', '');
    return done;
  }
  /* Start a job from a persistent connection: both sides' AIs prefilled.
     Either side may start; the other side becomes the counterpart. */
  function startJobFromConnection(connection, input) {
    input = input || {};
    if (!connection || connection.kind !== 'connection' || connection.status !== 'accepted') {
      throw new Error('an accepted connection is required to start a job');
    }
    var starterIsFrom = input.starter !== 'to';
    var mine = starterIsFrom ? connection.from : connection.to;
    var theirs = starterIsFrom ? connection.to : connection.from;
    var job = createJob(Object.assign({}, input, {
      fromName: mine.name, fromAis: mine.aiAttachments,
      toName: theirs.name, toAis: theirs.aiAttachments }));
    job.connectionId = connection.id;
    job.referralEligible = !connection.firstJobCompletedAt;
    push(job, mine.name, 'job_from_connection', connection.id);
    return job;
  }
  /* After a connection job completes: referral for both sides, once,
     at first completion. Returns updated connection (job.referral is
     granted by inspect/completeReferral as before). */
  function noteConnectionJobCompleted(connection, job) {
    var c = clone(connection);
    if (job && job.connectionId === c.id && job.status === 'completed' && !c.firstJobCompletedAt) {
      c.firstJobCompletedAt = now();
      c.referral = { grantedAt: c.firstJobCompletedAt,
        both: { connectionSlots: 2, feeDiscountNote: 'proposal' },
        note: 'Recorded only at first completed job. No payment or credit is issued by this open version.' };
      push(c, 'InvitePair', 'referral_granted', 'both sides, first job completed');
    }
    return c;
  }
  /* Compact invite encoding so the QR code stays scannable: tuple JSON. */
  function encodeInvite(invite) {
    /* v2 tuple: no email in the link, expiry included. */
    var tuple = ['v2', invite.id, invite.from.name, invite.from.ais,
      invite.to.name, invite.to.ais, invite.message,
      invite.createdAt, invite.expiresAt];
    return b64encode(JSON.stringify(tuple));
  }
  function decodeInvite(str) {
    checkEncoded(str);
    var t = JSON.parse(b64decode(str));
    /* Legacy (pre-v2) links carried no createdAt, so their 7-day
       expiry cannot be recomputed. They are rejected outright:
       ask the sender for a new invite. */
    if (!Array.isArray(t) || t[0] !== 'v2' || t.length < 8 || t.length > 9)
      throw new Error('not an InvitePair invite link');
    requireId(t[1], 'invite');
    checkText(t[2], 'inviter name', true);
    checkAiList(t[3], 'inviter', true);
    checkText(t[4], 'counterpart name', false);
    checkAiList(t[5], 'counterpart', false);
    checkText(t[6], 'invite message', false);
    checkText(t[7], 'invite created time', true);
    var created = new Date(t[7]).getTime();
    if (!t[7] || isNaN(created)) throw new Error('invite link has no valid created time');
    if (created > Date.now() + 5 * 60 * 1000)
      throw new Error('invite link created time is in the future');
    var invite = createInvite({ fromName: t[2], fromAis: t[3],
      toName: t[4] || '(invited)', toAis: t[5], message: t[6] || '',
      createdAt: t[7] });
    if (!t[4]) invite.to.name = '';
    invite.id = t[1]; /* charset already verified above */
    /* t[8] (a claimed expiry) is ignored: createInvite already set
       expiresAt = createdAt + 7 days, and that is the only expiry. */
    invite.email = '';
    return invite;
  }

  /* --- link encoding: the whole job inside the URL hash --- */
  function encodeJob(job) {
    var json = JSON.stringify(job);
    var b64;
    if (typeof Buffer !== 'undefined') b64 = Buffer.from(json, 'utf8').toString('base64');
    else b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeJob(str) {
    var b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var json;
    if (typeof Buffer !== 'undefined') json = Buffer.from(b64, 'base64').toString('utf8');
    else json = decodeURIComponent(escape(atob(b64)));
    var job = JSON.parse(json);
    if (!job || job.v !== 1 || !job.id || !job.status) throw new Error('not an InvitePair job link');
    return job;
  }

  /* Whose turn is it? Drives the inbox order: your turn first. */
  function turnOf(job, myName) {
    var me = clean(myName, 60);
    var iAmFrom = me && job.from.name === me;
    var iAmTo = me && job.to.name === me;
    switch (job.status) {
      case 'invited': return iAmTo ? 'you' : 'them';
      case 'quoted': return iAmFrom ? 'you' : 'them';
      case 'accepted': case 'amount_approved': case 'sent_back': return iAmTo ? 'you' : 'them';
      case 'submitted': return iAmFrom ? 'you' : 'them';
      default: return 'done';
    }
  }

  /* --- portable context pack, second opinion, governance, costs ---
     Pure helpers for the static beta: the browser keeps state in
     localStorage; a deployed hub later enforces the same scopes. */
  var SHARE_SCOPES = ['none', 'summary', 'full'];
  var PERMISSION_SCOPES = ['read', 'draft', 'act'];
  /* Capability groups used only to flag possible paid overlap. */
  var AI_GROUPS = {
    'Claude': 'general', 'ChatGPT': 'general', 'Gemini': 'general',
    'Grok': 'general', 'DeepSeek': 'general', 'Mistral': 'general',
    'Copilot': 'general', 'Meta AI': 'general', 'Muse': 'general',
    'Perplexity': 'research', 'Ollama / LM Studio': 'local', 'Other': 'other'
  };

  function normalizeContextPack(pack) {
    pack = pack && typeof pack === 'object' ? pack : {};
    return {
      v: 1,
      preferences: clean(pack.preferences, 4000),
      decisions: clean(pack.decisions, 4000),
      constraints: clean(pack.constraints, 4000)
    };
  }
  /* What a connection may see: none = nothing, summary = preferences
     only, full = preferences + decisions + constraints. */
  function contextPackForScope(pack, scope) {
    var p = normalizeContextPack(pack);
    if (scope === 'full') return p;
    if (scope === 'summary') return { v: 1, preferences: p.preferences, decisions: '', constraints: '' };
    return { v: 1, preferences: '', decisions: '', constraints: '' };
  }
  function contextPrompt(pack, scope, aiName, lang) {
    var p = contextPackForScope(pack, scope || 'full');
    var ja = lang !== 'en';
    var lines = [ja ? '以下は私の共通コンテキストです。今後の回答で前提としてください。'
                    : 'This is my shared context. Treat it as given in your answers.'];
    if (aiName) lines.push((ja ? '宛先AI: ' : 'For: ') + clean(aiName, 40));
    if (p.preferences) lines.push((ja ? '好み・進め方: ' : 'Preferences: ') + p.preferences);
    if (p.decisions) lines.push((ja ? '決めたこと: ' : 'Decisions already made: ') + p.decisions);
    if (p.constraints) lines.push((ja ? '制約・守ること: ' : 'Constraints: ') + p.constraints);
    if (!p.preferences && !p.decisions && !p.constraints)
      lines.push(ja ? '（共有する内容はありません）' : '(Nothing shared)');
    return lines.join('\n');
  }
  function secondOpinionPrompt(question, pack, aiName, lang, scope) {
    var ja = lang !== 'en';
    var lines = [contextPrompt(pack, scope || 'none', aiName, lang), '',
      (ja ? '質問: ' : 'Question: ') + clean(question, 4000), '',
      ja ? '結論を最初に、根拠と反対意見も含めて短く答えてください。'
         : 'Lead with your conclusion; keep it short and include reasons and the strongest counterpoint.'];
    return lines.join('\n');
  }
  /* costs: {aiName: monthly USD}. Only attached AIs are counted. */
  function costSummary(costs, ais) {
    costs = costs && typeof costs === 'object' ? costs : {};
    var total = 0, paid = [], byGroup = {};
    (Array.isArray(ais) ? ais : []).forEach(function (ai) {
      var n = Number(costs[ai]);
      if (!isFinite(n) || n <= 0) return;
      total += n; paid.push(ai);
      var g = AI_GROUPS[ai] || 'other';
      byGroup[g] = byGroup[g] || { group: g, ais: [], total: 0 };
      byGroup[g].ais.push(ai); byGroup[g].total += n;
    });
    var overlaps = Object.keys(byGroup).map(function (g) { return byGroup[g]; })
      .filter(function (x) { return x.ais.length >= 2; });
    return { total: Math.round(total * 100) / 100,
      yearly: Math.round(total * 12 * 100) / 100,
      paidCount: paid.length, overlaps: overlaps };
  }
  /* Append one audit event; newest first, capped. Returns a new list. */
  function auditEvent(list, event, detail) {
    var out = Array.isArray(list) ? list.slice() : [];
    out.unshift({ t: now(), event: clean(event, 40), detail: clean(detail, 200) });
    return out.slice(0, 200);
  }


  return {
    AIS: AIS, AI_ROLES: AI_ROLES, FEE_RATE: FEE_RATE,
    aiAttachments: aiAttachments, attachAis: attachAis, requireAiRole: requireAiRole, addDrafts: addDrafts,
    createJob: createJob, accept: accept, decline: decline,
    createInvite: createInvite, acceptInvite: acceptInvite, declineInvite: declineInvite,
    revokeInvite: revokeInvite, disconnectConnection: disconnectConnection,
    isInviteExpired: isInviteExpired, expiryOfInvite: expiryOfInvite,
    sameAiSet: sameAiSet, pairSummary: pairSummary, INVITE_TTL_MS: INVITE_TTL_MS,
    AI_ALLOWLIST: AI_ALLOWLIST, isValidId: isValidId,
    samePersonFingerprint: samePersonFingerprint,
    encodeAcceptReceipt: encodeAcceptReceipt, decodeAcceptReceipt: decodeAcceptReceipt,
    encodeDeclineReceipt: encodeDeclineReceipt, decodeDeclineReceipt: decodeDeclineReceipt,
    applyAcceptReceipt: applyAcceptReceipt, applyDeclineReceipt: applyDeclineReceipt,
    startJobFromConnection: startJobFromConnection,
    noteConnectionJobCompleted: noteConnectionJobCompleted,
    encodeInvite: encodeInvite, decodeInvite: decodeInvite,
    approveAmount: approveAmount, submit: submit, inspect: inspect,
    feeBreakdown: feeBreakdown, formatEventTime: formatEventTime,
    encodeJob: encodeJob, decodeJob: decodeJob,
    turnOf: turnOf,
    SHARE_SCOPES: SHARE_SCOPES, PERMISSION_SCOPES: PERMISSION_SCOPES, AI_GROUPS: AI_GROUPS,
    normalizeContextPack: normalizeContextPack, contextPackForScope: contextPackForScope,
    contextPrompt: contextPrompt, secondOpinionPrompt: secondOpinionPrompt,
    costSummary: costSummary, auditEvent: auditEvent
  };
});
