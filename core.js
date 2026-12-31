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
    return out.slice(0, 9);
  }

  function createJob(input) {
    input = input || {};
    /* Money is opt-in only. Unless the sender explicitly marks a paid job,
       no budget is stored and none is ever shown or asked for. */
    var paid = input.paid === true;
    var fromAis = aiList(input.fromAis, input.fromAi);
    var toAis = aiList(input.toAis, input.toAi);
    var job = {
      v: 1,
      id: id(),
      type: ['work', 'quote', 'schedule', 'free'].indexOf(input.type) >= 0 ? input.type : 'free',
      paid: paid,
      from: { name: clean(input.fromName, 60), ai: fromAis[0] || '', ais: fromAis },
      to: { name: clean(input.toName, 60), ai: toAis[0] || '', ais: toAis },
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
    var ais = aiList(opts.ais, opts.ai);
    if (ais.length) { j.to.ais = ais; j.to.ai = ais[0]; }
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
    var ais = aiList(opts.ais, opts.ai);
    if (ais.length) { j.to.ais = ais; j.to.ai = ais[0]; }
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

  return {
    AIS: AIS, FEE_RATE: FEE_RATE,
    createJob: createJob, accept: accept, decline: decline,
    approveAmount: approveAmount, submit: submit, inspect: inspect,
    feeBreakdown: feeBreakdown, formatEventTime: formatEventTime,
    encodeJob: encodeJob, decodeJob: decodeJob,
    turnOf: turnOf
  };
});
