/* AgentLink web app — no account, no server.
   A job travels inside the link; each step hands back a new link to send.
   Amount approval and inspection are human-only. Nothing here pays anyone
   or messages another person's AI directly. */
(function () {
  'use strict';
  var C = window.AgentLinkCore;
  var app = document.getElementById('app');

  var T = {
    ja: {
      tagline: 'AI同士で、仕事が終わる。',
      footLimits: 'この公開版はサーバーもアカウントもありません。仕事はリンクの中を往復します。実決済・実認証・相手のAIへの直接送信はできません。金額の承認と検収は人間だけが行います。',
      inbox: 'あなたの番と、待っている仕事',
      empty: 'まだ仕事はありません。下のフォームから、最初の1件を送ってください。相手は登録なしで中身を見られます。',
      yourTurn: 'あなたの番', theirTurn: '相手の返事待ち', done: '完了',
      newJob: '誰に、何を頼みますか',
      lede: '相手がどのAIを使っていても構いません。リンクを開けば、登録前に仕事の中身が見えます。',
      myName: 'あなたの名前', myAi: 'あなたのAI',
      toName: '相手の名前', toAi: '相手のAI（分かれば）',
      type: '頼み方',
      tWork: '仕事を頼む', tWorkS: '成果物と期限を決めて',
      tQuote: '見積もりを取る', tQuoteS: '金額を出してもらう',
      tSchedule: '予定を合わせる', tScheduleS: '候補から選んでもらう',
      tFree: '自由に書く', tFreeS: '形は後から整える',
      title: '用件', titlePh: '例: 展示会の案内文を1枚にまとめてほしい',
      detail: '詳しく', detailPh: '相手のAIにもそのまま渡せるように、材料と条件を書いてください。',
      deadline: '期限（未定なら空欄のまま）', budget: '予算の上限（未定なら空欄）',
      currency: '通貨', deliverable: '成果物の形', deliverablePh: '例: A4 1枚のPDF',
      candidates: '候補日時（1行に1つ）', candidatesPh: '明日 17:00\n明後日 12:30',
      create: '招待リンクを作る',
      needNames: 'あなたの名前、相手の名前、用件を入れてください。',
      confirmUndecided: '期限や予算が未定のまま送ります。相手には「未定」と表示されます。よければもう一度押してください。',
      from: 'さんから', whoseAi: 'さんのAI',
      scope: '共有されるのはこの用件だけです。あなたの他の仕事や接続先は見えません。金額の承認と検収は、人間だけが行います。AI経由では実行できません。',
      undecided: '未定', deadlineL: '期限', budgetL: '予算の上限', deliverableL: '成果物',
      pickAi: 'あなたのAIを選んでください（後からでも構いません。AIなしでも進めます）',
      yourNameL: 'あなたの名前',
      quoteL: '見積もり金額', quoteNote: 'ひとこと（任意）',
      accept: '受ける・見積もりを送る', decline: '断る',
      pickOne: '候補から選んでください', confirmSchedule: 'この日時で確定する',
      status: 'いまの状態',
      st_invited: '相手の返事待ち', st_quoted: '見積もりが届いています',
      st_amount_approved: '金額は承認済み。納品待ち', st_submitted: '納品が届いています',
      st_sent_back: '差し戻し中。再提出待ち', st_completed: '完了',
      st_declined: '断られました', st_scheduled: '予定が確定しました',
      ledgerAmount: '見積もり金額', ledgerFee: 'AgentLink手数料 5%', ledgerNet: '相手の手取り',
      proposal: '案・未確定。この公開版では実際のお金は動きません',
      approveAmount: 'この金額で承認する', notApprove: '承認しない',
      submitL: '成果物を提出する', submitText: '本文・説明', submitLink: 'リンク（任意）',
      submitBtn: '提出する',
      inspectApprove: '検収して完了する', sendBack: '差し戻す',
      sendBackNote: '差し戻しの理由', submissionL: '届いた成果物',
      history: '記録',
      linkReady: '次のリンクができました。普段の連絡手段で相手に送ってください。AgentLinkが勝手に送信することはありません。',
      copy: 'リンクをコピー', copied: 'コピーしました',
      backHome: '一覧に戻る',
      referralT: '両者にメリットが付きました',
      referralB: '最初の1件が完了したので、招待した側・された側の両方に接続枠+2を記録しました。手数料割引は案です。この公開版では実際のお金やクレジットは発行されません。',
      badLink: 'このリンクは読めませんでした。送った人に、もう一度リンクを送ってもらってください。',
      aiNone: 'AIなし', aiOther: 'その他',
      ev_created: '依頼を作成', ev_quoted: '見積もりを提示', ev_declined: '辞退',
      ev_amount_approved: '金額を承認（人間）', ev_submitted: '成果物を提出',
      ev_sent_back: '差し戻し（人間）', ev_completed: '検収して完了（人間）',
      ev_scheduled: '予定を確定', ev_referral_granted: 'リファーラル特典を両者に記録'
    },
    en: {
      tagline: 'Your AI. Their AI. One job done.',
      footLimits: 'This open version has no server and no account. The job travels inside the link. It cannot process real payments, verify identity, or message another person\u2019s AI directly. Amount approval and inspection are human-only.',
      inbox: 'Your turn, and jobs you are waiting on',
      empty: 'No jobs yet. Send the first one from the letter. They can see the work before registering.',
      yourTurn: 'Your turn', theirTurn: 'Waiting on them', done: 'Done',
      newJob: 'Who are you asking, and for what?',
      lede: 'It does not matter which AI they use. The link shows the work before any registration.',
      myName: 'Your name', myAi: 'Your AI',
      toName: 'Their name', toAi: 'Their AI (if you know)',
      type: 'Kind of ask',
      tWork: 'Ask for work', tWorkS: 'Deliverable and deadline',
      tQuote: 'Get a quote', tQuoteS: 'They name the price',
      tSchedule: 'Find a time', tScheduleS: 'They pick from options',
      tFree: 'Write freely', tFreeS: 'Shape it later',
      title: 'The ask', titlePh: 'e.g. Turn the expo notes into a one-page brief',
      detail: 'Details', detailPh: 'Write the materials and conditions so their AI can use them as-is.',
      deadline: 'Deadline (leave blank if undecided)', budget: 'Budget cap (blank if undecided)',
      currency: 'Currency', deliverable: 'Deliverable', deliverablePh: 'e.g. One-page PDF',
      candidates: 'Candidate times (one per line)', candidatesPh: 'Tomorrow 17:00\nDay after 12:30',
      create: 'Create the invite link',
      needNames: 'Please add your name, their name, and the ask.',
      confirmUndecided: 'Deadline or budget is undecided. It will show as "undecided" — never invented. Press again to send as-is.',
      from: 'From', whoseAi: '\u2019s AI',
      scope: 'Only this ask is shared. Your other jobs and connections stay private. Amount approval and inspection are human-only and cannot run through an AI.',
      undecided: 'Undecided', deadlineL: 'Deadline', budgetL: 'Budget cap', deliverableL: 'Deliverable',
      pickAi: 'Pick your AI (optional — no AI works too)',
      yourNameL: 'Your name',
      quoteL: 'Your quote', quoteNote: 'A note (optional)',
      accept: 'Accept and send quote', decline: 'Decline',
      pickOne: 'Pick one', confirmSchedule: 'Confirm this time',
      status: 'Status',
      st_invited: 'Waiting for their reply', st_quoted: 'Quote received',
      st_amount_approved: 'Amount approved. Waiting for delivery', st_submitted: 'Delivery received',
      st_sent_back: 'Sent back. Waiting for resubmission', st_completed: 'Completed',
      st_declined: 'Declined', st_scheduled: 'Time confirmed',
      ledgerAmount: 'Quoted amount', ledgerFee: 'AgentLink fee 5%', ledgerNet: 'They receive',
      proposal: 'Proposal, not decided. No real money moves in this open version',
      approveAmount: 'Approve this amount', notApprove: 'Do not approve',
      submitL: 'Submit the deliverable', submitText: 'Text / explanation', submitLink: 'Link (optional)',
      submitBtn: 'Submit',
      inspectApprove: 'Inspect and complete', sendBack: 'Send back',
      sendBackNote: 'Reason for sending back', submissionL: 'What arrived',
      history: 'Record',
      linkReady: 'Your next link is ready. Send it through your usual channel — AgentLink never sends anything on its own.',
      copy: 'Copy link', copied: 'Copied',
      backHome: 'Back to list',
      referralT: 'Both sides earned the referral benefit',
      referralB: 'First job completed, so +2 connection slots were recorded for both the inviter and the invitee. A fee discount is a proposal. This open version issues no money or credit.',
      badLink: 'This link could not be read. Ask the sender to send it again.',
      aiNone: 'No AI', aiOther: 'Other',
      ev_created: 'Created the ask', ev_quoted: 'Sent a quote', ev_declined: 'Declined',
      ev_amount_approved: 'Approved the amount (human)', ev_submitted: 'Submitted the deliverable',
      ev_sent_back: 'Sent back (human)', ev_completed: 'Inspected and completed (human)',
      ev_scheduled: 'Confirmed the time', ev_referral_granted: 'Referral benefit recorded for both'
    }
  };

  var lang = localStorage.getItem('agentlink.lang') ||
    ((navigator.language || 'ja').indexOf('ja') === 0 ? 'ja' : 'en');
  function t(k) { return T[lang][k] || k; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(amount, currency) {
    if (amount == null) return t('undecided');
    try {
      return new Intl.NumberFormat(lang === 'ja' ? 'ja-JP' : 'en-US',
        { style: 'currency', currency: currency || 'JPY', maximumFractionDigits: 0 }).format(amount);
    } catch (e) { return amount + ' ' + (currency || ''); }
  }
  function aiLabel(ai) {
    if (!ai || ai === 'None') return t('aiNone');
    if (ai === 'Other') return t('aiOther');
    return ai;
  }

  /* local list of jobs this browser has seen */
  function loadJobs() {
    try { return JSON.parse(localStorage.getItem('agentlink.jobs') || '[]'); } catch (e) { return []; }
  }
  function saveJob(job) {
    var jobs = loadJobs().filter(function (j) { return j.id !== job.id; });
    jobs.unshift(job);
    localStorage.setItem('agentlink.jobs', JSON.stringify(jobs.slice(0, 50)));
  }
  function myName() { return localStorage.getItem('agentlink.name') || ''; }
  function jobUrl(job) {
    return location.origin + location.pathname + '#j=' + C.encodeJob(job);
  }

  function applyChrome() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.getElementById('langBtn').textContent = lang === 'ja' ? 'EN' : '日本語';
  }
  document.getElementById('langBtn').addEventListener('click', function () {
    lang = lang === 'ja' ? 'en' : 'ja';
    localStorage.setItem('agentlink.lang', lang);
    render();
  });

  function aiChips(name, selected) {
    return '<div class="chips" role="group" aria-label="' + esc(name) + '">' +
      C.AIS.map(function (ai) {
        return '<button type="button" class="chip" data-chip="' + esc(name) + '" data-value="' + esc(ai) +
          '" aria-pressed="' + (ai === selected) + '">' + esc(aiLabel(ai)) + '</button>';
      }).join('') + '</div>';
  }
  function wireChips(root, state) {
    root.querySelectorAll('[data-chip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-chip');
        state[name] = btn.getAttribute('data-value');
        root.querySelectorAll('[data-chip="' + name + '"]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
      });
    });
  }

  /* ---------- home ---------- */
  function renderHome() {
    var jobs = loadJobs();
    var me = myName();
    var order = { you: 0, them: 1, done: 2 };
    jobs.sort(function (a, b) { return order[C.turnOf(a, me)] - order[C.turnOf(b, me)]; });

    var rows = jobs.length ? '<div class="rows">' + jobs.map(function (j) {
      var turn = C.turnOf(j, me);
      var other = (me && j.from.name === me) ? j.to : j.from;
      return '<a class="row" href="#j=' + C.encodeJob(j) + '">' +
        '<div class="who">' + esc(other.name) +
        ' <span class="whose-ai">' + esc(other.name) + esc(t('whoseAi')) + ': ' + esc(aiLabel(other.ai)) + '</span></div>' +
        '<div class="what">' + esc(j.title) + '</div>' +
        '<div class="meta"><span class="' + (turn === 'you' ? 'turn-you' : '') + '">' +
        esc(turn === 'you' ? t('yourTurn') : turn === 'them' ? t('theirTurn') : t('done')) +
        '</span><span>' + esc(t('st_' + j.status)) + '</span></div></a>';
    }).join('') + '</div>'
      : '<p class="empty">' + esc(t('empty')) + '</p>';

    var state = { myAi: localStorage.getItem('agentlink.ai') || 'Muse', toAi: '', type: 'work' };
    app.innerHTML =
      '<div class="home"><section><h2>' + esc(t('inbox')) + '</h2>' + rows + '</section>' +
      '<section><h1>' + esc(t('newJob')) + '</h1><p class="lede">' + esc(t('lede')) + '</p>' +
      '<form id="createForm" novalidate>' +
      '<div class="grid2"><div><label>' + esc(t('myName')) + ' <span class="req">*</span></label>' +
      '<input id="fFrom" autocomplete="name" value="' + esc(me) + '"></div>' +
      '<div><label>' + esc(t('toName')) + ' <span class="req">*</span></label><input id="fTo"></div></div>' +
      '<label>' + esc(t('myAi')) + '</label>' + aiChips('myAi', state.myAi) +
      '<label>' + esc(t('type')) + '</label><div class="types">' +
      [['work', 'tWork', 'tWorkS'], ['quote', 'tQuote', 'tQuoteS'],
       ['schedule', 'tSchedule', 'tScheduleS'], ['free', 'tFree', 'tFreeS']].map(function (x) {
        return '<button type="button" class="type" data-type="' + x[0] + '" aria-pressed="' +
          (x[0] === state.type) + '">' + esc(t(x[1])) + '<small>' + esc(t(x[2])) + '</small></button>';
      }).join('') + '</div>' +
      '<label>' + esc(t('title')) + ' <span class="req">*</span></label>' +
      '<input id="fTitle" placeholder="' + esc(t('titlePh')) + '">' +
      '<label>' + esc(t('detail')) + '</label>' +
      '<textarea id="fDetail" rows="4" placeholder="' + esc(t('detailPh')) + '"></textarea>' +
      '<div id="workFields"><div class="grid2"><div><label>' + esc(t('deadline')) + '</label>' +
      '<input id="fDeadline" type="date"></div>' +
      '<div><label>' + esc(t('deliverable')) + '</label>' +
      '<input id="fDeliverable" placeholder="' + esc(t('deliverablePh')) + '"></div></div>' +
      '<div class="grid3"><div><label>' + esc(t('budget')) + '</label>' +
      '<input id="fBudget" type="number" min="0" inputmode="numeric"></div>' +
      '<div><label>' + esc(t('currency')) + '</label><select id="fCurrency">' +
      ['JPY', 'USD', 'EUR', 'CNY', 'KRW', 'AED'].map(function (c) {
        return '<option' + (c === 'JPY' ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select></div></div></div>' +
      '<div id="scheduleFields" hidden><label>' + esc(t('candidates')) + '</label>' +
      '<textarea id="fCandidates" rows="3" placeholder="' + esc(t('candidatesPh')) + '"></textarea></div>' +
      '<label>' + esc(t('toAi')) + '</label>' + aiChips('toAi', state.toAi) +
      '<div class="actions"><button class="btn decide" type="submit">' + esc(t('create')) + '</button></div>' +
      '<p class="err" id="formErr" role="alert"></p>' +
      '</form><div id="linkOut"></div></section></div>';

    wireChips(app, state);
    app.querySelectorAll('[data-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.type = btn.getAttribute('data-type');
        app.querySelectorAll('[data-type]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        document.getElementById('workFields').hidden = state.type === 'schedule';
        document.getElementById('scheduleFields').hidden = state.type !== 'schedule';
      });
    });

    var warned = false;
    document.getElementById('createForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var from = document.getElementById('fFrom').value.trim();
      var to = document.getElementById('fTo').value.trim();
      var title = document.getElementById('fTitle').value.trim();
      var err = document.getElementById('formErr');
      if (!from || !to || !title) { err.textContent = t('needNames'); return; }
      var deadline = document.getElementById('fDeadline').value;
      var budget = document.getElementById('fBudget').value;
      if (state.type !== 'schedule' && (!deadline || budget === '') && !warned) {
        warned = true; err.textContent = t('confirmUndecided'); return;
      }
      err.textContent = '';
      localStorage.setItem('agentlink.name', from);
      localStorage.setItem('agentlink.ai', state.myAi);
      var job = C.createJob({
        type: state.type, fromName: from, fromAi: state.myAi,
        toName: to, toAi: state.toAi, title: title,
        detail: document.getElementById('fDetail').value,
        deadline: deadline, budget: budget === '' ? null : Number(budget),
        currency: document.getElementById('fCurrency').value,
        deliverable: document.getElementById('fDeliverable').value,
        candidates: document.getElementById('fCandidates').value.split('\n')
      });
      saveJob(job);
      showLink(document.getElementById('linkOut'), job);
    });
  }

  function showLink(el, job) {
    var url = jobUrl(job);
    el.innerHTML = '<div class="linkbox"><p>' + esc(t('linkReady')) + '</p>' +
      '<textarea rows="3" readonly id="linkText">' + esc(url) + '</textarea>' +
      '<div class="actions"><button type="button" class="btn" id="copyBtn">' + esc(t('copy')) + '</button>' +
      '<a class="btn plain" href="#j=' + C.encodeJob(job) + '">' + esc(job.to.name) + ' →</a></div></div>';
    document.getElementById('copyBtn').addEventListener('click', function () {
      var ta = document.getElementById('linkText');
      ta.select();
      var done = function () { document.getElementById('copyBtn').textContent = t('copied'); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { document.execCommand('copy'); done(); });
      else { document.execCommand('copy'); done(); }
    });
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------- job letter ---------- */
  function ledger(job) {
    var amount = job.quote ? job.quote.amount : job.budget;
    var fb = C.feeBreakdown(amount);
    if (!fb) return '';
    return '<div class="ledger"><table>' +
      '<tr><td>' + esc(t('ledgerAmount')) + '</td><td class="n">' + esc(money(fb.amount, job.currency)) + '</td></tr>' +
      '<tr><td>' + esc(t('ledgerFee')) + ' <span class="proposal">' + esc(t('proposal')) + '</span></td>' +
      '<td class="n">−' + esc(money(fb.fee, job.currency)) + '</td></tr>' +
      '<tr class="total"><td>' + esc(t('ledgerNet')) + '</td><td class="n">' + esc(money(fb.net, job.currency)) + '</td></tr>' +
      '</table></div>';
  }
  function historyHtml(job) {
    return '<div class="history"><h2>' + esc(t('history')) + '</h2><ul>' +
      job.events.map(function (e) {
        return '<li><time>' + esc(e.t.slice(0, 16).replace('T', ' ')) + '</time>' +
          esc(e.actor) + ' — ' + esc(t('ev_' + e.action)) +
          (e.note ? '（' + esc(e.note) + '）' : '') + '</li>';
      }).join('') + '</ul></div>';
  }

  function renderJob(job) {
    saveJob(job);
    var me = myName();
    var iAmFrom = me && job.from.name === me;
    var state = { ai: job.to.ai || 'Claude', picked: '' };

    var head =
      '<p class="from-line"><b>' + esc(job.from.name) + '</b> ' + esc(t('from')) +
      '（' + esc(job.from.name) + esc(t('whoseAi')) + ': ' + esc(aiLabel(job.from.ai)) + '）→ ' +
      '<b>' + esc(job.to.name) + '</b>' +
      (job.to.ai ? '（' + esc(job.to.name) + esc(t('whoseAi')) + ': ' + esc(aiLabel(job.to.ai)) + '）' : '') + '</p>' +
      '<h1>' + esc(job.title) + '</h1>' +
      (job.detail ? '<p class="detail">' + esc(job.detail) + '</p>' : '') +
      '<p class="status-line">' + esc(t('status')) + ': <b>' + esc(t('st_' + job.status)) + '</b>' +
      (job.type !== 'schedule'
        ? '　' + esc(t('deadlineL')) + ': ' + esc(job.deadline || t('undecided')) +
          '　' + esc(t('budgetL')) + ': ' + esc(money(job.budget, job.currency)) +
          (job.deliverable ? '　' + esc(t('deliverableL')) + ': ' + esc(job.deliverable) : '')
        : (job.picked ? '　' + esc(job.picked) : '')) + '</p>' +
      '<p class="scope">' + esc(t('scope')) + '</p>';

    var body = '';
    if (job.status === 'invited' && job.type === 'schedule') {
      body = '<label>' + esc(t('pickAi')) + '</label>' + aiChips('ai', state.ai) +
        '<label>' + esc(t('pickOne')) + '</label><div class="chips">' +
        job.candidates.map(function (c) {
          return '<button type="button" class="chip" data-pick="' + esc(c) + '" aria-pressed="false">' + esc(c) + '</button>';
        }).join('') + '</div>' +
        '<div class="actions"><button class="btn decide" id="actAccept">' + esc(t('confirmSchedule')) + '</button>' +
        '<button class="btn plain" id="actDecline">' + esc(t('decline')) + '</button></div>';
    } else if (job.status === 'invited') {
      body = ledger(job) +
        '<label>' + esc(t('yourNameL')) + '</label><input id="fName" value="' + esc(job.to.name) + '">' +
        '<label>' + esc(t('pickAi')) + '</label>' + aiChips('ai', state.ai) +
        '<div class="grid2"><div><label>' + esc(t('quoteL')) + ' (' + esc(job.currency) + ')</label>' +
        '<input id="fQuote" type="number" min="0" inputmode="numeric" value="' +
        (job.budget == null ? '' : job.budget) + '"></div>' +
        '<div><label>' + esc(t('quoteNote')) + '</label><input id="fNote"></div></div>' +
        '<div class="actions"><button class="btn decide" id="actAccept">' + esc(t('accept')) + '</button>' +
        '<button class="btn plain" id="actDecline">' + esc(t('decline')) + '</button></div>';
    } else if (job.status === 'quoted') {
      body = ledger(job) +
        (job.quote && job.quote.note ? '<p class="detail">' + esc(job.quote.note) + '</p>' : '') +
        '<div class="actions"><button class="btn decide" id="actApprove">' + esc(t('approveAmount')) + '</button>' +
        '<button class="btn plain" id="actDecline2">' + esc(t('notApprove')) + '</button></div>';
    } else if (job.status === 'amount_approved' || job.status === 'sent_back') {
      var lastBack = job.events.filter(function (e) { return e.action === 'sent_back'; }).pop();
      body = ledger(job) +
        (lastBack && lastBack.note ? '<p class="scope">' + esc(t('sendBackNote')) + ': ' + esc(lastBack.note) + '</p>' : '') +
        '<h2>' + esc(t('submitL')) + '</h2>' +
        '<label>' + esc(t('submitText')) + '</label><textarea id="fSubmit" rows="5"></textarea>' +
        '<label>' + esc(t('submitLink')) + '</label><input id="fSubmitLink" inputmode="url">' +
        '<div class="actions"><button class="btn decide" id="actSubmit">' + esc(t('submitBtn')) + '</button></div>';
    } else if (job.status === 'submitted') {
      body = ledger(job) + '<h2>' + esc(t('submissionL')) + '</h2>' +
        (job.submission.text ? '<p class="detail">' + esc(job.submission.text) + '</p>' : '') +
        (job.submission.link ? '<p><a href="' + esc(job.submission.link) + '" rel="noopener noreferrer">' +
          esc(job.submission.link) + '</a></p>' : '') +
        '<label>' + esc(t('sendBackNote')) + '</label><input id="fBackNote">' +
        '<div class="actions"><button class="btn decide" id="actInspect">' + esc(t('inspectApprove')) + '</button>' +
        '<button class="btn plain" id="actSendBack">' + esc(t('sendBack')) + '</button></div>';
    } else if (job.status === 'completed' || job.status === 'scheduled') {
      body = (job.type !== 'schedule' ? ledger(job) : '') +
        (job.referral
          ? '<div class="referral"><b>' + esc(t('referralT')) + '</b><p>' + esc(t('referralB')) + '</p></div>'
          : '');
    }

    app.innerHTML = '<article class="letter">' + head + body +
      '<div id="linkOut"></div>' + historyHtml(job) +
      '<p><a href="./">' + esc(t('backHome')) + '</a></p></article>';

    wireChips(app, state);
    app.querySelectorAll('[data-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.picked = btn.getAttribute('data-pick');
        app.querySelectorAll('[data-pick]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
      });
    });

    function advance(next) {
      saveJob(next);
      history.replaceState(null, '', '#j=' + C.encodeJob(next));
      renderJob(next);
      showLink(document.getElementById('linkOut'), next);
    }
    function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); }

    on('actAccept', function () {
      if (job.type === 'schedule') {
        if (!state.picked) return;
        advance(C.accept(job, { ai: state.ai, picked: state.picked }));
      } else {
        var name = document.getElementById('fName').value.trim();
        if (name) localStorage.setItem('agentlink.name', name);
        localStorage.setItem('agentlink.ai', state.ai);
        advance(C.accept(job, {
          ai: state.ai, name: name,
          quote: document.getElementById('fQuote').value,
          note: document.getElementById('fNote').value
        }));
      }
    });
    on('actDecline', function () { advance(C.decline(job, { ai: state.ai })); });
    on('actDecline2', function () { advance(C.decline(job, {})); });
    on('actApprove', function () { advance(C.approveAmount(job)); });
    on('actSubmit', function () {
      advance(C.submit(job, {
        text: document.getElementById('fSubmit').value,
        link: document.getElementById('fSubmitLink').value
      }));
    });
    on('actInspect', function () { advance(C.inspect(job, true)); });
    on('actSendBack', function () {
      advance(C.inspect(job, false, document.getElementById('fBackNote').value));
    });
    void iAmFrom;
  }

  function render() {
    applyChrome();
    var m = location.hash.match(/#j=([A-Za-z0-9\-_]+)/);
    if (m) {
      try { renderJob(C.decodeJob(m[1])); return; }
      catch (e) {
        app.innerHTML = '<article class="letter"><h1>AgentLink</h1><p>' + esc(t('badLink')) +
          '</p><p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
        return;
      }
    }
    renderHome();
  }
  window.addEventListener('hashchange', render);
  render();
})();
