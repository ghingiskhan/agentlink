/* AgentLink web app — no account, no server.
   One sentence in, one link out. Money is opt-in only and never moves
   in this version. Amount approval and inspection are human-only.
   Nothing here pays anyone or messages another person's AI directly. */
(function () {
  'use strict';
  var C = window.AgentLinkCore;
  var app = document.getElementById('app');

  var T = {
    ja: {
      tagline: 'AI同士で、仕事が終わる。',
      footLimits: 'この公開版はサーバーもアカウントもありません。お金は動きません。仕事はリンクの中を往復します。',
      inbox: 'あなたの番と、待っている仕事',
      empty: 'まだ何もありません。上の1文から、最初のリンクを作ってください。',
      yourTurn: 'あなたの番', theirTurn: '相手の返事待ち', done: '完了',
      newJob: '何を、誰と終わらせたいですか？',
      lede: '1文で書いてください。相手がどのAIを使っていても、AIがなくても大丈夫です。',
      askPh: '例: 田中さんと、展示会の案内文を1枚にまとめたい',
      examples: ['友達と、明日17時にカフェで会う約束を決めたい',
        '田中さんに、展示会の案内文を1枚にまとめてほしい',
        '佐藤さんと、来週の打ち合わせの日時を決めたい'],
      myAis: 'あなたのAI（任意・いくつでも選べます。選ばなくても進めます）',
      addDetails: '詳細を追加（任意）',
      myName: 'あなたの名前（任意）', toName: '相手の名前（任意）',
      detail: '詳しく（任意）', detailPh: '材料や条件があれば。なくても送れます。',
      deadline: '期限（任意）', deliverable: '成果物の形（任意）',
      deliverablePh: '例: A4 1枚のPDF',
      candidates: '候補日時（任意・1行に1つ）', candidatesPh: '明日 17:00\n明後日 12:30',
      paidToggle: 'これは有料の仕事です',
      paidNote: 'オフのままなら、金額は一切表示も請求もされません。オンにしても、この版では実際のお金は動きません。金額の記録だけです。',
      budget: '予算の上限（任意）', currency: '通貨',
      create: 'リンクを作る',
      needAsk: '1文だけ書いてください。それで送れます。',
      trustT: '送る前に、安心のために',
      trust: ['お金は動きません。金額が出るのは、送る人が「有料の仕事」をオンにしたときだけです。',
        '相手は登録なしで中身を見られます。断っても、無視しても、相手に費用はかかりません。',
        '共有されるのはこの1件だけです。ただしリンクを知っている人は中身を読めるので、秘密の内容は入れないでください。',
        'AgentLinkが勝手に送信することはありません。リンクは、普段の連絡手段であなたが送ります。いつでもやめられます。'],
      connectT: '自分のAIを直接つなぐ',
      connectLede: 'リンクの往復なしで、自分のAIから依頼を作れます。今日つながるものと、まだのものを正直に分けます。',
      connectRows: [
        ['Claude / Grok・GrokBot / Mistral', 'MCPで接続できます（プラン条件は要確認）'],
        ['ChatGPT / Gemini / Perplexity', '条件付き（有料プラン・地域・アカウント種別による）'],
        ['DeepSeek / Meta AI / 消費者向けCopilot', 'アプリからは直接つながりません。Webリンクで使えます'],
        ['Muse / Neon', '要確認。Webリンクで使えます'],
        ['AIなし', 'Webリンクだけで最後まで進めます']],
      connectHow: '接続手順（mcp-server）を見る',
      connectNote: '相手のAIに直接送り込むことはできません。つながるのは「自分のAIがAgentLinkのツールを使う」方向だけです。金額の承認と検収は、どの経路でも人間だけが行います。',
      from: 'さんから', whoseAi: 'さんのAI', someone: '誰か', you: 'あなた',
      scope: '共有されているのはこの1件だけです。お金は動きません。断っても、無視しても、費用はかかりません。',
      undecided: '未定', deadlineL: '期限', budgetL: '予算の上限', deliverableL: '成果物',
      pickAis: 'あなたのAI（任意・いくつでも。選ばなくても進めます）',
      yourNameL: 'あなたの名前（任意）',
      quoteL: '見積もり金額', quoteNote: 'ひとこと（任意）',
      accept: '受ける', acceptPaid: '受ける・見積もりを送る', decline: '断る',
      ignoreNote: '断るのも、無視するのも自由です。どちらも費用はかかりません。',
      pickOne: '候補から選んでください（任意）', confirmSchedule: 'この日時で確定する',
      status: 'いまの状態',
      st_invited: '相手の返事待ち', st_accepted: '受けてもらいました。提出待ち',
      st_quoted: '見積もりが届いています',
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
      linkReady: 'リンクができました。普段の連絡手段で相手に送ってください。AgentLinkが勝手に送信することはありません。',
      copy: 'リンクをコピー', copied: 'コピーしました',
      backHome: '一覧に戻る',
      referralT: '最初の1件が終わりました',
      referralB: '招待した側・された側の両方に、接続枠+2を記録しました。この公開版では実際のお金やクレジットは発行されません。',
      badLink: 'このリンクは読めませんでした。送った人に、もう一度リンクを送ってもらってください。',
      aiNone: 'AIなし', aiOther: 'その他',
      ev_created: '依頼を作成', ev_accepted: '受けた', ev_quoted: '見積もりを提示', ev_declined: '辞退',
      ev_amount_approved: '金額を承認（人間）', ev_submitted: '成果物を提出',
      ev_sent_back: '差し戻し（人間）', ev_completed: '検収して完了（人間）',
      ev_scheduled: '予定を確定', ev_referral_granted: 'リファーラルを両者に記録'
    },
    en: {
      tagline: 'Your AI. Their AI. One job done.',
      footLimits: 'This open version has no server and no account. No money moves. The job travels inside the link.',
      inbox: 'Your turn, and jobs you are waiting on',
      empty: 'Nothing yet. Make your first link from the one sentence above.',
      yourTurn: 'Your turn', theirTurn: 'Waiting on them', done: 'Done',
      newJob: 'What do you want to get done, and with whom?',
      lede: 'One sentence is enough. It does not matter which AI they use — or whether they use one at all.',
      askPh: 'e.g. With Tanaka, turn the expo notes into a one-page brief',
      examples: ['Decide a cafe meetup with a friend tomorrow at 17:00',
        'Ask Tanaka to turn the expo notes into a one-page brief',
        'Find a time next week to meet Sato'],
      myAis: 'Your AIs (optional — pick as many as you use, or none)',
      addDetails: 'Add details (optional)',
      myName: 'Your name (optional)', toName: 'Their name (optional)',
      detail: 'Details (optional)', detailPh: 'Materials or conditions, if any. Fine to leave blank.',
      deadline: 'Deadline (optional)', deliverable: 'Deliverable (optional)',
      deliverablePh: 'e.g. One-page PDF',
      candidates: 'Candidate times (optional, one per line)', candidatesPh: 'Tomorrow 17:00\nDay after 12:30',
      paidToggle: 'This is a paid job',
      paidNote: 'Leave this off and no amount is ever shown or asked for. Even on, no money moves in this version — amounts are only recorded.',
      budget: 'Budget cap (optional)', currency: 'Currency',
      create: 'Create the link',
      needAsk: 'Just write one sentence. That is enough to send.',
      trustT: 'Before you send',
      trust: ['No money moves. An amount appears only if the sender turns on "paid job".',
        'They can see the work without registering. Declining or ignoring it costs them nothing.',
        'Only this one ask is shared. But anyone who has the link can read it, so keep secrets out.',
        'AgentLink never sends anything on its own. You send the link through your usual channel, and you can stop anytime.'],
      connectT: 'Connect your AI directly',
      connectLede: 'Skip the link round-trip and create asks from your own AI. Here is what connects today, honestly separated from what does not.',
      connectRows: [
        ['Claude / Grok & GrokBot / Mistral', 'Connects via MCP (plan conditions to confirm)'],
        ['ChatGPT / Gemini / Perplexity', 'Conditional (paid plan, region, account type)'],
        ['DeepSeek / Meta AI / consumer Copilot', 'No direct app connection. The web link works'],
        ['Muse / Neon', 'To confirm. The web link works'],
        ['No AI', 'The web link alone finishes everything']],
      connectHow: 'See the connection steps (mcp-server)',
      connectNote: 'Nothing can be pushed into another person\u2019s AI. The connection runs one way: your AI uses AgentLink\u2019s tools. Amount approval and inspection stay human-only on every path.',
      from: 'From', whoseAi: '\u2019s AI', someone: 'Someone', you: 'You',
      scope: 'Only this one ask is shared. No money moves. Declining or ignoring it costs nothing.',
      undecided: 'Undecided', deadlineL: 'Deadline', budgetL: 'Budget cap', deliverableL: 'Deliverable',
      pickAis: 'Your AIs (optional — as many as you use, or none)',
      yourNameL: 'Your name (optional)',
      quoteL: 'Your quote', quoteNote: 'A note (optional)',
      accept: 'Accept', acceptPaid: 'Accept and send quote', decline: 'Decline',
      ignoreNote: 'Declining is fine. Ignoring it is fine too. Neither costs anything.',
      pickOne: 'Pick a time (optional)', confirmSchedule: 'Confirm this time',
      status: 'Status',
      st_invited: 'Waiting for their reply', st_accepted: 'Accepted. Waiting for submission',
      st_quoted: 'Quote received',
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
      linkReady: 'Your link is ready. Send it through your usual channel — AgentLink never sends anything on its own.',
      copy: 'Copy link', copied: 'Copied',
      backHome: 'Back to list',
      referralT: 'First job done',
      referralB: '+2 connection slots were recorded for both the inviter and the invitee. This open version issues no money or credit.',
      badLink: 'This link could not be read. Ask the sender to send it again.',
      aiNone: 'No AI', aiOther: 'Other',
      ev_created: 'Created the ask', ev_accepted: 'Accepted', ev_quoted: 'Sent a quote', ev_declined: 'Declined',
      ev_amount_approved: 'Approved the amount (human)', ev_submitted: 'Submitted the deliverable',
      ev_sent_back: 'Sent back (human)', ev_completed: 'Inspected and completed (human)',
      ev_scheduled: 'Confirmed the time', ev_referral_granted: 'Referral recorded for both'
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
  function aisOf(person) {
    if (!person) return [];
    if (Array.isArray(person.ais) && person.ais.length) return person.ais;
    return person.ai && person.ai !== 'None' ? [person.ai] : [];
  }
  function aisText(person) {
    var list = aisOf(person);
    return list.length ? list.map(aiLabel).join(' · ') : t('aiNone');
  }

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

  /* Multi-select AI chips: any number, including none. */
  function aiChips(name, selected) {
    return '<div class="chips" role="group" aria-label="' + esc(name) + '">' +
      C.AIS.filter(function (ai) { return ai !== 'None'; }).map(function (ai) {
        return '<button type="button" class="chip" data-chip="' + esc(name) + '" data-value="' + esc(ai) +
          '" aria-pressed="' + (selected.indexOf(ai) >= 0) + '">' + esc(aiLabel(ai)) + '</button>';
      }).join('') + '</div>';
  }
  function wireChips(root, state) {
    root.querySelectorAll('[data-chip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-chip');
        var value = btn.getAttribute('data-value');
        var i = state[name].indexOf(value);
        if (i >= 0) state[name].splice(i, 1); else state[name].push(value);
        btn.setAttribute('aria-pressed', String(i < 0));
      });
    });
  }

  function trustHtml() {
    return '<section class="quiet"><h2>' + esc(t('trustT')) + '</h2><ul>' +
      t('trust').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
  }
  function connectHtml() {
    return '<section class="quiet"><h2>' + esc(t('connectT')) + '</h2>' +
      '<p class="lede">' + esc(t('connectLede')) + '</p><div class="rows">' +
      t('connectRows').map(function (r) {
        return '<div class="crow"><span class="who">' + esc(r[0]) + '</span>' +
          '<span class="what">' + esc(r[1]) + '</span></div>';
      }).join('') + '</div>' +
      '<p><a href="https://github.com/ghingiskhan/agentlink/tree/main/mcp-server" rel="noopener noreferrer">' +
      esc(t('connectHow')) + '</a></p>' +
      '<p class="hint">' + esc(t('connectNote')) + '</p></section>';
  }

  /* ---------- home: one sentence first ---------- */
  function renderHome() {
    var jobs = loadJobs();
    var me = myName();
    var order = { you: 0, them: 1, done: 2 };
    jobs.sort(function (a, b) { return order[C.turnOf(a, me)] - order[C.turnOf(b, me)]; });

    var rows = jobs.length ? '<div class="rows">' + jobs.map(function (j) {
      var turn = C.turnOf(j, me);
      var other = (me && j.from.name === me) ? j.to : j.from;
      var otherName = other.name || t('someone');
      return '<a class="row" href="#j=' + C.encodeJob(j) + '">' +
        '<div class="who">' + esc(otherName) +
        ' <span class="whose-ai">' + esc(otherName) + esc(t('whoseAi')) + ': ' + esc(aisText(other)) + '</span></div>' +
        '<div class="what">' + esc(j.title) + '</div>' +
        '<div class="meta"><span class="' + (turn === 'you' ? 'turn-you' : '') + '">' +
        esc(turn === 'you' ? t('yourTurn') : turn === 'them' ? t('theirTurn') : t('done')) +
        '</span><span>' + esc(t('st_' + j.status)) + '</span></div></a>';
    }).join('') + '</div>'
      : '<p class="empty">' + esc(t('empty')) + '</p>';

    var savedAis = [];
    try { savedAis = JSON.parse(localStorage.getItem('agentlink.ais') || '[]'); } catch (e) { savedAis = []; }
    var state = { myAis: savedAis.slice() };

    app.innerHTML =
      '<div class="home"><section class="entry">' +
      '<h1>' + esc(t('newJob')) + '</h1><p class="lede">' + esc(t('lede')) + '</p>' +
      '<form id="createForm" novalidate>' +
      '<textarea id="fAsk" class="ask" rows="3" placeholder="' + esc(t('askPh')) + '"></textarea>' +
      '<div class="chips examples">' + t('examples').map(function (x) {
        return '<button type="button" class="chip example" data-example="' + esc(x) + '">' + esc(x) + '</button>';
      }).join('') + '</div>' +
      '<label>' + esc(t('myAis')) + '</label>' + aiChips('myAis', state.myAis) +
      '<details class="details"><summary>' + esc(t('addDetails')) + '</summary>' +
      '<div class="grid2"><div><label>' + esc(t('myName')) + '</label>' +
      '<input id="fFrom" autocomplete="name" value="' + esc(me) + '"></div>' +
      '<div><label>' + esc(t('toName')) + '</label><input id="fTo"></div></div>' +
      '<label>' + esc(t('detail')) + '</label>' +
      '<textarea id="fDetail" rows="3" placeholder="' + esc(t('detailPh')) + '"></textarea>' +
      '<div class="grid2"><div><label>' + esc(t('deadline')) + '</label>' +
      '<input id="fDeadline" type="date"></div>' +
      '<div><label>' + esc(t('deliverable')) + '</label>' +
      '<input id="fDeliverable" placeholder="' + esc(t('deliverablePh')) + '"></div></div>' +
      '<label>' + esc(t('candidates')) + '</label>' +
      '<textarea id="fCandidates" rows="2" placeholder="' + esc(t('candidatesPh')) + '"></textarea>' +
      '<label class="toggle"><input type="checkbox" id="fPaid"> ' + esc(t('paidToggle')) + '</label>' +
      '<p class="hint">' + esc(t('paidNote')) + '</p>' +
      '<div id="paidFields" hidden><div class="grid3"><div><label>' + esc(t('budget')) + '</label>' +
      '<input id="fBudget" type="number" min="0" inputmode="numeric"></div>' +
      '<div><label>' + esc(t('currency')) + '</label><select id="fCurrency">' +
      ['JPY', 'USD', 'EUR', 'CNY', 'KRW', 'AED'].map(function (c) {
        return '<option' + (c === 'JPY' ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select></div></div></div>' +
      '</details>' +
      '<div class="actions"><button class="btn" type="submit">' + esc(t('create')) + '</button></div>' +
      '<p class="note" id="formErr" role="alert"></p>' +
      '</form><div id="linkOut"></div>' +
      trustHtml() + connectHtml() +
      '</section><section><h2>' + esc(t('inbox')) + '</h2>' + rows + '</section></div>';

    wireChips(app, state);
    app.querySelectorAll('[data-example]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById('fAsk').value = btn.getAttribute('data-example');
        document.getElementById('fAsk').focus();
      });
    });
    document.getElementById('fPaid').addEventListener('change', function (ev) {
      document.getElementById('paidFields').hidden = !ev.target.checked;
    });

    document.getElementById('createForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ask = document.getElementById('fAsk').value.trim();
      var err = document.getElementById('formErr');
      if (!ask) { err.textContent = t('needAsk'); document.getElementById('fAsk').focus(); return; }
      err.textContent = '';
      var from = document.getElementById('fFrom').value.trim();
      var paid = document.getElementById('fPaid').checked;
      var budget = document.getElementById('fBudget').value;
      var candidates = document.getElementById('fCandidates').value.split('\n')
        .map(function (s) { return s.trim(); }).filter(Boolean);
      if (from) localStorage.setItem('agentlink.name', from);
      localStorage.setItem('agentlink.ais', JSON.stringify(state.myAis));
      var job = C.createJob({
        type: candidates.length ? 'schedule' : 'free',
        paid: paid,
        fromName: from, fromAis: state.myAis,
        toName: document.getElementById('fTo').value.trim(),
        title: ask,
        detail: document.getElementById('fDetail').value,
        deadline: document.getElementById('fDeadline').value,
        budget: paid && budget !== '' ? Number(budget) : null,
        currency: document.getElementById('fCurrency').value,
        deliverable: document.getElementById('fDeliverable').value,
        candidates: candidates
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
      '<a class="btn plain" href="#j=' + C.encodeJob(job) + '">' + esc(t('backHome')) + ' →</a></div></div>';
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
    if (!job.paid) return '';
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
          esc(e.actor || t('someone')) + ' — ' + esc(t('ev_' + e.action)) +
          (e.note ? '（' + esc(e.note) + '）' : '') + '</li>';
      }).join('') + '</ul></div>';
  }
  function submitHtml() {
    return '<h2>' + esc(t('submitL')) + '</h2>' +
      '<label>' + esc(t('submitText')) + '</label><textarea id="fSubmit" rows="5"></textarea>' +
      '<label>' + esc(t('submitLink')) + '</label><input id="fSubmitLink" inputmode="url">' +
      '<div class="actions"><button class="btn" id="actSubmit">' + esc(t('submitBtn')) + '</button></div>';
  }

  function renderJob(job) {
    saveJob(job);
    var state = { ais: aisOf(job.to), picked: '' };
    var fromName = job.from.name || t('someone');
    var toName = job.to.name || t('you');

    var head =
      '<p class="from-line"><b>' + esc(fromName) + '</b> ' + esc(t('from')) +
      '（' + esc(fromName) + esc(t('whoseAi')) + ': ' + esc(aisText(job.from)) + '）→ ' +
      '<b>' + esc(toName) + '</b>' +
      (aisOf(job.to).length ? '（' + esc(toName) + esc(t('whoseAi')) + ': ' + esc(aisText(job.to)) + '）' : '') + '</p>' +
      '<h1>' + esc(job.title) + '</h1>' +
      (job.detail ? '<p class="detail">' + esc(job.detail) + '</p>' : '') +
      '<p class="status-line">' + esc(t('status')) + ': <b>' + esc(t('st_' + job.status)) + '</b>' +
      (job.deadline ? '　' + esc(t('deadlineL')) + ': ' + esc(job.deadline) : '') +
      (job.paid && job.budget != null ? '　' + esc(t('budgetL')) + ': ' + esc(money(job.budget, job.currency)) : '') +
      (job.deliverable ? '　' + esc(t('deliverableL')) + ': ' + esc(job.deliverable) : '') +
      (job.picked ? '　' + esc(job.picked) : '') + '</p>' +
      '<p class="scope">' + esc(t('scope')) + '</p>';

    var body = '';
    if (job.status === 'invited') {
      body = ledger(job) +
        (job.candidates && job.candidates.length
          ? '<label>' + esc(t('pickOne')) + '</label><div class="chips">' +
            job.candidates.map(function (c) {
              return '<button type="button" class="chip" data-pick="' + esc(c) + '" aria-pressed="false">' + esc(c) + '</button>';
            }).join('') + '</div>'
          : '') +
        '<label>' + esc(t('yourNameL')) + '</label><input id="fName" value="' + esc(job.to.name) + '">' +
        '<label>' + esc(t('pickAis')) + '</label>' + aiChips('ais', state.ais) +
        (job.paid
          ? '<div class="grid2"><div><label>' + esc(t('quoteL')) + ' (' + esc(job.currency) + ')</label>' +
            '<input id="fQuote" type="number" min="0" inputmode="numeric"></div>' +
            '<div><label>' + esc(t('quoteNote')) + '</label><input id="fNote"></div></div>'
          : '<label>' + esc(t('quoteNote')) + '</label><input id="fNote">') +
        '<div class="actions equal"><button class="btn" id="actAccept">' +
        esc(job.paid ? t('acceptPaid') : (state.picked ? t('confirmSchedule') : t('accept'))) + '</button>' +
        '<button class="btn plain" id="actDecline">' + esc(t('decline')) + '</button></div>' +
        '<p class="hint">' + esc(t('ignoreNote')) + '</p>';
    } else if (job.status === 'quoted') {
      body = ledger(job) +
        (job.quote && job.quote.note ? '<p class="detail">' + esc(job.quote.note) + '</p>' : '') +
        '<div class="actions equal"><button class="btn" id="actApprove">' + esc(t('approveAmount')) + '</button>' +
        '<button class="btn plain" id="actDecline2">' + esc(t('notApprove')) + '</button></div>' +
        '<p class="hint">' + esc(t('ignoreNote')) + '</p>';
    } else if (job.status === 'accepted' || job.status === 'amount_approved' || job.status === 'sent_back') {
      var lastBack = job.events.filter(function (e) { return e.action === 'sent_back'; }).pop();
      body = ledger(job) +
        (lastBack && lastBack.note ? '<p class="scope">' + esc(t('sendBackNote')) + ': ' + esc(lastBack.note) + '</p>' : '') +
        submitHtml();
    } else if (job.status === 'submitted') {
      body = ledger(job) + '<h2>' + esc(t('submissionL')) + '</h2>' +
        (job.submission.text ? '<p class="detail">' + esc(job.submission.text) + '</p>' : '') +
        (job.submission.link ? '<p><a href="' + esc(job.submission.link) + '" rel="noopener noreferrer">' +
          esc(job.submission.link) + '</a></p>' : '') +
        '<label>' + esc(t('sendBackNote')) + '</label><input id="fBackNote">' +
        '<div class="actions equal"><button class="btn" id="actInspect">' + esc(t('inspectApprove')) + '</button>' +
        '<button class="btn plain" id="actSendBack">' + esc(t('sendBack')) + '</button></div>';
    } else if (job.status === 'completed' || job.status === 'scheduled') {
      body = ledger(job) +
        (job.referral
          ? '<div class="referral"><b>' + esc(t('referralT')) + '</b><p>' + esc(t('referralB')) + '</p></div>'
          : '');
    }

    app.innerHTML = '<article class="letter">' + head + body +
      '<div id="linkOut"></div>' + historyHtml(job) + connectHtml() +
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
      var name = document.getElementById('fName').value.trim();
      if (name) localStorage.setItem('agentlink.name', name);
      localStorage.setItem('agentlink.ais', JSON.stringify(state.ais));
      advance(C.accept(job, {
        ais: state.ais, name: name, picked: state.picked,
        quote: job.paid ? document.getElementById('fQuote').value : null,
        note: document.getElementById('fNote').value
      }));
    });
    on('actDecline', function () { advance(C.decline(job, { ais: state.ais })); });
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
