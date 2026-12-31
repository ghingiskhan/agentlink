/* AgentLink core — shared by the web app, the MCP server, and tests.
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
      push(job, 'AgentLink', 'referral_granted', 'both sides');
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
  function createInvite(input) {
    input = input || {};
    var invite = {
      v: 1, kind: 'invite', id: 'i' + id().slice(1),
      from: person(input.fromName, input.fromAis, ['draft', 'review']),
      to: person(input.toName, input.toAis, ['draft', 'review']),
      email: clean(input.email, 200).toLowerCase(),
      message: clean(input.message, 500),
      status: 'pending', createdAt: now(), events: []
    };
    push(invite, invite.from.name, 'invite_created', invite.to.name || invite.email);
    return invite;
  }
  function acceptInvite(invite, opts) {
    opts = opts || {};
    if (!invite || invite.kind !== 'invite') throw new Error('not an invite');
    if (invite.status !== 'pending') throw new Error('invite is not pending: ' + invite.status);
    var to = person(opts.name || invite.to.name,
      (opts.ais && opts.ais.length) ? opts.ais : invite.to.ais,
      ['draft', 'review']);
    var connection = {
      v: 1, kind: 'connection', id: 'c' + id().slice(1), inviteId: invite.id,
      from: JSON.parse(JSON.stringify(invite.from)), to: to,
      status: 'accepted', createdAt: invite.createdAt, acceptedAt: now(),
      firstJobCompletedAt: null, referral: null, events: []
    };
    push(connection, invite.from.name, 'invite_created', '');
    push(connection, to.name, 'invite_accepted', to.ais.join(', '));
    return connection;
  }
  function declineInvite(invite, opts) {
    if (!invite || invite.kind !== 'invite') throw new Error('not an invite');
    if (invite.status !== 'pending') throw new Error('invite is not pending: ' + invite.status);
    var inv = clone(invite);
    inv.status = 'declined';
    push(inv, inv.to.name, 'invite_declined', clean(opts && opts.note, 500));
    return inv;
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
      push(c, 'AgentLink', 'referral_granted', 'both sides, first job completed');
    }
    return c;
  }
  /* Compact invite encoding so the QR code stays scannable: tuple JSON. */
  function encodeInvite(invite) {
    var tuple = [invite.id, invite.from.name, invite.from.ais,
      invite.to.name, invite.to.ais, invite.email, invite.message];
    var json = JSON.stringify(tuple);
    var b64;
    if (typeof Buffer !== 'undefined') b64 = Buffer.from(json, 'utf8').toString('base64');
    else b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeInvite(str) {
    var b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var json;
    if (typeof Buffer !== 'undefined') json = Buffer.from(b64, 'base64').toString('utf8');
    else json = decodeURIComponent(escape(atob(b64)));
    var t = JSON.parse(json);
    if (!Array.isArray(t) || t.length < 6) throw new Error('not an AgentLink invite link');
    var invite = createInvite({ fromName: t[1], fromAis: t[2], toName: t[3],
      toAis: t[4], email: t[5], message: t[6] || '' });
    invite.id = clean(t[0], 40) || invite.id;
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
    if (!job || job.v !== 1 || !job.id || !job.status) throw new Error('not an AgentLink job link');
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
  function secondOpinionPrompt(question, pack, aiName, lang) {
    var ja = lang !== 'en';
    var lines = [contextPrompt(pack, 'full', aiName, lang), '',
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
