/* AgentLink beta — attach AIs on BOTH sides, equally.
   Your side and their side show the identical 12 AI cards, the same
   limit, and the same price per attached AI. Invite by link, email,
   or QR; accepting keeps a persistent connection. Beta: no charge. */
(function () {
  'use strict';
  var C = window.AgentLinkCore;
  var app = document.getElementById('app');
  var LIMIT = 12; /* same cap on both sides */

  var AI_VALUES = ['Claude', 'ChatGPT', 'Gemini', 'Grok', 'DeepSeek', 'Mistral',
    'Perplexity', 'Copilot', 'Meta AI', 'Muse', 'Ollama / LM Studio', 'Other'];

  var T = {
    ja: {
      tagline: 'あなたのエージェント・ハブ。',
      footLimits: 'ベータ版です。まだ課金されません。この公開版はサーバーもアカウントもありません。接続と招待はこの端末に保存され、招待リンクを知っている人は中身を読めます。秘密の内容は入れないでください。',
      navPricing: '料金', navConnect: 'AIをつなぐ',
      heroH: 'あなたのAIと相手のAIを、同じ数だけくっつける。',
      betaBadge: 'ベータ版 · まだ課金されません',
      heroSub: 'あなた側も相手側も、同じ12種のAIカードから同じ上限までくっつけられます。招待は知っている相手だけに、リンク・メール・QRコードで。ランダムな相手とはつながりません。相手が受けたら、両側のAIがくっついた接続が残ります。',
      payerLine: '払うのは招待する側だけです。誘われた人は無料です。',
      priceStrip: 'ベータ版 · まだ課金されません · 最初の接続は無料 · Plus $10 / Pro $30（月額・米ドル、両側同数のベータ料金案）',
      symmetryT: '両側、同じ条件です',
      symmetry: ['同じ12種のAIカード', '同じ上限（各側12体まで）', '両側とも同じ数だけ', '誘われた人は無料です'],
      youSide: 'あなた側', themSide: '相手側',
      sideSub: '使っているAIを全部タップ。複数同時で大丈夫です。',
      theirSub: '相手が使っているAIをタップ。分からなければ空でも送れ、相手が受けるときに自分のAIをくっつけられます。',
      attach: 'くっつける', attached: 'くっついています', stepsToggle: '接続手順',
      countOf: function (n) { return n + ' / ' + LIMIT + '体'; },
      equalNote: '両側とも同じ12枚・同じ上限12体です。',
      balance: function (a, b) { return 'あなた側 ' + a + '体 ⇄ 相手側 ' + b + '体（各側 ' + LIMIT + '体まで）'; },
      inviteT: '相手を招待する',
      inviteSub: 'リンク・メール・QRコードのどれでも送れます。相手が受けたら、両側のAIがくっついた接続になります。',
      myName: 'あなたの名前', toName: '相手の名前',
      inviteEmail: '相手のメール（任意）', inviteMsg: 'ひとこと（任意）',
      inviteCreate: '招待リンクとQRを作る', inviteReady: '招待ができました。リンクかQRを送ってください。',
      inviteMail: 'メールで送る', copy: 'リンクをコピー', copied: 'コピーしました',
      copyFail: 'コピーできませんでした。長押しでコピーしてください',
      connectionsT: 'あなたの接続', noConnections: 'まだ接続はありません。上の招待から始められます。',
      pending: '招待中（返事待ち）', acceptedSt: '接続済み', someone: '誰か', pausedPill: '一時停止中', pausedNote: '全接続を一時停止中です。再開すると招待を作れます。',
      inviteFrom: 'さんからの招待', inviteAccept: '受けてつながる', inviteDecline: '断る',
      inviteFreeFirst: 'あなたは無料です。課金は招待した側だけです。',
      inviteScopeT: '受ける前に見える範囲',
      inviteScope: function (from, mine, theirs) { return from + 'さんから。あなた側 ' + mine + '体 ⇄ 相手側 ' + theirs + '体。見えるのは、名前・くっつけたAI・ひとことだけです。記憶の中身は見えません。後からいつでも接続を切れます。'; },
      inviteAcceptNote: '受けると、あなたのAIと相手のAIがくっついた接続が残ります。あなた側も同じ12種から同じ上限までくっつけられます。',
      scopeChoiceT: '相手に見せる範囲（ベータでは選択の記録まで）',
      scopeChoices: ['名前とAIだけ（既定）', '共有メモも見せる', '何も見せない'],
      nextStepsT: 'つながりました。次に起きること',
      nextSteps: ['相手のAIから届いたら、通知と要約がここに来ます（常時稼働はhub配置後）', '共有する記憶の範囲は、上の選択のまま最小から始めます', '接続は残ります。後からAIを増やしたり、切ったりできます'],
      monthlyT: '今月あなたのハブがしたこと',
      monthlyBody: '実測が入るまで、ここに数字は出しません。接続・通知・要約の記録が入ったら、月ごとにここで見せます。',
      ignoreNote: '断るのも、無視するのも自由です。どちらも費用はかかりません。',
      connectedDone: 'つながりました', backHome: 'トップに戻る',
      badLink: 'このリンクは読めませんでした。送った人に、もう一度リンクを送ってもらってください。',
      yourNameL: 'あなたの名前', aiOther: 'その他',
      pricingT: '料金：接続数と、両側同数のAIで決まります（ベータ料金案・未確定、まだ課金されません）',
      pricingNote: '払うのは招待する側だけです。誘われた人は無料です。あなた側も相手側も、同じ数だけくっつけられます。価格はベータ料金案で、ベータ中は課金されません。',
      downgradeNote: '解約しても接続と履歴は消えません。無料枠（接続1人・あなた側3体 ⇄ 相手側3体）に縮むだけです。相手側の接続は相手のものなので、あなたの解約で相手まで消えません。上限を超えた接続は読み取り専用になり、再加入で復活します。',
      plans: [
        ['Free', '$0', 'まずつながる', ['接続1人まで', 'あなた側3体 ⇄ 相手側3体', '招待リンク・メール・QR', 'この端末に記憶を保存']],
        ['Plus', '$10/月', '常駐ハブを使う人へ', ['接続10人まで', 'あなた側10体 ⇄ 相手側10体', '常時稼働・通知（予定）', '記憶とスキルの保存（予定）']],
        ['Pro', '$30/月', 'AI接続の窓口にする人へ', ['接続する相手は無制限', 'あなた側30体 ⇄ 相手側30体', '権限と上限・監査履歴（予定）', '優先サポート（予定）']]],
      countExampleT: '数え方の例（案）',
      countExample: 'あなた側3体 ⇄ 相手側3体、相手1人と接続中ならFreeの範囲です。払うのは招待する側だけです。誘われた人は無料です。',
      currencyNote: '月額は世界共通の案として米ドルで表示しています。実際の請求通貨はまだ未確定です。ベータ中は課金されません。',
      connectT: '全てのAIとつながります（ベータ）',
      connectLede: 'どのAIにも具体的な接続経路があります。MCP、A2A、自分のAPIキー（BYOK）、Webhook、メール、そして最後の砦としてリンク＋貼り付け文。あなた側でも相手側でも、同じ経路が使えます。',
      aiCards: [
        ['Claude', 'MCP / APIキー', 'MCPサーバー（mcp-server）を追加するか、AnthropicのAPIキーを登録します。'],
        ['ChatGPT', 'APIキー / リンク', 'OpenAIのAPIキーを登録するか、リンク＋貼り付け文でつながります。'],
        ['Gemini', 'APIキー / A2A', 'Google AI StudioのAPIキーを登録します（OpenAI互換口）。A2A対応エージェントからは tasks/send で直接つながります。'],
        ['Grok / GrokBot', 'MCP / APIキー', 'MCPで接続するか、xAIのAPIキーを登録します。'],
        ['DeepSeek', 'APIキー / リンク', 'DeepSeekのAPIキーを登録するか、リンク＋貼り付け文でつながります。'],
        ['Mistral', 'MCP / APIキー', 'MCPで接続するか、MistralのAPIキーを登録します。'],
        ['Perplexity', 'APIキー / MCP', 'PerplexityのAPIキーを登録するか、MCPで接続します。'],
        ['Copilot', 'APIキー / リンク', 'OpenAI互換のAPIキーを登録するか、リンク＋貼り付け文でつながります。'],
        ['Meta AI', 'リンク＋貼り付け文', 'リンクを開き、貼り付け文をMeta AIに貼って回答を貼り返します。'],
        ['Muse', 'MCP / Webhook', 'MCP-over-HTTP（/mcp）にAIトークンで接続するか、Webhookで通知を受け取ります。'],
        ['Ollama / LM Studio', 'ローカル接続', '自分のPCの http://localhost:11434/v1（Ollama）等を登録します。キー不要です。'],
        ['その他・自作AI', '何でも接続', 'OpenAI互換API（URL＋モデル名）、MCP、A2A、Webhook、メール返信のどれでもつながります。']],
      categoryT: 'この分野について',
      categoryBody: 'a16zの「Big Ideas 2027」は、エージェント同士がつながり、本人確認や権限の仕組みが必要になる未来を2027年の主題に挙げています。AgentLinkは、知っている相手同士からその入口を作る試みです。a16zによる推薦ではありません。',
      categoryLink: 'a16z Frontier: Big Ideas 2027',
      trustStrip: '運営: Wasim Fukase · 両側同じ条件 · 共有されるのは招待の内容だけです'
    },
    en: {
      tagline: 'Your agent hub.',
      footLimits: 'Beta. No charge yet. This open version has no server and no account. Connections and invites are kept on this device, and anyone who has an invite link can read it — keep secrets out.',
      navPricing: 'Pricing', navConnect: 'Connect your AI',
      heroH: 'Attach your AIs and their AIs — the same number on both sides.',
      betaBadge: 'Beta · No charge yet',
      heroSub: 'Your side and their side attach from the identical 12 AI cards, up to the same limit. Invite only people you know, by link, email, or QR code — never random matching; when they accept, the connection keeps both sides’ AIs attached.',
      payerLine: 'Only the inviter pays. The person invited is free.',
      priceStrip: 'Beta · No charge yet · First connections free · Plus $10 / Pro $30 per month, USD (beta pricing, equal on both sides)',
      symmetryT: 'Same terms on both sides',
      symmetry: ['Identical 12 AI cards', 'Same limit (up to 12 per side)', 'Same number on both sides', 'The person invited is free'],
      youSide: 'Your side', themSide: 'Their side',
      sideSub: 'Tap every AI you use. Several at once is fine.',
      theirSub: 'Tap the AIs they use. If you do not know, leave it empty — they attach their own when they accept.',
      attach: 'Attach', attached: 'Attached', stepsToggle: 'Connection steps',
      countOf: function (n) { return n + ' / ' + LIMIT + ' AIs'; },
      equalNote: 'Both sides: the same 12 cards and the same limit of 12.',
      balance: function (a, b) { return 'Your side ' + a + ' ⇄ Their side ' + b + ' (up to ' + LIMIT + ' each)'; },
      inviteT: 'Invite them',
      inviteSub: 'Send it by link, email, or QR code. When they accept, both sides’ AIs stay attached as a connection.',
      myName: 'Your name', toName: 'Their name',
      inviteEmail: 'Their email (optional)', inviteMsg: 'A note (optional)',
      inviteCreate: 'Create invite link & QR', inviteReady: 'Invite ready. Send the link or show the QR code.',
      inviteMail: 'Send by email', copy: 'Copy link', copied: 'Copied',
      copyFail: 'Copy failed — select and copy manually',
      connectionsT: 'Your connections', noConnections: 'No connections yet. Start with an invite above.',
      pending: 'Invite pending', acceptedSt: 'Connected', someone: 'Someone', pausedPill: 'Paused', pausedNote: 'All connections are paused. Resume to create invites.',
      inviteFrom: 'Invite from', inviteAccept: 'Accept & connect', inviteDecline: 'Decline',
      inviteFreeFirst: 'You are free. Only the person who invited you pays.',
      inviteScopeT: 'What is visible before you accept',
      inviteScope: function (from, mine, theirs) { return 'From ' + from + '. Your side ' + mine + ' ⇄ Their side ' + theirs + '. Visible: name, attached AIs, and the note only. Memory contents are not visible. You can disconnect any time later.'; },
      inviteAcceptNote: 'Accepting keeps a connection with your AIs and theirs attached. Your side attaches from the same 12 cards, up to the same limit.',
      scopeChoiceT: 'What they can see (beta records the choice only)',
      scopeChoices: ['Name and AIs only (default)', 'Also shared notes', 'Nothing'],
      nextStepsT: 'Connected. What happens next',
      nextSteps: ['When their AI reaches you, notification and summary arrive here (always-on after hub deployment)', 'Shared memory starts at the minimum scope chosen above', 'The connection stays. Add AIs or disconnect later'],
      monthlyT: 'What your hub did this month',
      monthlyBody: 'No numbers here until real measurements exist. Once connection, notification, and summary records exist, they will show here monthly.',
      ignoreNote: 'Declining is fine. Ignoring it is fine too. Neither costs anything.',
      connectedDone: 'Connected', backHome: 'Back to top',
      badLink: 'This link could not be read. Ask the sender to send it again.',
      yourNameL: 'Your name', aiOther: 'Other',
      pricingT: 'Pricing: by connections, same number of AIs on both sides (beta proposal — no charge yet)',
      pricingNote: 'Only the inviter pays. The person invited is free. Both sides attach the same number. Beta pricing proposal; the beta charges nothing.',
      downgradeNote: 'Cancelling does not delete connections or history. You shrink to the free tier (1 connection, your side 3 ⇄ their side 3). Their connection is theirs, so your cancellation does not delete theirs. Over-limit connections become read-only and revive on rejoining.',
      plans: [
        ['Free', '$0', 'Connect first', ['1 connection', 'Your side 3 ⇄ Their side 3', 'Invite by link, email, or QR', 'Memory kept on this device']],
        ['Plus', '$10/mo', 'For an always-on hub', ['10 connections', 'Your side 10 ⇄ Their side 10', 'Always-on & notifications (planned)', 'Saved memory & skills (planned)']],
        ['Pro', '$30/mo', 'Your AI-connection front door', ['Unlimited connections', 'Your side 30 ⇄ Their side 30', 'Permissions, limits & audit history (planned)', 'Priority support (planned)']]],
      countExampleT: 'How counting works (proposed)',
      countExample: 'Your side 3 ⇄ Their side 3, connected to 1 person, is inside Free. Only the inviter pays. The person invited is free.',
      currencyNote: 'Monthly plans are shown in US dollars as one global proposal. Actual billing currencies are not decided yet. The beta charges nothing.',
      connectT: 'Connects to every AI (beta)',
      connectLede: 'Every AI has a concrete path: MCP, A2A, your own API key (BYOK), webhook, email, and as the floor that always works, link + paste-ready text. The same paths work on your side and theirs.',
      aiCards: [
        ['Claude', 'MCP / API key', 'Add the MCP server (mcp-server), or register an Anthropic API key.'],
        ['ChatGPT', 'API key / link', 'Register an OpenAI API key, or connect by link + paste-ready text.'],
        ['Gemini', 'API key / A2A', 'Register a Google AI Studio key (OpenAI-compatible endpoint). A2A agents connect via tasks/send.'],
        ['Grok / GrokBot', 'MCP / API key', 'Connect via MCP, or register an xAI API key.'],
        ['DeepSeek', 'API key / link', 'Register a DeepSeek API key, or connect by link + paste-ready text.'],
        ['Mistral', 'MCP / API key', 'Connect via MCP, or register a Mistral API key.'],
        ['Perplexity', 'API key / MCP', 'Register a Perplexity API key, or connect via MCP.'],
        ['Copilot', 'API key / link', 'Register an OpenAI-compatible key, or connect by link + paste-ready text.'],
        ['Meta AI', 'Link + text', 'Open the link, paste the ready-made text into Meta AI, paste the answer back.'],
        ['Muse', 'MCP / webhook', 'Connect to MCP-over-HTTP (/mcp) with an AI token, or receive webhook notifications.'],
        ['Ollama / LM Studio', 'Local', 'Register your own machine, e.g. http://localhost:11434/v1 (Ollama). No key needed.'],
        ['Other / custom AI', 'Any path', 'OpenAI-compatible API (base URL + model), MCP, A2A, webhook, or email reply.']],
      categoryT: 'About this field',
      categoryBody: 'a16z’s “Big Ideas 2027” names agents connecting with each other — and the identity and permission systems that needs — as a 2027 theme. AgentLink is an attempt to build its entry point between people who already know each other. This is not an a16z endorsement.',
      categoryLink: 'a16z Frontier: Big Ideas 2027',
      trustStrip: 'Operated by Wasim Fukase · Same terms on both sides · Only the invite is shared'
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
  function aiLabel(ai) { return ai === 'Other' ? t('aiOther') : ai; }
  function aisText(person) {
    return ((person && person.ais) || []).map(aiLabel).join(' · ');
  }
  function loadList(key) {
    try { var v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function saveList(key, list) { localStorage.setItem(key, JSON.stringify(list.slice(0, 100))); }
  function myName() { return localStorage.getItem('agentlink.name') || ''; }
  function inviteUrl(invite) { return location.origin + location.pathname + '#i=' + C.encodeInvite(invite); }

  function applyChrome() {
    document.documentElement.lang = lang;
    document.title = lang === 'ja' ? 'AgentLink（ベータ）— 両側同数でAIをくっつける'
                                   : 'AgentLink (Beta) — Equal AIs on both sides';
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

  function copyText(text, btn) {
    var done = function () { if (btn) btn.textContent = t('copied'); };
    var fail = function () { if (btn) btn.textContent = t('copyFail'); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail);
    else fail();
  }

  /* One side panel. Called twice with identical structure, identical
     12 cards, identical limit — symmetry is structural, not decorative. */
  function sidePanelHtml(side, title, sub, selected) {
    return '<section class="side-panel" data-side="' + side + '" aria-label="' + esc(title) + '">' +
      '<div class="side-head"><h2>' + esc(title) + '</h2>' +
      '<span class="side-count" data-count="' + side + '">' + esc(T[lang].countOf(selected.length)) + '</span></div>' +
      '<p class="step-sub">' + esc(sub) + '</p>' +
      '<div class="aigrid">' + t('aiCards').map(function (card, i) {
        var value = AI_VALUES[i];
        var on = selected.indexOf(value) >= 0;
        return '<div class="aicard' + (on ? ' on' : '') + '">' +
          '<button type="button" class="aicard-main" data-attach="' + side + '" data-value="' + esc(value) +
          '" aria-pressed="' + on + '">' +
          '<span class="aicard-mono" aria-hidden="true">' + esc(card[0].charAt(0)) + '</span>' +
          '<span class="aicard-name">' + esc(card[0]) + '</span>' +
          '<span class="aicard-path">' + esc(card[1]) + '</span>' +
          '<span class="aicard-state">' + (on ? '✓ ' + esc(t('attached')) : '＋ ' + esc(t('attach'))) + '</span>' +
          '</button>' +
          '<details class="aicard-steps"><summary>' + esc(t('stepsToggle')) + '</summary>' +
          '<p>' + esc(card[2]) + '</p></details></div>';
      }).join('') + '</div></section>';
  }
  function balanceHtml(state) {
    var a = state.myAis.length, b = state.theirAis.length;
    function bar(n) {
      return '<span class="bal-track"><span class="bal-fill" style="width:' +
        Math.round(n / LIMIT * 100) + '%"></span></span>';
    }
    return '<div class="balance" role="status">' +
      '<span class="bal-side"><b>' + esc(t('youSide')) + '</b> ' + esc(T[lang].countOf(a)) + bar(a) + '</span>' +
      '<span class="sum-arrow" aria-hidden="true">⇄</span>' +
      '<span class="bal-side"><b>' + esc(t('themSide')) + '</b> ' + esc(T[lang].countOf(b)) + bar(b) + '</span>' +
      '<span class="bal-note">' + esc(t('equalNote')) + '</span></div>';
  }

  function pricingHtml() {
    return '<section class="band" id="pricing"><h2>' + esc(t('pricingT')) + '</h2>' +
      '<p class="lede">' + esc(t('pricingNote')) + '</p><div class="plans">' +
      t('plans').map(function (p, i) {
        return '<div class="plan' + (i === 1 ? ' plan-main' : '') + '">' +
          '<div class="plan-name">' + esc(p[0]) + '</div>' +
          '<div class="plan-price">' + esc(p[1]) + '</div>' +
          '<div class="plan-who">' + esc(p[2]) + '</div><ul>' +
          p[3].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
          '</ul></div>';
      }).join('') + '</div>' +
      '<p class="fee-example"><b>' + esc(t('countExampleT')) + '</b> ' + esc(t('countExample')) + '</p>' +
      '<p class="currency-note">' + esc(t('currencyNote')) + '</p>' +
      '<p class="downgrade-note">' + esc(t('downgradeNote')) + '</p></section>' +
      '<section class="band monthly"><h2>' + esc(t('monthlyT')) + '</h2>' +
      '<p class="lede">' + esc(t('monthlyBody')) + '</p></section>';
  }
  function categoryHtml() {
    return '<section class="band category"><h2>' + esc(t('categoryT')) + '</h2>' +
      '<p class="lede">' + esc(t('categoryBody')) + '</p>' +
      '<p><a href="https://a16zfrontier.com/posts/article/big-ideas-2027/" rel="noopener noreferrer">' +
      esc(t('categoryLink')) + '</a></p>' +
      '<p class="trust-strip">' + esc(t('trustStrip')) + '</p></section>';
  }
  function connectionsHtml() {
    var conns = loadList('agentlink.connections');
    var invites = loadList('agentlink.invites').filter(function (i) { return i.status === 'pending'; });
    var rows = conns.map(function (c) {
      return '<div class="conn-row"><div><b>' + esc(c.from.name || t('someone')) + ' ⇄ ' +
        esc(c.to.name || t('someone')) + '</b> <span class="pill-done">✓ ' + esc(t('acceptedSt')) + '</span>' +
        (window.AgentLinkHub && window.AgentLinkHub.isPaused() ? ' <span class="pill-pending">' + esc(t('pausedPill')) + '</span>' : '') +
        '<div class="conn-ais">' + esc(t('youSide')) + ' ' + (c.from.ais || []).length + ': ' + esc(aisText(c.from)) +
        ' ⇄ ' + esc(t('themSide')) + ' ' + (c.to.ais || []).length + ': ' + esc(aisText(c.to)) + '</div></div></div>';
    }).join('');
    var pending = invites.map(function (i) {
      return '<div class="conn-row pending"><div><b>' + esc(i.to.name || i.email || t('someone')) + '</b> ' +
        '<span class="pill-pending">' + esc(t('pending')) + '</span>' +
        '<div class="conn-ais">' + esc(t('youSide')) + ' ' + (i.from.ais || []).length + ': ' + esc(aisText(i.from)) +
        ' ⇄ ' + esc(t('themSide')) + ' ' + (i.to.ais || []).length + ': ' + esc(aisText(i.to)) + '</div></div>' +
        '<button type="button" class="btn plain" data-copy-invite="' + esc(i.id) + '">' + esc(t('copy')) + '</button></div>';
    }).join('');
    if (!rows && !pending) return '<p class="lede">' + esc(t('noConnections')) + '</p>';
    return '<div class="conn-list">' + rows + pending + '</div>';
  }

  function normalize(list) {
    return (Array.isArray(list) ? list : []).map(function (a) { return a === 'GrokBot' ? 'Grok' : a; })
      .filter(function (a, i, arr) { return AI_VALUES.indexOf(a) >= 0 && arr.indexOf(a) === i; })
      .slice(0, LIMIT);
  }
  function savedAis(key, legacy) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      if (Array.isArray(v)) return normalize(v);
      if (legacy) return normalize(JSON.parse(localStorage.getItem(legacy) || '[]'));
    } catch (e) { /* fall through */ }
    return [];
  }

  function renderHome() {
    var state = { myAis: savedAis('agentlink.myAis', 'agentlink.ais'),
                  theirAis: savedAis('agentlink.theirAis') };
    app.innerHTML =
      '<section class="hero attach-hero"><div class="hero-copy">' +
      '<p class="eyebrow">AgentLink — Personal Agent Hub</p>' +
      '<h1>' + esc(t('heroH')) + '</h1><p class="beta-line">' + esc(t('betaBadge')) + '</p>' +
      '<p class="hero-sub">' + esc(t('heroSub')) + '</p>' +
      '<p class="payer-line"><b>' + esc(t('payerLine')) + '</b></p>' +
      '<div class="symmetry"><b>' + esc(t('symmetryT')) + '</b><ul>' +
      t('symmetry').map(function (s) { return '<li>✓ ' + esc(s) + '</li>'; }).join('') +
      '</ul></div>' +
      '<p class="price-strip">' + esc(t('priceStrip')) + '</p>' +
      '</div></section>' +
      '<div id="balanceTop">' + balanceHtml(state) + '</div>' +
      '<div class="sides" id="connect">' +
      sidePanelHtml('myAis', t('youSide'), t('sideSub'), state.myAis) +
      '<div class="sides-arrow" aria-hidden="true">⇄</div>' +
      sidePanelHtml('theirAis', t('themSide'), t('theirSub'), state.theirAis) +
      '</div>' +
      '<div id="balanceBottom">' + balanceHtml(state) + '</div>' +
      '<section class="invite-box" id="invite"><h3>' + esc(t('inviteT')) + '</h3>' +
      '<p class="step-sub">' + esc(t('inviteSub')) + '</p>' +
      '<div class="grid2"><div><label for="invFrom">' + esc(t('myName')) + '</label>' +
      '<input id="invFrom" autocomplete="name" value="' + esc(myName()) + '"></div>' +
      '<div><label for="invTo">' + esc(t('toName')) + '</label><input id="invTo"></div></div>' +
      '<div class="grid2"><div><label for="invEmail">' + esc(t('inviteEmail')) + '</label>' +
      '<input id="invEmail" type="email" autocomplete="email"></div>' +
      '<div><label for="invMsg">' + esc(t('inviteMsg')) + '</label><input id="invMsg"></div></div>' +
      '<div class="actions"><button type="button" class="btn btn-main" id="inviteCreateBtn">' +
      esc(t('inviteCreate')) + '</button></div><p class="note" id="pausedNote" role="status"></p>' +
      '<div id="inviteOut"></div></section>' +
      '<section class="step" id="connections"><h2>' + esc(t('connectionsT')) + '</h2>' +
      '<div id="connList">' + connectionsHtml() + '</div></section>' +
      '<div id="hubToolsWrap"></div>' +
      pricingHtml() +
      '<section class="band"><h2>' + esc(t('connectT')) + '</h2>' +
      '<p class="lede">' + esc(t('connectLede')) + '</p></section>' +
      categoryHtml();

    function refresh() {
      ['myAis', 'theirAis'].forEach(function (side) {
        var el = app.querySelector('[data-count="' + side + '"]');
        if (el) el.textContent = T[lang].countOf(state[side].length);
      });
      document.getElementById('balanceTop').innerHTML = balanceHtml(state);
      document.getElementById('balanceBottom').innerHTML = balanceHtml(state);
      localStorage.setItem('agentlink.myAis', JSON.stringify(state.myAis));
      localStorage.setItem('agentlink.theirAis', JSON.stringify(state.theirAis));
      localStorage.setItem('agentlink.ais', JSON.stringify(state.myAis));
    }
    function hubCtx() {
      return { lang: lang, myAis: state.myAis, theirAis: state.theirAis,
        youSide: t('youSide'), themSide: t('themSide'), someone: t('someone'),
        esc: esc, aiLabel: aiLabel, copyText: copyText,
        connections: loadList('agentlink.connections'),
        refreshHub: refreshHub,
        onPausedChange: function () {
          refreshHub();
          document.getElementById('connList').innerHTML = connectionsHtml();
          wireCopyInvite(); syncPaused();
        } };
    }
    function refreshHub() {
      var wrap = document.getElementById('hubToolsWrap');
      if (!wrap || !window.AgentLinkHub) return;
      wrap.innerHTML = window.AgentLinkHub.html(hubCtx());
      window.AgentLinkHub.wire(hubCtx());
    }
    function syncPaused() {
      var paused = window.AgentLinkHub && window.AgentLinkHub.isPaused();
      var btn = document.getElementById('inviteCreateBtn');
      if (btn) btn.disabled = !!paused;
      var note = document.getElementById('pausedNote');
      if (note) note.textContent = paused ? t('pausedNote') : '';
    }
    refreshHub(); syncPaused();
    app.querySelectorAll('[data-attach]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var side = btn.getAttribute('data-attach');
        var value = btn.getAttribute('data-value');
        var i = state[side].indexOf(value);
        if (i >= 0) state[side].splice(i, 1);
        else if (state[side].length < LIMIT) state[side].push(value);
        var on = state[side].indexOf(value) >= 0;
        btn.setAttribute('aria-pressed', String(on));
        btn.closest('.aicard').classList.toggle('on', on);
        btn.querySelector('.aicard-state').textContent =
          on ? '✓ ' + t('attached') : '＋ ' + t('attach');
        refresh();
        if (window.AgentLinkHub) window.AgentLinkHub.audit(on ? 'attach' : 'detach', side + ': ' + value);
        refreshHub();
      });
    });
    document.getElementById('inviteCreateBtn').addEventListener('click', function () {
      if (window.AgentLinkHub && window.AgentLinkHub.isPaused()) { syncPaused(); return; }
      var from = document.getElementById('invFrom').value.trim();
      if (from) localStorage.setItem('agentlink.name', from);
      var invite = C.createInvite({ fromName: from, fromAis: state.myAis,
        toName: document.getElementById('invTo').value.trim(),
        toAis: state.theirAis, email: document.getElementById('invEmail').value.trim(),
        message: document.getElementById('invMsg').value.trim() });
      var invites = loadList('agentlink.invites'); invites.unshift(invite);
      saveList('agentlink.invites', invites);
      var url = inviteUrl(invite);
      var mail = invite.email
        ? '<a class="btn plain" href="mailto:' + esc(invite.email) + '?subject=' +
          encodeURIComponent('AgentLink') + '&body=' + encodeURIComponent(url) + '">' +
          esc(t('inviteMail')) + '</a>' : '';
      document.getElementById('inviteOut').innerHTML =
        '<div class="invite-share"><canvas id="inviteQr" width="232" height="232" role="img" aria-label="QR"></canvas>' +
        '<div><p><b>✓ ' + esc(t('inviteReady')) + '</b></p>' +
        '<p class="conn-ais">' + esc(T[lang].balance(state.myAis.length, state.theirAis.length)) + '</p>' +
        '<label for="inviteUrl">' + esc(t('copy')) + '</label>' +
        '<textarea id="inviteUrl" rows="3" readonly>' + esc(url) + '</textarea>' +
        '<div class="actions"><button type="button" class="btn" id="copyInviteBtn">' + esc(t('copy')) +
        '</button>' + mail + '</div></div></div>';
      var qrOk = window.AgentLinkQR && window.AgentLinkQR.draw(document.getElementById('inviteQr'), url, 4);
      if (!qrOk) document.getElementById('inviteQr').remove();
      document.getElementById('copyInviteBtn').addEventListener('click', function () {
        copyText(url, this);
      });
      if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_created',
        (invite.to.name || invite.email || t('someone')));
      document.getElementById('connList').innerHTML = connectionsHtml();
      wireCopyInvite(); refreshHub();
    });
    function wireCopyInvite() {
      app.querySelectorAll('[data-copy-invite]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var inv = loadList('agentlink.invites').filter(function (i) {
            return i.id === btn.getAttribute('data-copy-invite');
          })[0];
          if (inv) copyText(inviteUrl(inv), btn);
        });
      });
    }
    wireCopyInvite();
  }

  function renderInvite(invite) {
    var state = { myAis: normalize(invite.to.ais), theirAis: normalize(invite.from.ais) };
    app.innerHTML = '<article class="letter letter-wide">' +
      '<p class="free-first"><b>' + esc(t('inviteFreeFirst')) + '</b></p>' +
      '<p class="from-line"><b>' + esc(invite.from.name || t('someone')) + '</b> ' +
      (lang === 'ja' ? esc(t('inviteFrom')) : '') + '</p>' +
      '<h1>' + esc(lang === 'en'
        ? t('inviteFrom') + ' ' + (invite.from.name || t('someone'))
        : t('inviteAccept')) + '</h1>' +
      (invite.message ? '<p class="detail">' + esc(invite.message) + '</p>' : '') +
      '<div class="scope"><b>' + esc(t('inviteScopeT')) + '</b><p>' + esc(T[lang].inviteScope(invite.from.name || t('someone'), state.myAis.length, state.theirAis.length)) + '</p><p>' + esc(t('inviteAcceptNote')) + '</p></div>' +
      '<div id="balanceTop">' + balanceHtml(state) + '</div>' +
      '<div class="sides sides-invite">' +
      sidePanelHtml('myAis', t('youSide'), t('sideSub'), state.myAis) +
      '<div class="sides-arrow" aria-hidden="true">⇄</div>' +
      sidePanelHtml('theirAis', t('themSide'), t('theirSub'), state.theirAis) +
      '</div>' +
      '<label for="scopeChoice">' + esc(t('scopeChoiceT')) + '</label>' +
      '<select id="scopeChoice">' + t('scopeChoices').map(function (x, i) { return '<option value="' + i + '">' + esc(x) + '</option>'; }).join('') + '</select>' +
      '<label for="invName">' + esc(t('yourNameL')) + '</label>' +
      '<input id="invName" value="' + esc(invite.to.name) + '">' +
      '<div class="actions equal"><button class="btn btn-main" id="invAccept">' + esc(t('inviteAccept')) + '</button>' +
      '<button class="btn plain" id="invDecline">' + esc(t('inviteDecline')) + '</button></div>' +
      '<div id="invOut"></div><p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
    /* Both panels are editable here too: the invitee sets their own side,
       and sees the inviter side with the identical cards and limit. */
    app.querySelectorAll('[data-attach]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var side = btn.getAttribute('data-attach');
        var value = btn.getAttribute('data-value');
        var i = state[side].indexOf(value);
        if (i >= 0) state[side].splice(i, 1);
        else if (state[side].length < LIMIT) state[side].push(value);
        var on = state[side].indexOf(value) >= 0;
        btn.setAttribute('aria-pressed', String(on));
        btn.closest('.aicard').classList.toggle('on', on);
        btn.querySelector('.aicard-state').textContent =
          on ? '✓ ' + t('attached') : '＋ ' + t('attach');
        ['myAis', 'theirAis'].forEach(function (s) {
          var el = app.querySelector('[data-count="' + s + '"]');
          if (el) el.textContent = T[lang].countOf(state[s].length);
        });
        document.getElementById('balanceTop').innerHTML = balanceHtml(state);
        if (window.AgentLinkHub) window.AgentLinkHub.audit(on ? 'attach' : 'detach', side + ': ' + value);
      });
    });
    document.getElementById('invAccept').addEventListener('click', function () {
      var conn = C.acceptInvite(invite, {
        name: document.getElementById('invName').value.trim(), ais: state.myAis });
      var conns = loadList('agentlink.connections').filter(function (c) { return c.id !== conn.id; });
      conns.unshift(conn);
      saveList('agentlink.connections', conns);
      localStorage.setItem('agentlink.myAis', JSON.stringify(conn.to.ais));
      localStorage.setItem('agentlink.theirAis', JSON.stringify(conn.from.ais));
      localStorage.setItem('agentlink.scopeChoice.' + conn.id, document.getElementById('scopeChoice').value);
      if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_accepted', conn.from.name || '');
      this.disabled = true;
      document.getElementById('invOut').innerHTML = '<div class="referral"><b>✓ ' +
        esc(t('connectedDone')) + '</b><p>' +
        esc(T[lang].balance((conn.to.ais || []).length, (conn.from.ais || []).length)) + '</p>' +
        '<p>' + esc(aisText(conn.to)) + ' ⇄ ' + esc(aisText(conn.from)) + '</p>' +
        '<h3>' + esc(t('nextStepsT')) + '</h3><ul>' + t('nextSteps').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p><a class="btn" href="./#connections">' + esc(t('connectionsT')) + ' →</a></p></div>';
    });
    document.getElementById('invDecline').addEventListener('click', function () {
      if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_declined', invite.from.name || '');
      document.getElementById('invOut').innerHTML =
        '<p class="scope">' + esc(t('ignoreNote')) + '</p>';
    });
  }

  function render() {
    applyChrome();
    var mi = location.hash.match(/#i=([A-Za-z0-9\-_]+)/);
    if (mi) {
      try { renderInvite(C.decodeInvite(mi[1])); return; }
      catch (e) {
        app.innerHTML = '<article class="letter"><h1>AgentLink</h1><p>' + esc(t('badLink')) +
          '</p><p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
        return;
      }
    }
    renderHome();
    if (['#pricing', '#connect', '#connections', '#hubTools'].indexOf(location.hash) >= 0) {
      var el = document.querySelector(location.hash);
      if (el) el.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', render);
  render();
})();
