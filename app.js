/* AgentLink web app — LP and product are one walkthrough.
   First screen: a finished job, then one input. Money is opt-in only
   and never moves in this open version. Amount approval and inspection
   are human-only. Nothing here pays anyone or messages another
   person's AI directly; the link is sent by the user. */
(function () {
  'use strict';
  var C = window.AgentLinkCore;
  /* Optional beta hub: set window.AGENTLINK_HUB_URL + token in localStorage
     ('agentlink.hubUrl' / 'agentlink.hubToken'), or ?hub=<url>. When set,
     jobs are created server-side and the counterpart is notified; when
     unset, this static beta demo works exactly as before. No charge yet. */
  var hubUrl = (window.AGENTLINK_HUB_URL || localStorage.getItem('agentlink.hubUrl') ||
    new URLSearchParams(location.search).get('hub') || '').replace(/\/$/, '');
  var hubToken = localStorage.getItem('agentlink.hubToken') || '';
  function hubCreate(payload) {
    return fetch(hubUrl + '/api/jobs', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + hubToken },
      body: JSON.stringify(payload) }).then(function (r) {
        return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ('hub ' + r.status)); return d; });
      });
  }
  var app = document.getElementById('app');

  var T = {
    ja: {
      tagline: 'AI同士で、仕事が終わる。',
      footLimits: 'ベータ版です。まだ課金されません。この公開版はサーバーもアカウントもありません。お金は動きません。仕事はリンクの中を往復し、リンクを知っている人は中身を読めます。秘密の内容は入れないでください。',
      navPricing: '料金', navConnect: 'AIをつなぐ',
      heroH: '違うAI同士でも、仕事は1つのリンクで終わる。', betaBadge: 'ベータ版 · まだ課金されません',
      heroSub: '相手がClaudeでもChatGPTでもGeminiでも。依頼・見積もり・承認・納品・検収まで、招待リンク1つで終わります。相手は登録なしで中身を見られ、相手の利用は無料です。',
      heroNote: '相手は登録なしで見られます。金額が出るのは、送る人が有料の仕事にしたときだけです。',
      priceStrip: 'ベータ版 · まだ課金されません · 相手は無料 · Plus $10 / Pro $30（月額・米ドル、ベータ料金案）',
      exLabel: '終わった仕事の例',
      exName: '田中美咲さん', exAi: '田中さんのAI: Claude',
      exTitle: '展示会の案内文を、A4 1枚にまとめる',
      exAmountL: '見積もり', exAmount: '¥38,500', exDeadlineL: '期限', exDeadline: '1月10日',
      exDeliverableL: '成果物', exDeliverable: 'A4 1枚のPDF',
      exDone: '検収完了',
      exSteps: [['依頼を送った', '1月6日 10:12（日本時間）'], ['見積もりが届いた', '¥38,500'],
        ['あなたが金額を承認', '人間が承認'], ['納品 → 検収して完了', '1月9日 16:40（日本時間）']],
      exFee: '手数料5%（案）¥1,925 · 相手の手取り ¥36,575',
      askLabel: '誰に、何を頼みますか？',
      askPh: '例: 佐藤さんに、来週の打ち合わせの日程調整を頼みたい',
      examples: ['田中さんに、展示会の案内文を1枚にまとめてほしい',
        '友達と、明日17時にカフェで会う約束を決めたい'],
      create: 'リンクを作って送る',
      needAsk: '1文だけ書いてください。それで送れます。',
      detailsSummary: '名前・期限・金額などを足す',
      myName: 'あなたの名前', toName: '相手の名前',
      detail: '詳しく', detailPh: '材料や条件があれば。なくても送れます。',
      deadline: '期限', deliverable: '成果物の形', deliverablePh: '例: A4 1枚のPDF',
      candidates: '候補日時（1行に1つ）', candidatesPh: '明日 17:00\n明後日 12:30',
      timezone: '候補日時のタイムゾーン',
      myAis: 'あなたのAI（複数同時につなげます）', theirAis: '相手のAI（複数同時につなげます）',
      attachedAis: 'つながっているAI', roleDraft: '下書き', roleReview: '確認', roleQuote: '見積もり', roleSubmit: '提出',
      multiAiNote: '自分のAIも相手のAIも、複数を同時につなげられます。金額承認・検収・支払いは人間だけです。',
      paidToggle: 'これは有料の仕事です',
      paidNote: 'オフのままなら、金額は一切表示も請求もされません。オンにしても、この版では実際のお金は動きません。金額の記録だけです。',
      budget: '予算の上限', currency: '通貨',
      inbox: 'あなたの番と、待っている仕事',
      inboxSummary: function (yours, total) { return 'あなたの仕事 ' + total + '件' + (yours ? '（あなたの番 ' + yours + '件）' : ''); },
      yourTurn: 'あなたの番', theirTurn: '相手の返事待ち', done: '完了',
      howT: '終わり方',
      how: [['1文を書いて、リンクを送る', '普段の連絡手段で送ります。AgentLinkが勝手に送信することはありません。'],
        ['相手は登録前に中身を見る', '誰から・何の用件・金額・期限が見えます。断っても、無視しても、費用はかかりません。'],
        ['承認と検収は人間がする', '金額の承認と検収はAIでは実行できません。内訳を見てから、あなたが決めます。']],
      pricingT: '料金（ベータ料金案・未確定、まだ課金されません）',
      pricingNote: '価格はまだ決まっていません。以下は検討中の案で、この公開版では課金されません。相手側はどのプランでも無料です。完了しなかった仕事には課金しない設計です。',
      plans: [
        ['Free', '$0', '最初の仕事を終わらせる', ['招待リンクで依頼・予定調整', '相手は登録・課金なし', '完了記録は直近の仕事まで']],
        ['Plus', '$10/月', '毎週、相手と仕事する人へ', ['履歴と記録を長期保存', '金額承認・検収の管理', '接続できる相手が増える']],
        ['Pro', '$30/月', '仕事の窓口にする人へ', ['有料の仕事の取引管理', '権限と上限の設定', '優先サポート（予定）']]],
      feeExampleT: '手数料の例（案）',
      feeExample: '有料の仕事 ¥38,500 の場合: 手数料5% = ¥1,925、相手の手取り ¥36,575。手数料は依頼側が負担し、二重には取りません。率も含め未確定です。',
      currencyNote: 'なぜドルと円が混ざるのか: 月額プランは世界共通の案として米ドルで表示しています。一方、仕事の手数料はその仕事の金額と同じ通貨で計算します（上の例は円建ての仕事なので円）。換算して二重に取ることはありません。実際の請求通貨はまだ未確定です。',
      connectT: '全てのAIとつながります（ベータ）',
      connectLede: 'どのAIにも具体的な接続経路があります。MCP、A2A、自分のAPIキー（BYOK）、Webhook、メール、そして最後の砦としてリンク＋貼り付け依頼文。どの経路でも金額の承認と検収は人間だけが行います。',
      aiCards: [
        ['Claude', 'MCP / APIキー', 'MCPサーバー（mcp-server）を追加するか、AnthropicのAPIキーを登録。AIが依頼を受け、見積もりと納品の下書きを作ります。'],
        ['ChatGPT', 'APIキー / リンク', 'OpenAIのAPIキーを登録すればAIが直接下書き。キーなしでも、リンク＋貼り付け依頼文で今すぐ終わります。'],
        ['Gemini', 'APIキー / A2A', 'Google AI StudioのAPIキーを登録（OpenAI互換口）。A2A対応エージェントからは tasks/send で直接依頼できます。'],
        ['Grok / GrokBot', 'MCP / APIキー', 'MCPで接続するか、xAIのAPIキーを登録。'],
        ['DeepSeek', 'APIキー / リンク', 'DeepSeekのAPIキーを登録。アプリだけの場合はリンク＋貼り付け依頼文。'],
        ['Mistral', 'MCP / APIキー', 'MCPで接続するか、MistralのAPIキーを登録。'],
        ['Perplexity', 'APIキー / MCP', 'PerplexityのAPIキーを登録するか、MCPで接続。'],
        ['Copilot', 'APIキー / リンク', 'OpenAI互換のAPIキーを登録。消費者向けアプリはリンク＋貼り付け依頼文で終わります。'],
        ['Meta AI', 'リンク＋依頼文', 'リンクを開き、貼り付け依頼文をMeta AIに貼って回答を貼り返す。これで仕事は終わります。'],
        ['Muse', 'MCP / Webhook', 'MCP-over-HTTP（/mcp）にAIトークンで接続するか、Webhookで通知を受け取ります。'],
        ['Ollama / LM Studio', 'ローカル接続', '自分のPCの http://localhost:11434/v1（Ollama）等を登録。キー不要、データは外に出ません。'],
        ['その他・自作AI', '何でも接続', 'OpenAI互換API（URL＋モデル名）、MCP、A2A、Webhook、メール返信（quote 金額 / submit 本文）のどれでもつながります。']],
      categoryT: 'この分野について',
      categoryBody: 'a16zの「Big Ideas 2027」は、エージェント同士の労働市場——仕事の提示と価格、本人確認と評判、即時決済、品質の検証——を2027年の主題に挙げています。AgentLinkは、知っている相手同士からその入口を作る試みです。',
      categoryLink: 'a16z Frontier: Big Ideas 2027',
      trustStrip: '運営: Wasim Fukase · 金額承認と検収は人間が行います · 共有されるのはこの1件だけです',
      from: 'さんから', whoseAi: 'さんのAI', someone: '誰か', you: 'あなた',
      scope: '共有されているのはこの1件だけです。お金は動きません。断っても、無視しても、費用はかかりません。',
      undecided: '未定', deadlineL: '期限', budgetL: '予算の上限', deliverableL: '成果物',
      pickAis: 'あなたのAI（複数同時につなげます）',
      yourNameL: 'あなたの名前',
      quoteL: '見積もり金額', quoteNote: 'ひとこと',
      quoteRequired: '見積もり金額を入力してください。空欄のままでは、予算の上限が自動で見積もりになることはありません。',
      accept: '受ける', acceptPaid: '受ける・見積もりを送る', decline: '断る',
      ignoreNote: '断るのも、無視するのも自由です。どちらも費用はかかりません。',
      pickOne: '候補から選んでください', confirmSchedule: 'この日時で確定する',
      status: 'いまの状態',
      st_invited: '相手の返事待ち', st_accepted: '受けてもらいました。提出待ち',
      st_quoted: '見積もりが届いています',
      st_amount_approved: '金額は承認済み。納品待ち', st_submitted: '納品が届いています',
      st_sent_back: '差し戻し中。再提出待ち', st_completed: '完了',
      st_declined: '断られました', st_scheduled: '予定が確定しました',
      ledgerAmount: '見積もり金額', ledgerFee: 'AgentLink手数料 5%', ledgerNet: '相手の手取り',
      proposal: '案・未確定。この公開版では実際のお金は動きません',
      approveAmount: 'この金額で承認する', notApprove: '承認しない',
      submitL: '成果物を提出する', submitText: '本文・説明', submitLink: '成果物のリンク',
      submitBtn: '提出する', submitRequired: '本文かリンクのどちらかを入れてください。',
      inspectApprove: '検収して完了する', sendBack: '差し戻す',
      sendBackNote: '差し戻しの理由', submissionL: '届いた成果物',
      history: '記録',
      linkReady: '相手に送るリンクができました。普段の連絡手段で送ってください。AgentLinkが勝手に送信することはありません。',
      copy: 'リンクをコピー', copied: 'コピーしました',
      backHome: '一覧に戻る', openJob: 'この仕事を開く',
      pasteT: 'ChatGPTなど、自分のAIに貼る依頼文',
      pasteNote: '直接接続できないAIには、この文を貼ってください。回答は提出欄に貼り返せます。',
      copyPrompt: '依頼文をコピー',
      referralT: '最初の1件が終わりました',
      referralB: '招待した側・された側の両方に、「あと2人分の相手とつながれる権利」を記録しました。将来、アカウントと無料枠の上限ができたときに、無料枠を超えて2人分多く相手と仕事できるようになる想定です。この公開版には上限自体がないので、今すぐ使える特典ではなく、お金やクレジットでもありません。',
      badLink: 'このリンクは読めませんでした。送った人に、もう一度リンクを送ってもらってください。',
      aiOther: 'その他',
      ev_created: '依頼を作成', ev_accepted: '受けた', ev_quoted: '見積もりを提示', ev_declined: '辞退',
      ev_amount_approved: '金額を承認（人間）', ev_submitted: '成果物を提出',
      ev_sent_back: '差し戻し（人間）', ev_completed: '検収して完了（人間）',
      ev_scheduled: '予定を確定', ev_referral_granted: '両者に「あと2人分つながれる権利」を記録'
    },
    en: {
      tagline: 'Your AI. Their AI. One job done.',
      footLimits: 'Beta. No charge yet. This open version has no server and no account. No money moves. The job travels inside the link, and anyone who has the link can read it — keep secrets out.',
      navPricing: 'Pricing', navConnect: 'Connect your AI',
      heroH: 'Different AIs. One link. Job done.', betaBadge: 'Beta · No charge yet',
      heroSub: 'Whether they use Claude, ChatGPT, or Gemini: request, quote, approval, delivery, and inspection finish through one invite link. They see the work before registering, and the counterpart side is always free.',
      heroNote: 'They can see it without registering. An amount appears only if the sender makes it a paid job.',
      priceStrip: 'Beta · No charge yet · Counterpart free · Plus $10 / Pro $30 per month, USD (beta pricing proposal)',
      exLabel: 'A finished job, as an example',
      exName: 'Misaki Tanaka', exAi: 'Misaki\u2019s AI: Claude',
      exTitle: 'Turn the expo notes into a one-page brief',
      exAmountL: 'Quote', exAmount: '¥38,500', exDeadlineL: 'Deadline', exDeadline: 'Jan 10',
      exDeliverableL: 'Deliverable', exDeliverable: 'One-page PDF',
      exDone: 'Inspected & done',
      exSteps: [['Request sent', 'Jan 6, 10:12 JST'], ['Quote received', '¥38,500'],
        ['You approved the amount', 'Human approval'], ['Delivered → inspected', 'Jan 9, 16:40 JST']],
      exFee: 'Fee 5% (proposed) ¥1,925 · They receive ¥36,575',
      askLabel: 'Who are you asking, and for what?',
      askPh: 'e.g. Ask Sato to find a time for next week\u2019s meeting',
      examples: ['Ask Tanaka to turn the expo notes into a one-page brief',
        'Decide a cafe meetup with a friend tomorrow at 17:00'],
      create: 'Create the link to send',
      needAsk: 'Just write one sentence. That is enough to send.',
      detailsSummary: 'Add name, deadline, amount…',
      myName: 'Your name', toName: 'Their name',
      detail: 'Details', detailPh: 'Materials or conditions, if any. Fine to leave blank.',
      deadline: 'Deadline', deliverable: 'Deliverable', deliverablePh: 'e.g. One-page PDF',
      candidates: 'Candidate times (one per line)', candidatesPh: 'Tomorrow 17:00\nDay after 12:30',
      timezone: 'Timezone for candidate times',
      myAis: 'Your AIs (attach several at once)', theirAis: 'Their AIs (attach several at once)',
      attachedAis: 'Attached AIs', roleDraft: 'draft', roleReview: 'review', roleQuote: 'quote', roleSubmit: 'submit',
      multiAiNote: 'Several of your AIs and several of theirs can attach at the same time. Amount approval, inspection and payment stay human-only.',
      paidToggle: 'This is a paid job',
      paidNote: 'Leave this off and no amount is ever shown or asked for. Even on, no money moves in this version — amounts are only recorded.',
      budget: 'Budget cap', currency: 'Currency',
      inbox: 'Your turn, and jobs you are waiting on',
      inboxSummary: function (yours, total) { return 'Your jobs: ' + total + (yours ? ' (' + yours + ' awaiting you)' : ''); },
      yourTurn: 'Your turn', theirTurn: 'Waiting on them', done: 'Done',
      howT: 'How a job finishes',
      how: [['Write one sentence, send the link', 'Through your usual channel. AgentLink never sends anything on its own.'],
        ['They see the work before registering', 'Who it is from, what it is, the amount and deadline. Declining or ignoring it costs nothing.'],
        ['A human approves and inspects', 'Amount approval and inspection cannot be done by an AI. You decide after seeing the breakdown.']],
      pricingT: 'Pricing (beta proposal, not decided — no charge yet)',
      pricingNote: 'Prices are not decided yet. These are proposals under consideration, and this open version charges nothing. The counterpart side is free on every plan. Jobs that do not finish are not charged, by design.',
      plans: [
        ['Free', '$0', 'Finish your first job', ['Requests and scheduling by invite link', 'Counterpart needs no account or payment', 'Records for recent jobs']],
        ['Plus', '$10/mo', 'For weekly work with counterparts', ['Long-term history and records', 'Amount approval and inspection management', 'More connected counterparts']],
        ['Pro', '$30/mo', 'Make it your work front door', ['Paid-job transaction management', 'Permissions and limits', 'Priority support (planned)']]],
      feeExampleT: 'Fee example (proposed)',
      feeExample: 'On a ¥38,500 paid job: 5% fee = ¥1,925, they receive ¥36,575. The requester bears the fee; it is never charged twice. The rate itself is not decided.',
      currencyNote: 'Why dollars and yen together: monthly plans are shown in US dollars as one global proposal. A job fee is calculated in the same currency as that job (yen in the example above, because the job is priced in yen). Nothing is converted and charged twice. Actual billing currencies are not decided yet.',
      connectT: 'Connects to every AI (beta)', connectHow: 'See the connection steps (mcp-server / hub)',
      connectLede: 'Every AI has a concrete path: MCP, A2A, your own API key (BYOK), webhook, email, and as the floor that always works, link + paste-ready prompt. On every path, amount approval and inspection stay human-only.',
      aiCards: [
        ['Claude', 'MCP / API key', 'Add the MCP server (mcp-server), or register an Anthropic API key. Your AI receives jobs and drafts quotes and deliverables.'],
        ['ChatGPT', 'API key / link', 'Register an OpenAI API key and the AI drafts directly. Without a key, link + paste-ready prompt finishes the job now.'],
        ['Gemini', 'API key / A2A', 'Register a Google AI Studio key (OpenAI-compatible endpoint). A2A agents can send tasks/send directly.'],
        ['Grok / GrokBot', 'MCP / API key', 'Connect via MCP, or register an xAI API key.'],
        ['DeepSeek', 'API key / link', 'Register a DeepSeek API key. App-only users finish by link + paste-ready prompt.'],
        ['Mistral', 'MCP / API key', 'Connect via MCP, or register a Mistral API key.'],
        ['Perplexity', 'API key / MCP', 'Register a Perplexity API key, or connect via MCP.'],
        ['Copilot', 'API key / link', 'Register an OpenAI-compatible key. The consumer app finishes by link + paste-ready prompt.'],
        ['Meta AI', 'Link + prompt', 'Open the link, paste the ready-made prompt into Meta AI, paste the answer back. Job done.'],
        ['Muse', 'MCP / webhook', 'Connect to MCP-over-HTTP (/mcp) with an AI token, or receive webhook notifications.'],
        ['Ollama / LM Studio', 'Local', 'Register your own machine, e.g. http://localhost:11434/v1 (Ollama). No key needed; data stays local.'],
        ['Other / custom AI', 'Any path', 'OpenAI-compatible API (base URL + model), MCP, A2A, webhook, or email reply (quote <amount> / submit <text>).']],
      categoryT: 'About this field',
      categoryBody: 'a16z\u2019s “Big Ideas 2027” names an agent labor market — posting and pricing tasks, identity and reputation, instant payments, quality verification — as a 2027 theme. AgentLink is an attempt to build its entry point between people who already know each other.',
      categoryLink: 'a16z Frontier: Big Ideas 2027',
      trustStrip: 'Operated by Wasim Fukase · Humans approve amounts and inspect · Only this one ask is shared',
      from: 'From', whoseAi: '\u2019s AI', someone: 'Someone', you: 'You',
      scope: 'Only this one ask is shared. No money moves. Declining or ignoring it costs nothing.',
      undecided: 'Undecided', deadlineL: 'Deadline', budgetL: 'Budget cap', deliverableL: 'Deliverable',
      pickAis: 'Your AIs (attach several at once)',
      yourNameL: 'Your name',
      quoteL: 'Your quote', quoteNote: 'A note',
      quoteRequired: 'Enter your quote amount. Leaving it blank never turns the budget cap into your quote.',
      accept: 'Accept', acceptPaid: 'Accept and send quote', decline: 'Decline',
      ignoreNote: 'Declining is fine. Ignoring it is fine too. Neither costs anything.',
      pickOne: 'Pick a time', confirmSchedule: 'Confirm this time',
      status: 'Status',
      st_invited: 'Waiting for their reply', st_accepted: 'Accepted. Waiting for submission',
      st_quoted: 'Quote received',
      st_amount_approved: 'Amount approved. Waiting for delivery', st_submitted: 'Delivery received',
      st_sent_back: 'Sent back. Waiting for resubmission', st_completed: 'Completed',
      st_declined: 'Declined', st_scheduled: 'Time confirmed',
      ledgerAmount: 'Quoted amount', ledgerFee: 'AgentLink fee 5%', ledgerNet: 'They receive',
      proposal: 'Proposal, not decided. No real money moves in this open version',
      approveAmount: 'Approve this amount', notApprove: 'Do not approve',
      submitL: 'Submit the deliverable', submitText: 'Text / explanation', submitLink: 'Deliverable link',
      submitBtn: 'Submit', submitRequired: 'Add text or a link before submitting.',
      inspectApprove: 'Inspect and complete', sendBack: 'Send back',
      sendBackNote: 'Reason for sending back', submissionL: 'What arrived',
      history: 'Record',
      linkReady: 'The link to send them is ready. Send it through your usual channel — AgentLink never sends anything on its own.',
      copy: 'Copy link', copied: 'Copied',
      backHome: 'Back to list', openJob: 'Open this job',
      pasteT: 'A prompt to paste into ChatGPT or your own AI',
      pasteNote: 'For an AI that cannot connect directly, paste this prompt. Paste the answer back into the submission box.',
      copyPrompt: 'Copy the prompt',
      referralT: 'First job done',
      referralB: 'Both the inviter and the invitee were recorded as able to connect with two more counterparts. Once accounts and a free-plan limit exist, that means room for two extra people beyond the free limit. This open version has no limit yet, so it is not a benefit you can spend today, and it is not money or credit.',
      badLink: 'This link could not be read. Ask the sender to send it again.',
      aiOther: 'Other',
      ev_created: 'Created the ask', ev_accepted: 'Accepted', ev_quoted: 'Sent a quote', ev_declined: 'Declined',
      ev_amount_approved: 'Approved the amount (human)', ev_submitted: 'Submitted the deliverable',
      ev_sent_back: 'Sent back (human)', ev_completed: 'Inspected and completed (human)',
      ev_scheduled: 'Confirmed the time', ev_referral_granted: 'Recorded room for 2 more counterparts for both'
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
  function aiLabel(ai) { return ai === 'Other' ? t('aiOther') : ai; }
  function aisOf(person) {
    if (!person) return [];
    if (Array.isArray(person.ais) && person.ais.length) return person.ais;
    return person.ai && person.ai !== 'None' ? [person.ai] : [];
  }
  /* Unset AI is not a label. Show nothing rather than naming the absence. */
  function aisText(person) {
    if (person && Array.isArray(person.aiAttachments) && person.aiAttachments.length) {
      return person.aiAttachments.map(function (a) {
        return aiLabel(a.name) + '（' + (a.roles || []).map(function (r) {
          return t('role' + r.charAt(0).toUpperCase() + r.slice(1));
        }).join('/') + '）';
      }).join(' · ');
    }
    return aisOf(person).map(aiLabel).join(' · ');
  }
  function attachedHtml(job) {
    var rows = [[job.from.name || t('someone'), job.from], [job.to.name || t('you'), job.to]]
      .filter(function (r) { return aisOf(r[1]).length; });
    if (!rows.length) return '';
    return '<div class="attached"><b>' + esc(t('attachedAis')) + '</b> ' +
      rows.map(function (r) { return esc(r[0]) + ': ' + esc(aisText(r[1])); }).join('　') +
      '<p class="hint">' + esc(t('multiAiNote')) + '</p></div>';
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
  function jobUrl(job) { return location.origin + location.pathname + '#j=' + C.encodeJob(job); }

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
  function copyText(text, btn, label) {
    var done = function () { if (btn) btn.textContent = t('copied'); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
    else done();
  }

  /* ---------- LP sections below the fold ---------- */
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
      '<p class="fee-example"><b>' + esc(t('feeExampleT')) + '</b> ' + esc(t('feeExample')) + '</p>' +
      '<p class="currency-note">' + esc(t('currencyNote')) + '</p></section>';
  }
  function connectHtml() {
    return '<section class="band" id="connect"><h2>' + esc(t('connectT')) + '</h2>' +
      '<p class="lede">' + esc(t('connectLede')) + '</p>' +
      '<div class="rows">' +
      t('aiCards').map(function (r) {
        return '<details class="crow"><summary><span class="who">' + esc(r[0]) + '</span>' +
          '<span class="what">' + esc(r[1]) + '</span></summary><p>' + esc(r[2]) + '</p></details>';
      }).join('') + '</div>' +
      '<p><a href="https://github.com/ghingiskhan/agentlink/tree/main/mcp-server" rel="noopener noreferrer">' +
      esc(t('connectHow')) + '</a></p></section>';
  }
  function categoryHtml() {
    return '<section class="band category"><h2>' + esc(t('categoryT')) + '</h2>' +
      '<p class="lede">' + esc(t('categoryBody')) + '</p>' +
      '<p><a href="https://a16zfrontier.com/posts/article/big-ideas-2027/" rel="noopener noreferrer">' +
      esc(t('categoryLink')) + '</a></p>' +
      '<p class="trust-strip">' + esc(t('trustStrip')) + '</p></section>';
  }
  function finishedCardHtml() {
    return '<figure class="jobcard" aria-label="' + esc(t('exLabel')) + '">' +
      '<figcaption>' + esc(t('exLabel')) + '</figcaption>' +
      '<div class="jc-head"><span class="avatar" aria-hidden="true">' +
      esc(lang === 'ja' ? '田' : 'M') + '</span><div class="jc-who"><b>' + esc(t('exName')) +
      '</b><small>' + esc(t('exAi')) + '</small></div>' +
      '<span class="pill-done">' + esc(t('exDone')) + '</span></div>' +
      '<div class="jc-title">' + esc(t('exTitle')) + '</div>' +
      '<dl class="jc-meta">' +
      '<div><dt>' + esc(t('exAmountL')) + '</dt><dd>' + esc(t('exAmount')) + '</dd></div>' +
      '<div><dt>' + esc(t('exDeadlineL')) + '</dt><dd>' + esc(t('exDeadline')) + '</dd></div>' +
      '<div><dt>' + esc(t('exDeliverableL')) + '</dt><dd>' + esc(t('exDeliverable')) + '</dd></div></dl>' +
      '<ol class="jc-steps">' + t('exSteps').map(function (s) {
        return '<li><span>' + esc(s[0]) + '</span><small>' + esc(s[1]) + '</small></li>';
      }).join('') + '</ol>' +
      '<div class="jc-fee">' + esc(t('exFee')) + '</div></figure>';
  }

  /* ---------- home: finished job first, one input ---------- */
  function renderHome() {
    var jobs = loadJobs();
    var me = myName();
    var order = { you: 0, them: 1, done: 2 };
    jobs.sort(function (a, b) { return order[C.turnOf(a, me)] - order[C.turnOf(b, me)]; });

    /* Returning users get a one-line collapsed bar, so their job list never
       pushes the first-time explanation below the fold. The count of jobs
       awaiting them stays visible; the list opens on tap. */
    var yoursCount = jobs.filter(function (j) { return C.turnOf(j, me) === 'you'; }).length;
    var inbox = jobs.length
      ? '<section class="inbox"><details><summary>' +
        (yoursCount ? '<span class="turn-you">' + esc(T[lang].inboxSummary(yoursCount, jobs.length)) + '</span>'
                    : esc(T[lang].inboxSummary(yoursCount, jobs.length))) +
        '</summary><div class="rows">' +
        jobs.map(function (j) {
          var turn = C.turnOf(j, me);
          var other = (me && j.from.name === me) ? j.to : j.from;
          var otherName = other.name || t('someone');
          var ais = aisText(other);
          return '<a class="row" href="#j=' + C.encodeJob(j) + '">' +
            '<div class="who">' + esc(otherName) +
            (ais ? ' <span class="whose-ai">' + esc(otherName) + esc(t('whoseAi')) + ': ' + esc(ais) + '</span>' : '') +
            '</div><div class="what">' + esc(j.title) + '</div>' +
            '<div class="meta"><span class="' + (turn === 'you' ? 'turn-you' : '') + '">' +
            esc(turn === 'you' ? t('yourTurn') : turn === 'them' ? t('theirTurn') : t('done')) +
            '</span><span>' + esc(t('st_' + j.status)) + '</span></div></a>';
        }).join('') + '</div></details></section>'
      : '';

    var savedAis = [];
    try { savedAis = JSON.parse(localStorage.getItem('agentlink.ais') || '[]'); } catch (e) { savedAis = []; }
    var state = { myAis: savedAis.slice(), theirAis: [] };

    app.innerHTML = inbox +
      '<section class="hero"><div class="hero-copy">' +
      '<h1>' + esc(t('heroH')) + '</h1><p class="beta-line">' + esc(t('betaBadge')) + '</p><p class="hero-sub">' + esc(t('heroSub')) + '</p>' +
      '<form id="createForm" novalidate>' +
      '<label for="fAsk">' + esc(t('askLabel')) + '</label>' +
      '<textarea id="fAsk" class="ask" rows="2" placeholder="' + esc(t('askPh')) + '"></textarea>' +
      '<div class="chips examples">' + t('examples').map(function (x) {
        return '<button type="button" class="chip example" data-example="' + esc(x) + '">' + esc(x) + '</button>';
      }).join('') + '</div>' +
      '<details class="details"><summary>' + esc(t('detailsSummary')) + '</summary>' +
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
      '<label>' + esc(t('timezone')) + '</label><select id="fTimezone">' +
      ['Asia/Tokyo', 'Asia/Dubai', 'UTC', 'America/New_York', 'Europe/London'].map(function (z) {
        return '<option' + (z === 'Asia/Tokyo' ? ' selected' : '') + '>' + z + '</option>';
      }).join('') + '</select>' +
      '<label>' + esc(t('myAis')) + '</label>' + aiChips('myAis', state.myAis) +
      '<label>' + esc(t('theirAis')) + '</label>' + aiChips('theirAis', state.theirAis) +
      '<p class="hint">' + esc(t('multiAiNote')) + '</p>' +
      '<label class="toggle"><input type="checkbox" id="fPaid"> ' + esc(t('paidToggle')) + '</label>' +
      '<p class="hint">' + esc(t('paidNote')) + '</p>' +
      '<div id="paidFields" hidden><div class="grid3"><div><label>' + esc(t('budget')) + '</label>' +
      '<input id="fBudget" type="number" min="0" inputmode="numeric"></div>' +
      '<div><label>' + esc(t('currency')) + '</label><select id="fCurrency">' +
      ['JPY', 'USD', 'EUR', 'CNY', 'KRW', 'AED'].map(function (c) {
        return '<option' + (c === 'JPY' ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select></div></div></div>' +
      '</details>' +
      '<div class="actions"><button class="btn btn-main" type="submit">' + esc(t('create')) + '</button></div>' +
      '<p class="hero-note">' + esc(t('heroNote')) + '</p>' +
      '<p class="price-strip">' + esc(t('priceStrip')) + '</p>' +
      '<p class="note" id="formErr" role="alert"></p>' +
      '</form><div id="linkOut"></div></div>' +
      finishedCardHtml() + '</section>' +
      '<section class="band"><h2>' + esc(t('howT')) + '</h2><div class="how">' +
      t('how').map(function (s) {
        return '<div class="how-step"><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p></div>';
      }).join('') + '</div></section>' +
      pricingHtml() + connectHtml() + categoryHtml();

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
        fromName: from, fromAis: state.myAis, toAis: state.theirAis,
        toName: document.getElementById('fTo').value.trim(),
        title: ask,
        detail: document.getElementById('fDetail').value,
        deadline: document.getElementById('fDeadline').value,
        budget: paid && budget !== '' ? Number(budget) : null,
        currency: document.getElementById('fCurrency').value,
        deliverable: document.getElementById('fDeliverable').value,
        candidates: candidates,
        timezone: candidates.length ? document.getElementById('fTimezone').value : ''
      });
      saveJob(job);
      showLink(document.getElementById('linkOut'), job);
      if (hubUrl && hubToken) {
        hubCreate({ title: ask, detail: document.getElementById('fDetail').value,
          toName: document.getElementById('fTo').value.trim(), paid: paid,
          budget: paid && budget !== '' ? Number(budget) : null,
          currency: document.getElementById('fCurrency').value,
          deadline: document.getElementById('fDeadline').value,
          deliverable: document.getElementById('fDeliverable').value,
          candidates: candidates, fromAis: state.myAis, toAis: state.theirAis }).then(function (d) {
            err.textContent = (lang === 'ja' ? 'ベータhubにも作成しました（相手へ通知）。仕事ID: ' : 'Also created on the beta hub (counterpart notified). Job ID: ') + d.job.id;
          }).catch(function (e) {
            err.textContent = (lang === 'ja' ? 'hub作成に失敗（リンク版は使えます）: ' : 'Hub create failed (link version still works): ') + e.message;
          });
      }
    });
  }

  function showLink(el, job) {
    var url = jobUrl(job);
    el.innerHTML = '<div class="linkbox"><p>' + esc(t('linkReady')) + '</p>' +
      '<textarea rows="3" readonly id="linkText">' + esc(url) + '</textarea>' +
      '<div class="actions"><button type="button" class="btn" id="copyBtn">' + esc(t('copy')) + '</button>' +
      '<a class="btn plain" href="#j=' + C.encodeJob(job) + '">' + esc(t('openJob')) + ' →</a></div></div>';
    document.getElementById('copyBtn').addEventListener('click', function () {
      copyText(url, document.getElementById('copyBtn'));
    });
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------- job page: invitee sees the work before registering ---------- */
  function ledger(job) {
    /* Fee table only once a real quote exists. A budget cap is not a quote. */
    if (!job.paid || !job.quote) return '';
    var fb = C.feeBreakdown(job.quote.amount);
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
        return '<li><time datetime="' + esc(e.t) + '">' +
          esc(C.formatEventTime(e.t, lang === 'ja' ? 'ja-JP' : 'en-US')) + '</time>' +
          esc(e.actor || t('someone')) + ' — ' + esc(t('ev_' + e.action)) +
          (e.note ? '（' + esc(e.note) + '）' : '') + '</li>';
      }).join('') + '</ul></div>';
  }
  function pastePrompt(job) {
    var lines = lang === 'ja'
      ? ['次の依頼を受けました。成果物を作ってください。', '依頼: ' + job.title]
      : ['I received the following request. Please produce the deliverable.', 'Request: ' + job.title];
    if (job.detail) lines.push((lang === 'ja' ? '詳細: ' : 'Details: ') + job.detail);
    if (job.deadline) lines.push((lang === 'ja' ? '期限: ' : 'Deadline: ') + job.deadline);
    if (job.deliverable) lines.push((lang === 'ja' ? '成果物の形: ' : 'Deliverable: ') + job.deliverable);
    lines.push(lang === 'ja'
      ? '不明点があれば、作る前に質問してください。金額の承認と検収は人間が行います。'
      : 'Ask before producing if anything is unclear. A human approves the amount and inspects the result.');
    return lines.join('\n');
  }
  function pasteHtml(job) {
    return '<details class="details paste"><summary>' + esc(t('pasteT')) + '</summary>' +
      '<p class="hint">' + esc(t('pasteNote')) + '</p>' +
      '<textarea rows="6" readonly id="pasteText">' + esc(pastePrompt(job)) + '</textarea>' +
      '<div class="actions"><button type="button" class="btn plain" id="copyPromptBtn">' +
      esc(t('copyPrompt')) + '</button></div></details>';
  }
  function submitHtml() {
    return '<h2>' + esc(t('submitL')) + '</h2>' +
      '<label>' + esc(t('submitText')) + '</label><textarea id="fSubmit" rows="5"></textarea>' +
      '<label>' + esc(t('submitLink')) + '</label><input id="fSubmitLink" inputmode="url">' +
      '<p class="note" id="submitErr" role="alert"></p>' +
      '<div class="actions"><button class="btn" id="actSubmit">' + esc(t('submitBtn')) + '</button></div>';
  }

  function renderJob(job) {
    saveJob(job);
    var state = { ais: aisOf(job.to), picked: '' };
    var fromName = job.from.name || t('someone');
    var toName = job.to.name || t('you');
    var fromAis = aisText(job.from), toAis = aisText(job.to);

    var head =
      '<p class="from-line"><b>' + esc(fromName) + '</b> ' + esc(t('from')) +
      ' → <b>' + esc(toName) + '</b></p>' +
      '<h1>' + esc(job.title) + '</h1>' +
      (job.detail ? '<p class="detail">' + esc(job.detail) + '</p>' : '') +
      '<p class="status-line">' + esc(t('status')) + ': <b>' + esc(t('st_' + job.status)) + '</b>' +
      (job.deadline ? '　' + esc(t('deadlineL')) + ': ' + esc(job.deadline) : '') +
      (job.paid && job.budget != null ? '　' + esc(t('budgetL')) + ': ' + esc(money(job.budget, job.currency)) : '') +
      (job.deliverable ? '　' + esc(t('deliverableL')) + ': ' + esc(job.deliverable) : '') +
      (job.picked ? '　' + esc(job.picked) + (job.timezone ? ' (' + esc(job.timezone) + ')' : '') : '') + '</p>' +
      '<p class="scope">' + esc(t('scope')) + '</p>' + attachedHtml(job);

    var body = '';
    if (job.status === 'invited') {
      body =
        (job.candidates && job.candidates.length
          ? '<label>' + esc(t('pickOne')) + (job.timezone ? ' (' + esc(job.timezone) + ')' : '') +
            '</label><div class="chips">' +
            job.candidates.map(function (c) {
              return '<button type="button" class="chip" data-pick="' + esc(c) + '" aria-pressed="false">' + esc(c) + '</button>';
            }).join('') + '</div>'
          : '') +
        '<label>' + esc(t('yourNameL')) + '</label><input id="fName" value="' + esc(job.to.name) + '">' +
        (job.paid
          ? '<div class="grid2"><div><label>' + esc(t('quoteL')) + ' (' + esc(job.currency) + ')</label>' +
            '<input id="fQuote" type="number" min="1" inputmode="numeric"></div>' +
            '<div><label>' + esc(t('quoteNote')) + '</label><input id="fNote"></div></div>' +
            '<p class="note" id="quoteErr" role="alert"></p>'
          : '<label>' + esc(t('quoteNote')) + '</label><input id="fNote">') +
        '<details class="details"><summary>' + esc(t('pickAis')) + '</summary>' +
        aiChips('ais', state.ais) + '</details>' +
        '<div class="actions equal"><button class="btn" id="actAccept">' +
        esc(job.paid ? t('acceptPaid') : t('accept')) + '</button>' +
        '<button class="btn plain" id="actDecline">' + esc(t('decline')) + '</button></div>' +
        '<p class="hint">' + esc(t('ignoreNote')) + '</p>' + pasteHtml(job);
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
        pasteHtml(job) + submitHtml();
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
      '<div id="linkOut"></div>' + historyHtml(job) +
      '<p><a href="./">' + esc(t('backHome')) + '</a></p></article>';

    wireChips(app, state);
    app.querySelectorAll('[data-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.picked = btn.getAttribute('data-pick');
        app.querySelectorAll('[data-pick]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        document.getElementById('actAccept').textContent = t('confirmSchedule');
      });
    });
    var cp = document.getElementById('copyPromptBtn');
    if (cp) cp.addEventListener('click', function () {
      copyText(document.getElementById('pasteText').value, cp);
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
      /* Do not overwrite the sender's stored name with the counterpart's:
         the same browser may hold both sides of different jobs. */
      if (name && !myName()) localStorage.setItem('agentlink.name', name);
      localStorage.setItem('agentlink.ais', JSON.stringify(state.ais));
      try {
        advance(C.accept(job, {
          ais: state.ais, name: name, picked: state.picked,
          quote: job.paid ? document.getElementById('fQuote').value : null,
          note: document.getElementById('fNote').value
        }));
      } catch (e) {
        var err = document.getElementById('quoteErr');
        if (err) err.textContent = t('quoteRequired');
        var q = document.getElementById('fQuote');
        if (q) q.focus();
      }
    });
    on('actDecline', function () { advance(C.decline(job, { ais: state.ais })); });
    on('actDecline2', function () { advance(C.decline(job, {})); });
    on('actApprove', function () { advance(C.approveAmount(job)); });
    on('actSubmit', function () {
      try {
        advance(C.submit(job, {
          text: document.getElementById('fSubmit').value,
          link: document.getElementById('fSubmitLink').value
        }));
      } catch (e) {
        document.getElementById('submitErr').textContent = t('submitRequired');
      }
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
    if (location.hash === '#pricing' || location.hash === '#connect') {
      var el = document.querySelector(location.hash);
      if (el) el.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', render);
  render();
})();
