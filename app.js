/* InvitePair beta — connect AIs on both sides.
   Your side and their side show the identical 12 AI cards and the
   same limit; the actual numbers may differ (active pairs are the
   smaller count, the rest stand by). Invite people you know by link,
   email, or QR; accepting keeps a persistent connection. Beta: no
   charge yet, and only the inviter would pay. */
(function () {
  'use strict';
  var C = window.AgentLinkCore;
  var app = document.getElementById('app');
  var LIMIT = 12; /* same cap on both sides */

  var AI_VALUES = ['Claude', 'ChatGPT', 'Gemini', 'Grok', 'DeepSeek', 'Mistral',
    'Perplexity', 'Copilot', 'Meta AI', 'Muse', 'Ollama / LM Studio', 'Other'];

  /* Original initial marks in recognisable colours (not the AIs'
     own logos): [initials, background, foreground, corner radius]. */
  var AI_MARKS = [
    ['C', '#D97757', '#FFFFFF', '50%'], ['G', '#0E7C66', '#FFFFFF', '50%'],
    ['Ge', '#4285F4', '#FFFFFF', '14px'], ['Gr', '#171716', '#FFFFFF', '14px'],
    ['D', '#4D6BFE', '#FFFFFF', '50%'], ['M', '#E85D04', '#FFFFFF', '6px'],
    ['P', '#20808D', '#FFFFFF', '50%'], ['Co', '#2564CF', '#FFFFFF', '14px'],
    ['Me', '#0082FB', '#FFFFFF', '50%'], ['Mu', '#2B59C3', '#FFFFFF', '14px'],
    ['Ol', '#5C5C57', '#FFFFFF', '6px'], ['+', '#E2E2DC', '#3D3D3A', '50%']];

  /* Actual AI logos, locally embedded as inline SVG (simple-icons
     style paths, nominative use only to identify each AI; no
     partnership or endorsement implied). Muse and Other keep
     initial-mark fallbacks. */
  var AI_LOGOS = [
    '<g stroke="#D97757" stroke-width="2.7" stroke-linecap="round"><path d="M12 2.8v18.4M4 7.4l16 9.2M20 7.4L4 16.6M7.4 4l9.2 16M16.6 4L7.4 20"/></g>',
    '<g fill="none" stroke="#111111" stroke-width="1.65"><ellipse cx="12" cy="12" rx="4.1" ry="8.6"/><ellipse cx="12" cy="12" rx="4.1" ry="8.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="4.1" ry="8.6" transform="rotate(120 12 12)"/></g>',
    '<defs><linearGradient id="gemg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4285F4"/><stop offset=".55" stop-color="#9B72CB"/><stop offset="1" stop-color="#D96570"/></linearGradient></defs><path fill="url(#gemg)" d="M12 1.8c.8 6 4.2 9.4 10.2 10.2-6 .8-9.4 4.2-10.2 10.2C11.2 16.2 7.8 12.8 1.8 12 7.8 11.2 11.2 7.8 12 1.8z"/>',
    '<rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#111111"/><path fill="#FFFFFF" d="M5 18.6 13.7 5.4h5.1L10.1 18.6zM5.2 5.4h4.4l2.7 3.7-2.4 3.4z"/>',
    '<path fill="#4D6BFE" d="M2.6 15.2C4.4 8.6 10 4.8 15.6 6.2c3.2.8 5.4 3.2 5.8 6.6-1.9-1.1-3.8-1-5.2.6-2 2.9-5.9 4-9.2 2.6-1.9-.8-3.4-.9-4.4-.8z"/><circle cx="15.8" cy="10.2" r="1.15" fill="#FFFFFF"/><path fill="none" stroke="#4D6BFE" stroke-width="1.5" stroke-linecap="round" d="M17.5 5.2c.4-1.4 1.4-2.4 2.8-2.9M15.4 4.6c-.2-1.5.3-2.8 1.4-3.8"/>',
    '<g><rect x="4" y="4" width="3.2" height="3.2" fill="#FFD800"/><rect x="10.4" y="4" width="3.2" height="3.2" fill="#FFD800"/><rect x="16.8" y="4" width="3.2" height="3.2" fill="#FFD800"/><rect x="4" y="7.2" width="3.2" height="3.2" fill="#FF8205"/><rect x="7.2" y="7.2" width="3.2" height="3.2" fill="#FF8205"/><rect x="13.6" y="7.2" width="3.2" height="3.2" fill="#FF8205"/><rect x="16.8" y="7.2" width="3.2" height="3.2" fill="#FF8205"/><rect x="7.2" y="10.4" width="9.6" height="3.2" fill="#FA520F"/><rect x="4" y="13.6" width="3.2" height="6.4" fill="#E10500"/><rect x="16.8" y="13.6" width="3.2" height="6.4" fill="#E10500"/></g>',
    '<g fill="none" stroke="#20808D" stroke-width="2" stroke-linejoin="round"><path d="M12 3v18M4.5 6.5 12 11l7.5-4.5v11L12 13l-7.5 4.5zM4.5 6.5h15"/></g>',
    '<g fill="none" stroke-width="3.4" stroke-linecap="round"><path stroke="#F9C846" d="M8 18c-3.5-1-5-4.5-3.5-8C6 6.5 9.5 5 12.5 6.5"/><path stroke="#4CAF7D" d="M12.5 6.5C15.5 5 19 6.5 20 10c.8 3-1 6-4 7"/><path stroke="#3B82F6" d="M16 17c-2.5 2-6.5 2-8 1"/><path stroke="#C86DD7" d="M9 9c2-1.5 5-1 6.5 1.5"/></g>',
    '<defs><linearGradient id="metag" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0082FB"/><stop offset="1" stop-color="#7B61FF"/></linearGradient></defs><path fill="none" stroke="url(#metag)" stroke-width="3.1" d="M7.2 17.2c-2.9 0-5.2-2.3-5.2-5.2s2.3-5.2 5.2-5.2c4 0 5.6 10.4 9.6 10.4 2.9 0 5.2-2.3 5.2-5.2s-2.3-5.2-5.2-5.2c-4 0-5.6 10.4-9.6 10.4z"/>',
    null,
    '<g fill="none" stroke="#111111" stroke-width="1.9" stroke-linecap="round"><path d="M8.2 2.8v5M15.8 2.8v5M6.8 8.2c0-1.8 10.4-1.8 10.4 0v6.6c0 3.2-2.2 6-5.2 6s-5.2-2.8-5.2-6z"/></g><circle cx="9.6" cy="12" r="1" fill="#111111"/><circle cx="14.4" cy="12" r="1" fill="#111111"/><path stroke="#111111" stroke-width="1.6" stroke-linecap="round" d="M10.2 17.2h3.6"/>',
    null];

  var T = {
    ja: {
      tagline: 'あなたのAIと相手のAIを接続する。',
      footLimits: 'ベータ版です。まだ課金されません。各AIのロゴと名称は各権利者の商標で、どのAIかを示すためだけに表示しています。提携や推奨を意味しません。この公開版はサーバーもアカウントもありません。接続と招待はこの端末に保存され、招待リンクを知っている人は中身を読めます。秘密の内容は入れないでください。',
      navPricing: '料金', navFaq: 'よくある質問', navConnect: 'AIを選ぶ', betaBadgeShort: 'ベータ',
      heroH: ['知っている相手と、', 'お互いのAIをつなぐ。'],
      betaBadge: 'ベータ版 · まだ課金されません',
      heroPain: '結果は3つです。自分の好みを毎回AIに説明し直さなくてよい。同じ質問を複数のAIに聞いて答えを比べられる。知っている相手と、お互いのAIを使える。',
      heroConnectNote: '今のベータでできるのは、招待と、コピーして貼るだけの文を作ることです。AI同士が自動で話す機能は、サーバー版で入れます。',
      heroSub: 'やり方は3つだけです。1. 自分が使うAIを選ぶ。2. 知っている相手を招待する。3. 相手が受けて、自分のAIを選ぶ。知らない人とはつながりません。',
      heroCta: '自分のAIを選ぶ', heroCta2: '料金を見る',
      payerLine: 'ベータ中は誰も課金されません。将来の案では、払うのは招待する側だけです。誘われた人は無料です。',
      businessCta: 'Businessベータ関心をメール',
      businessCtaNote: '運営 Wasim Fukase 宛（Museのメールボックス）。関心登録は契約ではなく、ベータ中は課金されません。',
      businessMailSubject: 'InvitePair Businessベータ関心',
      businessMailBody: 'InvitePair Businessベータに関心があります。\n会社名：\n従業員数（席数の目安）：\n接続したい相手の人数の目安：\n',
      planCtaNote: '運営 Wasim Fukase 宛（Museのメールボックス）。関心登録は契約ではなく、ベータ中は課金されません。料金は将来の案です。',
      plusCta: 'Plusベータ関心をメール', plusMailSubject: 'InvitePair Plusベータ関心',
      plusMailBody: 'InvitePair Plusベータに関心があります。\nお名前：\n接続したい相手の人数の目安：\n使っているAI：\n',
      proCta: 'Proベータ関心をメール', proMailSubject: 'InvitePair Proベータ関心',
      proMailBody: 'InvitePair Proベータに関心があります。\nお名前：\n接続したい相手の人数の目安：\n使っているAI：\n使い方の想定：\n',
      revisitMismatchT: 'この招待は確認できません',
      revisitMismatchBody: 'この端末の記録と、招待した人の名前・AIが一致しないため、詳細は表示しません。送った人に新しい招待を送ってもらってください。',
      pausedAccept: '全部止めるボタンで全接続を一時停止中です。再開するまで、この招待を受けることも断ることもできません。トップに戻って一時停止を解除してください。',
      pausedReceipt: '全部止めるボタンで全接続を一時停止中です。再開するまで完了リンクは反映されません。トップに戻って一時停止を解除してから、このリンクをもう一度開いてください。',
      receiptNoMatchT: 'ここでは完了できません',
      completedAlready: 'この招待はすでに受け済みです。完了リンクはこの端末に保存されているので、言語を切り替えても、後から開き直しても同じリンクを返せます。',
      eraseT: 'この端末のデータ', eraseBody: '接続・招待・完了リンク・好みのメモ・記録など、この端末に保存されたInvitePairのデータをすべて消せます。',
      eraseBtn: 'この端末のデータをすべて消す',
      confirmErase: 'この端末のInvitePairデータをすべて消します。接続・招待・完了リンク・好みのメモ・AIの答え比べ・記録が消え、元に戻せません。すでに送ったリンクは相手の端末で開ける可能性があり、相手側の記録は消えません。続けますか？',
      features: [['#contextPack','好みを1回書く'],['#secondOpinion','AIの答えを比べる'],['#governance','全部止める・記録'],['#costTracker','AIの月額を見る']],
      youSide: 'あなた側', themSide: '相手側',
      sideSub: '使っているAIをタップ。選択できて、つなぎ方も下に出ます。複数同時で大丈夫です。まだ接続は始まりません。',
      theirSub: '相手が使っていそうなAIをタップ（推測です）。つなぎ方も下に出ます。分からなければ空のままで大丈夫です。',
      select: '選ぶ', selected: '選択中', stepsToggle: 'つなぎ方',
      howClose: '閉じる', howSelect: '選択する', howDeselect: '選択を外す',
      howCopy: function (n) { return n + 'に貼る文をコピー'; },
      howSelectedNow: '選択中です。まだ接続は始まっていません。',
      howNotSelected: 'まだ選択していません。',
      howStepsButton: ['上のタイルをタップして選択中にする', '今は「貼る文をコピー」して、そのAIに貼る', 'サーバー版では、そのAIのアカウントで許可するだけ'],
      howStepsPaste: ['上のタイルをタップして選択中にする', '「貼る文をコピー」して、そのAIに貼る', '答えをInvitePairに戻して比べる'],
      howStepsInvite: ['上のタイルをタップして選択中にする', '知っている相手に招待を送る（相手は無料）', 'サーバー版では、相手が受けるだけで自動でつながる'],
      howStepsPc: ['詳しい人向けです。一般の方は選ばなくて大丈夫です', '自分のPCで動くAIを使う場合だけ選択する'],
      countOf: function (n) { return n + ' / ' + LIMIT + '体'; },
      balanceNote: function (a, b) {
        var ps = C.pairSummary(a, b);
        var base = '上限は両側とも' + LIMIT + '体まで。数が違っても大丈夫です。';
        if (!a || !b) return base + '両側に1体以上選ぶと組み合います。';
        if (a === b) return base + '今は' + ps.active + '組すべてが組み合います。';
        var standby = ps.standbyMine ? 'あなた側の残り' + ps.standbyMine + '体' : '相手側の残り' + ps.standbyTheirs + '体';
        return base + '実際に組み合うのは少ない方の' + ps.active + '組で、' + standby + 'は待機します。相手が増やせば組み合います。';
      },
      balance: function (a, b) { return 'あなた側 ' + a + '体、相手側 ' + b + '体（上限は両側とも' + LIMIT + '体まで）'; },
      inviteT: '知っている相手を招待する',
      inviteSub: 'リンク・メール・QRコードのどれでも送れます。相手が受けたら、両側のAIを接続した記録が残ります。',
      myName: 'あなたの名前（必須）', toName: '相手の名前',
      inviteEmail: '相手のメール（相手の名前がなければ必須）', inviteMsg: 'ひとこと（任意）',
      inviteTrust: '名前は自己申告で、本人確認はありません。招待リンクを持っている人は誰でも開いて受けられます。知っている相手にだけ送ってください。招待は7日で期限切れになります。メールアドレスはリンクの中に入りません。',
      inviteErrName: 'あなたの名前を入れてください。',
      inviteErrAi: 'あなた側のAIを1体以上選んでください。',
      inviteErrTo: '相手の名前か、相手のメールを入れてください。',
      inviteErrEmail: '相手のメールの形式を確認してください（例：name@example.com）。',
      continueInvite: '招待へ進む', continuePending: '招待を続ける',
      inviterAis: function (n) { return n + 'さんのAI'; },
      yourScope: 'あなたの共有範囲', theirScope: '相手の共有範囲（完了リンクの申告）',
      connectedWith: function (n) { return n + 'さんと接続'; },
      youNamed: function (n) { return 'あなた（' + n + '）'; },
      themNamed: function (n) { return '相手（' + n + '）'; },
      declineReceiptNoName: '断ったことを伝えるリンクには、あなたの名前が必要です。名前を入れてからもう一度押すか、このまま無視してください。',
      expiryLine: function (d) { return 'この招待の期限：' + d + '（7日間）'; },
      revoke: '招待を取り消す', revokedNote: 'この端末の記録では招待を取り消しました。ただしベータにはサーバーがないため、すでに送ったリンクは相手の端末で開けてしまう可能性があります。送らないこと、または相手に使わないよう伝えることが確実です。',
      confirmRevoke: 'この端末の記録だけを取り消します。すでに送ったリンクは、相手の端末では開ける可能性があります。続けますか？',
      confirmDisconnect: 'この端末の記録だけを切断します。相手の端末の記録は消えず、相手へ自動で伝わりません。続けますか？',
      confirmDecline: 'この端末では断ったことになります。招待した人へは自動で伝わりません（伝える場合は完了リンクを返してください）。この端末では後から受けられません。続けますか？',
      disconnect: '接続を切る', disconnectedSt: '切断済み（この端末）',
      scopeLabel: '相手に見せる範囲',
      inviteCreate: '招待リンクとQRを作る', inviteReady: '招待ができました。リンクかQRを送ってください。',
      inviteMail: 'メールで送る', copy: 'リンクをコピー', copied: 'コピーしました',
      copyFail: 'コピーできませんでした。長押しでコピーしてください',
      connectionsT: 'あなたの接続', noConnections: 'まだ接続はありません。上の招待から始められます。',
      pending: '招待中（返事待ち）', acceptedSt: '接続済み', someone: '誰か', pausedPill: '一時停止中', pausedNote: '全接続を一時停止中です。再開すると招待を作れます。招待を受けることと完了リンクの反映も止まっています。',
      inviteFrom: 'さんからの招待', inviteAccept: '受けてつながる', inviteDecline: '断る',
      inviterSide: function (n) { return n + 'さん側（招待した側）'; },
      inviterSideSub: '招待した側が選んだAIです。ここでは変えられません。',
      guessedNote: '相手側で選ばれていたのは推測です。自分のAIに選び直してください。',
      linkHolderWarn: 'このリンクを持っている人は誰でも開けます。名前は自己申告で、本人確認はありません。心当たりがなければ、断るか無視してください。',
      expiredT: 'この招待は期限切れです', expiredBody: '招待は7日で期限切れになります。送った人に、新しい招待を送ってもらってください。',
      declinedDone: 'この端末では断りました。招待した人へは自動で伝わりません。この端末では、この招待はもう受けられません。',
      acceptErrName: 'あなたの名前を入れてください。',
      acceptErrAi: 'あなたのAIを1体以上選んでください。',
      receiptT: 'あと1回だけ、招待した人に送ってください',
      receiptBody: 'サーバー版では自動で完了します。今のベータだけ、招待した人に下の文を送ってください。その人が開くと、両側で完了します。送る文には説明が入っています。',
      declineReceiptT: '断ったことを伝えるリンク（任意）',
      declineReceiptBody: '送らなくても大丈夫です。送る場合は下のリンクを招待した人に返してください。開くと、相手側で招待が終了します。',
      receiptDoneT: '接続が完了しました',
      receiptDoneBody: '相手が受けたことが、この端末の招待に反映されました。',
      receiptNoMatch: 'この端末に招待中の記録がないため、ここでは完了できません。招待を作った端末でこのリンクを開いてください。',
      declineReceiptDone: '相手が断ったことが、この端末の招待に反映されました。招待は終了です。',
      inviteFreeFirst: 'ベータ中は誰も課金されません。将来の案でも、あなた（誘われた人）は無料で、払うのは招待した側だけです。',
      inviteScopeT: '受ける前に見える範囲',
      inviteScope: function (from, mine, theirs) { return from + 'さんから。あなた側 ' + mine + '体、相手側 ' + theirs + '体（上限は両側とも12体まで、数は違って大丈夫です）。見えるのは、名前・選んだAI・ひとことだけです。記憶の中身は見えません。後からいつでも接続を切れます。'; },
      inviteAcceptNote: '受けると、あなたのAIと相手のAIを接続した記録が残ります。あなた側も相手側も、同じ12種から、同じ上限まで選べます。',
      scopeChoiceT: '相手に見せる範囲（既定は「何も見せない」。ベータでは選択の記録まで）',
      scopeChoices: ['何も見せない（既定）', '要約だけ見せる（好み・進め方）', '全部見せる'],
      nextStepsT: 'つながりました。次に起きること',
      nextSteps: ['サーバー版では自動で完了します。今のベータだけ、下の説明入りの文を招待した人に送ってください','相手に見せる範囲は、まだ記録だけです。好みのメモが自動で送られることはありません','同じ質問を複数のAIに聞くときは、文をコピーして貼り、答えを戻して比べます','記録はこの端末に残ります。後から切断できます'],
      ignoreNote: '断るのも、無視するのも自由です。どちらも費用はかかりません。',
      connectedDone: 'つながりました', backHome: 'トップに戻る',
      inviteNextT: '次の相手も招待しますか？',
      inviteNextBody: function (name, ais) { return 'あなたの名前（' + name + '）とAI（' + ais + '）を入力済みにして、招待フォームを開きます。相手の名前だけ入れてください。'; },
      inviteNextBtn: '次の人を招待する',
      badLink: 'このリンクは読めませんでした。送った人に、もう一度リンクを送ってもらってください。',
      yourNameL: 'あなたの名前', aiOther: 'その他',
      pricingT: '料金（将来の料金案・未確定、まだ課金されません）',
      pricingBetaLine: 'ベータ中は、接続する相手の人数は無制限で、好みのメモ・AIの答え比べ・全部止めるボタン・AIの月額一覧の全ツールが無料です。下の料金は将来の案で、ベータ中に課金されることはありません。',
      pricingNote: '料金は「接続する相手の人数」と「いつでも動くかどうか」で決まる案です。AIの数は全プラン共通で、あなた側12体まで、相手側も12体までです。実際に選ぶ数は、両側で違って大丈夫です。将来の案では、払うのは招待する側だけです。誘われた人は無料です（ベータ中は誰も課金されません）。',
      downgradeNote: '解約・ダウングレードしても接続と履歴は消えません。Free（接続する相手1人まで、この端末だけ）に戻るだけです。AIは全プラン共通で、あなた側12体まで、相手側も12体までです。人数の上限を超えた相手は待機になり、消えずに残ります。再加入すると待機が解けます。相手側の接続は相手のものなので、あなたの解約で相手まで消えません。',
      plans: [
        ['Free', '$0', 'まず1人と接続する', ['接続する相手1人まで', 'あなた側12体まで、相手側も12体まで', 'この端末だけに保存（サーバーなし）', '招待リンク・メール・QR']],
        ['Plus', '$10/月', 'いつでも動くサーバーを使う人へ', ['接続する相手10人まで', 'あなた側12体まで、相手側も12体まで', 'いつでも動くサーバー・通知（予定）', '記憶とスキルの保存（予定）']],
        ['Pro', '$30/月', 'AI接続の窓口にする人へ', ['接続する相手は無制限', 'あなた側12体まで、相手側も12体まで', 'いつでも動くサーバー（予定）', '権限と上限・監査履歴（予定）', '優先サポート（予定）']],
        ['Business', '$15/席・月（案）', '会社で使う人へ（予定・ベータでは使えません）', ['会社が従業員の席の分を払う案', '1席で接続できる相手は10人まで（案、外部も人数に含む）', '最低5席から（案、月$75から）', 'いつでも動くサーバー込み（予定）', '外部の相手は無料（席料金なし）', 'あなた側12体まで、相手側も12体まで', '管理者・SSO・監査履歴（予定）', '権限・組織全体の全部止めるボタン（予定）', '共有する好みのメモ（予定）']]],
      countExampleT: '数え方の例（案）',
      countExample: 'あなた側2体、相手側1体、相手1人と接続中ならFreeの範囲です。AIの数では料金は変わりません。数が違っても大丈夫で、実際に組み合うのは1組、残りの1体は待機します。相手が2人になったらPlusの範囲です。将来の案では、払うのは招待する側だけです。誘われた人は無料です。Businessは最低5席（月$75）からの案で、従業員10席なら月$150、1席で接続できる相手は10人まで、外部の相手の席料金はかかりません。',
      currencyNote: '月額は世界共通の案として米ドルで表示しています。実際の請求通貨はまだ未確定です。ベータ中は課金されません。',
      connectT: 'AIへのつなぎ方',
      connectLede: '難しい設定は求めません。今のベータでは、AIに貼る文をコピーして使います。サーバー版では、各AIのアカウントで許可するだけ、または招待を受けるだけでつなげる形を目指します。まだAI同士は自動で話しません。',
      aiCards: [
        ['Claude', 'ボタンでつなぐ予定', '今は、コピーして貼る文を作れます。サーバー版では、Claudeのアカウントで許可するだけでつなげる形を目指します。難しい設定は求めません。'],
        ['ChatGPT', 'ボタンでつなぐ予定', '今は、コピーして貼る文を作れます。サーバー版では、ChatGPTのアカウントで許可するだけでつなげる形を目指します。'],
        ['Gemini', 'ボタンでつなぐ予定', '今は、コピーして貼る文を作れます。サーバー版では、Googleのアカウントで許可するだけでつなげる形を目指します。'],
        ['Grok / GrokBot', 'ボタンでつなぐ予定', '今は、コピーして貼る文を作れます。サーバー版では、アカウントで許可するだけでつなげる形を目指します。'],
        ['DeepSeek', 'コピーして貼る', '今は、コピーして貼る文を作れます。難しい設定は不要です。'],
        ['Mistral', 'コピーして貼る', '今は、コピーして貼る文を作れます。難しい設定は不要です。'],
        ['Perplexity', 'コピーして貼る', '今は、コピーして貼る文を作れます。難しい設定は不要です。'],
        ['Copilot', 'コピーして貼る', '今は、コピーして貼る文を作れます。難しい設定は不要です。'],
        ['Meta AI', 'コピーして貼る', 'コピーした文をMeta AIに貼って、答えを戻してください。自動では送られません。'],
        ['Muse', '招待でつなぐ予定', 'サーバー版では、招待を受けるだけでつなげる形を目指します。今はまだ自動ではつながりません。'],
        ['Ollama / LM Studio', '自分のPCのAI', '詳しい人向けです。一般の方は選ばなくて大丈夫です。'],
        ['その他・自作AI', 'コピーして貼る', 'どのAIでも、コピーして貼る文で使えます。']],
      faqT: 'よくある質問',
      faq: [
        ['誘われた人は本当に無料ですか？後で招待する側になったら？', '将来の案では、この接続については無料です。払うのは招待する側だけです。後であなたが誰かを招待する側になったら、その接続については、将来の案ではあなたが払う側になります（ベータ中は誰も課金されません）。'],
        ['ベータ中に課金されますか？', 'されません。ベータ中は接続する相手の人数は無制限で、好みのメモ・AIの答え比べ・全部止めるボタン・AIの月額一覧の全ツールが無料です。上の料金は将来の案で未確定です。実際のお金は動きません。'],
        ['知らない人とつながりますか？リンクが転送されたら？', 'ランダムな相手とはつながりません。招待は知っている相手にだけ送ってください。ただしリンクを持っている人は誰でも開いて受けられます。本人確認はないため、転送されたリンクでも受けられてしまいます。招待は7日で期限切れになります。送った側はこの端末の記録を取り消せますが、サーバーがないベータでは、すでに送ったリンクが相手の端末で開ける可能性までは止められません。'],
        ['両側のAIの数が違っても大丈夫ですか？', '大丈夫です。上限は両側とも同じですが、実際に選ぶ数は違ってかまいません。実際に組み合うのは少ない方の数だけです。多い方の残りは待機し、相手が増やせば組み合います。'],
        ['相手に何が見えますか？記憶の中身は？', '見えるのは名前、選んだAI、ひとことだけです。記憶の中身は見えません。共有範囲は「見せない」が既定で、接続ごとに選べます。'],
        ['断ったり、無視したりできますか？', 'できます。どちらも無料です。断るとこの端末ではその招待は終了し、後から受けることはできません。招待した人へは自動で伝わらないため、伝える場合は完了リンクを返してください。無視した招待は7日で期限切れになります。'],
        ['接続は後から切れますか？', '切れます。接続一覧の「接続を切る」からいつでも切断できます。ただしベータではこの端末の記録だけが切断され、相手の端末の記録は消えず、相手へ自動で伝わりません。'],
        ['難しい設定は必要ですか？データはどこにありますか？', '不要です。一般の方に難しい設定は求めません。この公開版はサーバーもアカウントもなく、接続と招待はこの端末に保存されます。招待リンクの中身はリンクを持つ人が読めるため、秘密の内容は入れないでください。メールアドレスはリンクに入りません。'],
        ['ログインはありますか？Googleログインは使えますか？', 'ベータにはログインがありません。アカウントもサーバーもなく、接続・招待・好みのメモはこの端末だけに保存されます。Googleログインは、ホスティング（いつでも動くサーバー）の導入と合わせて予定していますが、まだ使えません。今この端末に保存したデータが将来のアカウントへ自動で移行される約束はありません。残したい好みのメモはJSONで書き出して保管してください。'],
        ['この端末のデータを消せますか？', '消せます。接続一覧の下の「この端末のデータをすべて消す」から、確認のうえで接続・招待・完了リンク・好みのメモ・記録をすべて消せます。元に戻せません。好みのメモを残したい場合は、先にJSONを書き出してください。すでに送ったリンクは相手の端末で開ける可能性があり、相手側の記録は消えません。'],
        ['解約・ダウングレードしたらどうなりますか？', '接続と履歴は消えません。Free（接続する相手1人まで、この端末だけ）に戻るだけです。AIは全プラン共通で、あなた側12体まで、相手側も12体までです。人数の上限を超えた相手は待機になり、消えずに残ります。再加入すると待機が解けます。相手側の接続は相手のものなので、あなたの解約で相手まで消えません。'],
        ['今、相手のAIへ直接送信できますか？', 'できません。今できるのは招待と接続の記録、AIへのつなぎ方の案内、貼り付け文の作成です。サーバー版では自動で完了する形を目指します。今のベータでは、相手が受けた後に説明入りの文を1回送ってもらい、招待した側が開くと接続が完了します。'],
        ['AIカードをタップしたら接続済みですか？', 'いいえ。タップは「選択中」の記録です。接続が始まるのは、相手が招待を受けてからです。'],
        ['各AI自体の利用料は誰が払いますか？', '各自が自分のAIの利用料を払います。InvitePairの料金とは別です。相手側のAI利用料をあなたが払うことはありません。'],
        ['Businessプランは今使えますか？', '使えません。Businessは予定で、$15/席・月は料金案です。ベータ中は課金されず、管理者・SSO・監査履歴などの会社向け機能もまだありません。'],
        ['Businessの席はどう数え、誰が払いますか？', '案では、会社が従業員の席の分を払います。1席で接続できる相手は10人までで、外部の相手もその人数に含みますが、外部の相手に席料金はかかりません。最低5席から（月$75から）の案で、いつでも動くサーバー込みを予定しています。従業員同士の接続は、それぞれの席の10人枠に数えます。ベータではBusinessは使えず、課金もされません。'],
        ['Businessのベータに関心がある場合は？', '料金カードの「Businessベータ関心をメール」から、運営のWasim Fukase宛（Museのメールボックス muse-wasim@muse.ai）にメールしてください。関心登録は契約ではなく、ベータ中は課金されません。Business自体はまだ使えません。'],
        ['従業員が退職したら席と接続はどうなりますか？', '予定では管理者が席を止められます。会社の接続と個人の接続をどう分けるかは未確定で、決まるまでは約束できません。ベータでは会社向けの管理機能自体がありません。'],
        ['SSO・監査履歴・権限・組織全体の全部止めるボタンはありますか？', 'すべて予定で、ベータでは使えません。予定では、管理者、SSO、監査履歴、AIごとの権限、組織全体を止める全部止めるボタンを用意します。今のベータの全部止めるボタンは、この端末の画面だけを止めるものです。'],
        ['Businessの共有する好みのメモは、会社に全部見えますか？', '共有する好みのメモは予定です。共有範囲の既定は「何も見せない」で、接続ごとに選ぶ形を予定しています。会社全体に自動で全部が見える形にはしませんが、最終仕様は未確定です。'],
        ['Businessを解約したら、外部の相手との接続は消えますか？', '消えない案です。接続と履歴は残り、人数の上限を超えた相手は待機になります。外部の相手はもともと無料なので、相手側の接続があなたの解約で消えることはありません。']],
      categoryT: 'この分野について',
      categoryBody: 'a16zの「Big Ideas 2027」は、エージェント同士がつながり、本人確認や権限の仕組みが必要になる未来を2027年の主題に挙げています。InvitePairは、知っている相手同士からその入口を作る試みです。a16zによる推薦ではありません。',
      categoryLink: 'a16z Frontier: Big Ideas 2027',
      trustStrip: '運営: Wasim Fukase · 知っている相手だけ · 共有されるのは招待の内容だけです'
    },
    en: {
      tagline: 'Connect your AIs with their AIs.',
      footLimits: 'Beta. No charge yet. AI logos and names are trademarks of their owners, shown only to identify each AI; no partnership or endorsement is implied. This open version has no server and no account. Connections and invites are kept on this device, and anyone who has an invite link can read it — keep secrets out.',
      navPricing: 'Pricing', navFaq: 'FAQ', navConnect: 'Pick your AIs', betaBadgeShort: 'Beta',
      heroH: ['Connect with someone you know,', 'through your AIs.'],
      betaBadge: 'Beta · No charge yet',
      heroPain: 'Three results: stop re-explaining your preferences to every AI; ask several AIs the same question and compare answers; use each other’s AIs with someone you know.',
      heroConnectNote: 'In this beta you can invite someone and make text to copy and paste. AIs talking automatically comes with the server version.',
      heroSub: 'Three steps: 1. Pick the AIs you use. 2. Invite someone you know. 3. They accept and pick their AIs. Never random matching.',
      heroCta: 'Pick your AIs', heroCta2: 'See pricing',
      payerLine: 'Nobody is charged during the beta. In the future proposal, only the inviter pays; the person invited is free.',
      businessCta: 'Email Business beta interest',
      businessCtaNote: 'To the operator, Wasim Fukase (Muse mailbox). Registering interest is not a contract; the beta charges nothing.',
      businessMailSubject: 'InvitePair Business beta interest',
      businessMailBody: 'I am interested in the InvitePair Business beta.\nCompany:\nEmployees (rough seat count):\nPeople we would connect with (rough count):\n',
      planCtaNote: 'To the operator, Wasim Fukase (Muse mailbox). Registering interest is not a contract; the beta charges nothing. Prices are a future proposal.',
      plusCta: 'Email Plus beta interest', plusMailSubject: 'InvitePair Plus beta interest',
      plusMailBody: 'I am interested in the InvitePair Plus beta.\nName:\nPeople I would connect with (rough count):\nAIs I use:\n',
      proCta: 'Email Pro beta interest', proMailSubject: 'InvitePair Pro beta interest',
      proMailBody: 'I am interested in the InvitePair Pro beta.\nName:\nPeople I would connect with (rough count):\nAIs I use:\nHow I would use it:\n',
      revisitMismatchT: 'This invite cannot be verified',
      revisitMismatchBody: 'The inviter name and AIs do not match the record on this device, so no details are shown. Ask the sender for a new invite.',
      pausedAccept: 'All connections are paused. Until you resume, this invite cannot be accepted or declined. Go back to the top page and resume first.',
      pausedReceipt: 'All connections are paused. This completion link is not applied until you resume. Go back to the top page, resume, then open this link again.',
      receiptNoMatchT: 'Cannot complete here',
      completedAlready: 'You already accepted this invite. The completion link is saved on this device, so the same link is here after a language switch or a later revisit.',
      eraseT: 'Data on this device', eraseBody: 'Erase everything InvitePair keeps on this device: connections, invites, completion links, preferences note, and the record.',
      eraseBtn: 'Erase all data on this device',
      confirmErase: 'Erase all InvitePair data on this device? Connections, invites, completion links, preferences note, compared answers, and the record will be deleted and cannot be restored. Links already sent may still open on the other device, and their record is not erased. Continue?',
      features: [['#contextPack','Write preferences once'],['#secondOpinion','Compare AI answers'],['#governance','Pause all · record'],['#costTracker','See AI monthly costs']],
      youSide: 'Your side', themSide: 'Their side',
      sideSub: 'Tap the AIs you use. Tapping selects it and shows how it connects below. Several at once is fine; nothing connects yet.',
      theirSub: 'Tap the AIs they probably use (a guess); how it connects shows below. If you do not know, leave it empty.',
      select: 'Select', selected: 'Selected', stepsToggle: 'How it connects',
      howClose: 'Close', howSelect: 'Select', howDeselect: 'Deselect',
      howCopy: function (n) { return 'Copy text to paste into ' + n; },
      howSelectedNow: 'Selected. Nothing is connected yet.',
      howNotSelected: 'Not selected yet.',
      howStepsButton: ['Tap the tile above to select it', 'For now, copy the paste-ready text into that AI', 'Server version: just approve in that AI’s account'],
      howStepsPaste: ['Tap the tile above to select it', 'Copy the paste-ready text into that AI', 'Bring the answer back to InvitePair to compare'],
      howStepsInvite: ['Tap the tile above to select it', 'Invite someone you know (free for them)', 'Server version: they accept and it connects automatically'],
      howStepsPc: ['For technical users. Most people can skip this', 'Select it only if you run an AI on your own PC'],
      countOf: function (n) { return n + ' / ' + LIMIT + ' AIs'; },
      balanceNote: function (a, b) { var ps=C.pairSummary(a,b); var base='The limit is up to '+LIMIT+' on your side and up to '+LIMIT+' on their side. Different numbers are fine. '; if(!a||!b)return base+'Pick at least one on each side.'; if(a===b)return base+'All '+ps.active+' pair(s) match.'; var st=ps.standbyMine?ps.standbyMine+' on your side':ps.standbyTheirs+' on their side'; return base+'Matching pairs: '+ps.active+'. '+st+' wait until the other side adds more.'; },
      balance: function (a, b) { return 'Your side ' + a + ', their side ' + b + ' (up to ' + LIMIT + ' on your side and up to ' + LIMIT + ' on their side)'; },
      inviteT: 'Invite someone you know',
      inviteSub: 'Send by link, email, or QR code. The message explains who sent it and why. When they accept, both sides are recorded.',
      myName: 'Your name (required)', toName: 'Their name',
      inviteEmail: 'Their email (required if no name)', inviteMsg: 'Short message (optional)',
      inviteTrust: 'Names are self-stated; there is no identity check. Anyone with the link can open and accept it. Send only to people you know. Invites expire in 7 days. The email address is not inside the link.',
      inviteErrName: 'Enter your name.', inviteErrAi: 'Pick at least one AI on your side.',
      inviteErrTo: 'Enter their name or email.', inviteErrEmail: 'Check the email format (e.g. name@example.com).',
      continueInvite: 'Continue to invite', continuePending: 'Continue invite',
      inviterAis: function (n) { return n + '’s AIs'; },
      yourScope: 'What you share', theirScope: 'What they share (as stated)',
      connectedWith: function (n) { return 'Connected with ' + n; },
      youNamed: function (n) { return 'You (' + n + ')'; },
      themNamed: function (n) { return 'Them (' + n + ')'; },
      declineReceiptNoName: 'The decline message needs your name. Enter it and tap again, or simply ignore the invite.',
      expiryLine: function (d) { return 'Invite expires: ' + d + ' (7 days)'; },
      revoke: 'Cancel invite', revokedNote: 'Cancelled on this device. With no server in this beta, a link already sent may still open on their device. Not sending it, or telling them not to use it, is safest.',
      confirmRevoke: 'Cancel only the record on this device? A link already sent may still open on their device. Continue?',
      confirmDisconnect: 'Disconnect only the record on this device? Their record stays and they are not notified automatically. Continue?',
      confirmDecline: 'This declines on this device only. The inviter is not notified automatically (send the completion link back to tell them). You cannot accept later on this device. Continue?',
      disconnect: 'Disconnect', disconnectedSt: 'Disconnected (this device)',
      scopeLabel: 'What they may see',
      inviteCreate: 'Make invite link and QR', inviteReady: 'Invite ready. Send the link or QR.',
      inviteMail: 'Send by email', copy: 'Copy link', copied: 'Copied',
      copyFail: 'Copy failed. Long-press to copy.',
      connectionsT: 'Your connections', noConnections: 'No connections yet. Start with an invite above.',
      pending: 'Invite pending', acceptedSt: 'Connected', someone: 'Someone', pausedPill: 'Paused', pausedNote: 'All connections are paused. Resume to create invites. Accepting invites and applying completion links are also stopped.',
      inviteFrom: ' invited you', inviteAccept: 'Accept and connect', inviteDecline: 'Decline',
      inviterSide: function (n) { return n + '’s side (inviter)'; },
      inviterSideSub: 'AIs chosen by the inviter. You cannot change these here.',
      guessedNote: 'Their side was a guess. Pick your own AIs.',
      linkHolderWarn: 'Anyone with this link can open it. Names are self-stated; there is no identity check. If you do not recognise this, decline or ignore it.',
      expiredT: 'This invite has expired', expiredBody: 'Invites expire after 7 days. Ask the sender for a new invite.',
      declinedDone: 'Declined on this device. The inviter is not notified automatically. This invite cannot be accepted later on this device.',
      acceptErrName: 'Enter your name.', acceptErrAi: 'Pick at least one of your AIs.',
      receiptT: 'One last send to the person who invited you',
      receiptBody: 'The server version completes automatically. In this beta only, send the ready-made message below to the inviter. When they open it, both sides complete.',
      declineReceiptT: 'Message to say you declined (optional)',
      declineReceiptBody: 'You do not have to send this. If you do, send the link below to the inviter; opening it ends the invite on their side.',
      receiptDoneT: 'Connection completed', receiptDoneBody: 'Their acceptance is now reflected in the invite on this device.',
      receiptNoMatch: 'There is no pending invite on this device, so it cannot complete here. Open this link on the device that created the invite.',
      declineReceiptDone: 'Their decline is now reflected in the invite on this device. The invite is over.',
      inviteFreeFirst: 'Nobody is charged during the beta. In the future proposal, you are free and only the person who invited you pays.',
      inviteScopeT: 'What is visible before you accept',
      inviteScope: function (from, mine, theirs) { return 'From ' + from + '. Your side ' + mine + ', their side ' + theirs + ' (up to 12 on each side; different numbers are fine). Visible: name, chosen AIs, and the short message only. Memory is not visible. You can disconnect any time.'; },
      inviteAcceptNote: 'Accepting records a connection between your AIs and theirs. Both sides pick from the same 12, up to the same limit.',
      scopeChoiceT: 'What they may see (default: nothing; beta records the choice only)',
      scopeChoices: ['Share nothing (default)', 'Summary only (preferences)', 'Share everything'],
      nextStepsT: 'Connected. What happens next',
      nextSteps: ['The server version completes automatically. In this beta only, send the ready-made message below to the inviter','What they may see is only recorded for now. Your preferences note is never sent automatically','To ask several AIs the same question, copy the text, paste it, and bring answers back to compare','The record stays on this device. You can disconnect later'],
      ignoreNote: 'Declining or ignoring is free.',
      connectedDone: 'Connected', backHome: 'Back to top',
      inviteNextT: 'Invite the next person?',
      inviteNextBody: function (name, ais) { return 'Your name (' + name + ') and AIs (' + ais + ') are prefilled. Just enter the next person’s name.'; },
      inviteNextBtn: 'Invite next person',
      badLink: 'This link could not be read. Ask the sender to send it again.',
      yourNameL: 'Your name', aiOther: 'Other',
      pricingT: 'Pricing (future proposal — no charge yet)',
      pricingBetaLine: 'During the beta, the number of people you connect with is unlimited and every tool — preferences note, compare AI answers, pause-all button, AI monthly costs — is free. The prices below are a future proposal only; the beta never charges.',
      pricingNote: 'Pricing is proposed by the number of people you connect with and whether it is always-on. The AI limit is the same on every plan: up to 12 AIs on your side and up to 12 on their side. The actual numbers may differ. In the future proposal, only the inviter pays and the person invited is free (nobody is charged during the beta).',
      downgradeNote: 'Cancelling or downgrading does not delete connections or history. You return to Free (1 person, this device only). The AI limit stays up to 12 on your side and up to 12 on their side on every plan. People over the limit stand by instead of being deleted, and return when you rejoin. Their connection is theirs, so your cancellation does not delete theirs.',
      plans: [
        ['Free', '$0', 'Connect with one person first', ['1 person connected', 'Up to 12 AIs on your side and up to 12 on their side', 'Kept on this device only (no server)', 'Invite by link, email, or QR']],
        ['Plus', '$10/mo', 'For an always-on server', ['10 people connected', 'Up to 12 AIs on your side and up to 12 on their side', 'Always-on server & notifications (planned)', 'Saved memory & skills (planned)']],
        ['Pro', '$30/mo', 'Your AI-connection front door', ['Unlimited people connected', 'Up to 12 AIs on your side and up to 12 on their side', 'Always-on server (planned)', 'Permissions, limits & audit history (planned)', 'Priority support (planned)']],
        ['Business', '$15/seat/mo (proposal)', 'For companies (planned; not available in beta)', ['The company pays for employee seats', 'Up to 10 people connected per seat (proposal; external counterparts count toward the 10)', 'Minimum 5 seats (proposal, from $75/mo)', 'Always-on server included (planned)', 'External counterparts are free (no seat charge)', 'Up to 12 AIs on your side and up to 12 on their side', 'Admin, SSO & audit history (planned)', 'Permissions & organisation-wide pause-all button (planned)', 'Shared preferences note (planned)']]],
      countExampleT: 'How counting works (proposed)',
      countExample: 'Your side 2, their side 1, connected to 1 person, is inside Free. The number of AIs does not change the price. Different numbers are fine: 1 pair is active and the remaining 1 stands by. A second person moves you into Plus range. In the future proposal, only the inviter pays and the person invited is free. Business starts at a minimum of 5 seats ($75/mo) in this proposal; 10 employee seats would be $150/mo, each seat connects with up to 10 people, and external counterparts have no seat charge.',
      currencyNote: 'Monthly plans are shown in US dollars as one global proposal. Actual billing currencies are not decided yet. The beta charges nothing.',
      connectT: 'How each AI connects',
      connectLede: 'No technical setup. In this beta you copy ready-made text into an AI. The server version aims for account approval only, or accepting an invite. AIs do not talk automatically yet.',
      aiCards: [
        ['Claude', 'One-button connect planned', 'Today you can make text to copy and paste. The server version aims for: approve in your Claude account, done. No technical setup.'],
        ['ChatGPT', 'One-button connect planned', 'Today you can make text to copy and paste. The server version aims for: approve in your ChatGPT account, done.'],
        ['Gemini', 'One-button connect planned', 'Today you can make text to copy and paste. The server version aims for: approve in your Google account, done.'],
        ['Grok / GrokBot', 'One-button connect planned', 'Today you can make text to copy and paste. The server version aims for account approval only.'],
        ['DeepSeek', 'Copy and paste', 'Today you can make text to copy and paste. No technical setup.'],
        ['Mistral', 'Copy and paste', 'Today you can make text to copy and paste. No technical setup.'],
        ['Perplexity', 'Copy and paste', 'Today you can make text to copy and paste. No technical setup.'],
        ['Copilot', 'Copy and paste', 'Today you can make text to copy and paste. No technical setup.'],
        ['Meta AI', 'Copy and paste', 'Paste the copied text into Meta AI and bring the answer back. Nothing is sent automatically.'],
        ['Muse', 'Connect by invite planned', 'The server version aims for: accept the invite, done. It does not connect automatically yet.'],
        ['Ollama / LM Studio', 'AI on your own PC', 'For technical users. Most people can skip this.'],
        ['Other / custom AI', 'Copy and paste', 'Any AI works with copy-and-paste text.']],
      faqT: 'Frequently asked questions',
      faq: [
        ['Is the person invited really free? What if I invite someone later?', 'In the future proposal, for this connection, yes: only the inviter pays. If you later invite someone else, in the future proposal you are the payer for that connection. During the beta, nobody is charged.'],
        ['Does the beta charge anything?', 'No. During the beta the number of people you connect with is unlimited and every tool — preferences note, second opinion, pause-all button, AI monthly costs — is free. The prices above are an undecided future proposal and no money moves.'],
        ['Will I connect with strangers? What if the link is forwarded?', 'Never random matching: invite only people you know. But anyone who has the link can open it and accept, and there is no identity check, so a forwarded link can be accepted by someone else. Invites expire after 7 days. The sender can revoke the record on their device, but with no server in this beta, a link already sent may still open on the other device.'],
        ['Can the two sides have different numbers of AIs?', 'Yes. The limit is the same on both sides, but the actual numbers may differ. Active pairs are the smaller count; the rest stand by until the other side adds more.'],
        ['What can they see? Can they see my memory?', 'Name, selected AIs, and the note only. Memory contents are not visible. The share scope defaults to sharing nothing and is chosen per connection.'],
        ['Can I decline or ignore an invite?', 'Yes, and neither costs anything. Declining closes the invite on this device for good; the inviter is not notified automatically, so send the completion link back if you want to tell them. An ignored invite expires after 7 days.'],
        ['Can I disconnect later?', 'Yes. Use Disconnect in your connection list at any time. In the beta this disconnects only the record on this device; their record stays and they are not notified automatically.'],
        ['Do I need technical setup? Where is my data?', 'No. We do not ask ordinary users for technical setup. This open version has no server and no account; connections and invites stay on this device. Anyone with an invite link can read it, so keep secrets out. The email address is not inside the link.'],
        ['Is there a login? Can I sign in with Google?', 'There is no login in the beta: no account and no server, so connections, invites, and your preferences note stay only on this device. Google sign-in is planned together with hosting (the always-on server), but it is not available yet. There is no promise that data saved on this device now will migrate automatically to a future account. Export your preferences note as JSON if you want to keep it.'],
        ['Can I erase the data on this device?', 'Yes. Under your connection list, “Erase all data on this device” deletes connections, invites, completion links, the preferences note, and the audit log after a confirmation. It cannot be undone, so export the preferences note as JSON first if you want to keep it. Links already sent may still open on the other device, and their record is not erased.'],
        ['What happens if I cancel or downgrade?', 'Connections and history are not deleted. You return to Free (1 person, this device only). The AI limit is up to 12 on your side and up to 12 on their side on every plan. People over the limit stand by instead of being deleted, and return when you rejoin. Their connection is theirs, so your cancellation does not delete theirs.'],
        ['Can it send directly into their AI today?', 'No. Personal AI chat accounts expose no inbound connection for third parties. Today you get invites, the connection record, each AI’s connection path, and paste-ready text. After they accept, they send a completion link back; the inviter opening it completes the connection.'],
        ['Does tapping an AI card mean it is connected?', 'No. Tapping records it as Selected. A connection starts only when the other person accepts the invite.'],
        ['Who pays for each AI itself?', 'Each person pays for their own AIs. That is separate from InvitePair pricing; you never pay for their side’s AI subscriptions.'],
        ['Can I use the Business plan today?', 'No. Business is planned, and $15/seat/mo is a pricing proposal. The beta charges nothing, and company features such as admin, SSO, and audit history do not exist yet.'],
        ['How are Business seats counted, and who pays?', 'In the proposal, the company pays for employee seats. Each seat connects with up to 10 people; external counterparts count toward that 10 but have no seat charge. There is a minimum of 5 seats (from $75/mo), and a always-on server is included (planned). Connections between employees count toward each employee’s 10. Business is not available in the beta, and nobody is charged.'],
        ['How do I register interest in the Business beta?', 'Use “Email Business beta interest” on the Business pricing card. It emails the operator, Wasim Fukase, at the Muse mailbox muse-wasim@muse.ai. Registering interest is not a contract, the beta charges nothing, and Business itself is not available yet.'],
        ['What happens to a seat and its connections when an employee leaves?', 'Admins stopping a seat is planned. How company connections and personal connections are separated is not decided yet, so we cannot promise it until it is. The beta has no company admin features at all.'],
        ['Are SSO, audit history, permissions, and an organisation-wide pause-all button available?', 'All are planned and unavailable in the beta. The plan is admin, SSO, audit history, per-AI permissions, and a pause-all button for the whole organisation. The beta pause-all button only stops this device’s screen.'],
        ['Does Business shared preferences note mean the company sees everything?', 'Shared context is planned. The default share scope is share nothing, chosen per connection. It is not designed to show everything to the whole company automatically, but the final specification is not decided yet.'],
        ['If we cancel Business, do connections with external counterparts disappear?', 'Not in this proposal. Connections and history stay, and people over the limit stand by. External counterparts are free to begin with, so their side never disappears because you cancelled.']],
      categoryT: 'About this field',
      categoryBody: 'a16z’s “Big Ideas 2027” names agents connecting with each other — and the identity and permission systems that needs — as a 2027 theme. InvitePair is an attempt to build its entry point between people who already know each other. This is not an a16z endorsement.',
      categoryLink: 'a16z Frontier: Big Ideas 2027',
      trustStrip: 'Operated by Wasim Fukase · People you know only · Only the invite is shared'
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
  function receiptUrl(hash, encoded) { return location.origin + location.pathname + '#' + hash + '=' + encoded; }
  function fmtDate(iso) { return C.formatEventTime(iso, lang === 'ja' ? 'ja-JP' : 'en-US'); }
  /* v2 storage: the pre-round-2 key is ignored on purpose, because
     its labels were mapped in reverse (nothing meant full). Any old
     choice falls back to the safe default: share nothing. */
  var SCOPE_KEY = 'agentlink.shareScope.v2';
  function loadScopes() {
    try {
      var scopes = JSON.parse(localStorage.getItem(SCOPE_KEY) || '{}');
      return scopes && typeof scopes === 'object' ? scopes : {};
    } catch (e) { return {}; }
  }
  function scopeOf(connId) {
    var scopes = loadScopes();
    return C.SHARE_SCOPES.indexOf(scopes[connId]) >= 0 ? scopes[connId] : 'none';
  }
  function scopeTextOf(scope) {
    var i = C.SHARE_SCOPES.indexOf(scope);
    return t('scopeChoices')[i < 0 ? 0 : i];
  }
  function scopeText(connId) { return scopeTextOf(scopeOf(connId)); }
  /* Which side is mine, per connection. Older records without
     mySide are inferred from the saved name, defaulting to inviter. */
  function mySideOf(c) {
    if (c.mySide === 'from' || c.mySide === 'to') return c.mySide;
    var me = myName();
    if (me && c.to && c.to.name === me && (!c.from || c.from.name !== me)) return 'to';
    return 'from';
  }
  function connSides(c) {
    var mine = mySideOf(c);
    return { mine: c[mine] || {}, theirs: c[mine === 'from' ? 'to' : 'from'] || {} };
  }
  function confirmAction(text) { return window.confirm(text); }

  function applyChrome() {
    document.documentElement.lang = lang;
    document.title = lang === 'ja' ? 'InvitePair（ベータ）— あなたのAIと相手のAIを接続する'
                                   : 'InvitePair (Beta) — Connect your AIs with their AIs';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.getElementById('langBtn').textContent = lang === 'ja' ? 'EN' : '日本語';
    var nav = document.querySelector('.top nav');
    if (nav) nav.style.display = /^#(i|a|d)=/.test(location.hash) ? 'none' : '';
  }
  var preservedFields = null;
  var preservedInviteSel = null; /* {id, ais} across a language switch */
  var themeBtn=document.getElementById('themeBtn');
  function syncThemeBtn(){var d=document.documentElement.dataset.theme==='dark';if(themeBtn){themeBtn.textContent=d?'☀':'◐';themeBtn.setAttribute('aria-pressed',d?'true':'false');themeBtn.setAttribute('aria-label',d?'ライトモードにする':'ダークモードにする');}var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',d?'#121211':'#FAFAF8');}
  if(themeBtn) themeBtn.addEventListener('click',function(){var next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('invitepair.theme',next);}catch(e){}syncThemeBtn();});
  syncThemeBtn();
  document.getElementById('langBtn').addEventListener('click', function () {
    /* Preserve in-progress state: form fields, and card selections
       on the invite page (home selections already persist). */
    preservedFields = {};
    app.querySelectorAll('input[id], textarea[id], select[id]').forEach(function (el) {
      preservedFields[el.id] = { value: el.value, checked: !!el.checked };
    });
    var mi = location.hash.match(/#i=([A-Za-z0-9\-_]+)/);
    if (mi && currentView === 'invite') {
      var sel = [];
      app.querySelectorAll('[data-side="myAis"] [data-select][aria-pressed="true"]')
        .forEach(function (b) { sel.push(b.getAttribute('data-value')); });
      try { preservedInviteSel = { id: C.decodeInvite(mi[1]).id, ais: sel }; }
      catch (e) { preservedInviteSel = null; }
    }
    lang = lang === 'ja' ? 'en' : 'ja';
    localStorage.setItem('agentlink.lang', lang);
    render();
    if (preservedFields) {
      Object.keys(preservedFields).forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = preservedFields[id].checked;
        else if (el.tagName !== 'SELECT' || preservedFields[id].value !== '') el.value = preservedFields[id].value;
      });
      preservedFields = null;
    }
  });

  function copyText(text, btn) {
    var done = function () { if (btn) btn.textContent = t('copied'); };
    var fail = function () { if (btn) btn.textContent = t('copyFail'); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail);
    else fail();
  }

  /* One side panel: identical 12 compact logo tiles and the same
     limit on both sides; the selected counts may differ. Tapping a
     tile selects it and opens the how-to-connect panel under the
     grid. opts.readonly renders the inviter's side on the accept
     page (tappable to read how it connects, not editable). */
  function aiMarkHtml(i, cls) {
    var m = AI_MARKS[i];
    if (AI_LOGOS[i]) return '<span class="ai-mark ai-logo' + (cls ? ' ' + cls : '') +
      '" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + AI_LOGOS[i] + '</svg></span>';
    return '<span class="ai-mark' + (cls ? ' ' + cls : '') + '" aria-hidden="true" style="background:' +
      m[1] + ';color:' + m[2] + ';border-radius:' + m[3] + '">' + esc(m[0]) + '</span>';
  }
  function sidePanelHtml(side, title, sub, selected, opts) {
    opts = opts || {};
    return '<section class="side-panel" data-side="' + side + '" aria-label="' + esc(title) + '">' +
      '<div class="side-head"><h2>' + esc(title) + '</h2>' +
      '<span class="side-count" data-count="' + side + '">' + esc(T[lang].countOf(selected.length)) + '</span></div>' +
      '<p class="step-sub">' + esc(sub) + '</p>' +
      '<div class="aigrid">' + t('aiCards').map(function (card, i) {
        var value = AI_VALUES[i];
        var on = selected.indexOf(value) >= 0;
        return '<button type="button" class="aicard' + (on ? ' on' : '') + '"' +
          (opts.readonly ? ' data-how-only="' + side + '"' : ' data-select="' + side + '"') +
          ' data-value="' + esc(value) + '" data-index="' + i + '" aria-pressed="' + on + '"' +
          ' aria-label="' + esc(card[0]) + (on ? ' ✓ ' + esc(t('selected')) : '') + '">' +
          '<span class="aicard-check" aria-hidden="true">✓</span>' +
          aiMarkHtml(i) +
          '<span class="aicard-name">' + esc(card[0]) + '</span>' +
          '</button>';
      }).join('') + '</div>' +
      '<div class="ai-how" data-how-panel="' + side + '" hidden></div></section>';
  }
  function howStepsFor(i) {
    if (i <= 3) return t('howStepsButton');
    if (i === 9) return t('howStepsInvite');
    if (i === 10) return t('howStepsPc');
    return t('howStepsPaste');
  }
  function pasteTextFor(name) {
    return lang === 'ja'
      ? 'こんにちは。私はInvitePairで、知っている相手とお互いのAIをつなごうとしています。まず、私の好みや進め方を聞いてください。'
      : 'Hello. I am using InvitePair to connect with someone I know through our AIs. First, please ask me about my preferences and how I like to work.';
  }
  /* Tile clicks: select/deselect + open the how-to panel under that
     side's grid. afterChange(side, value, on) refreshes counts etc. */
  function wireAiTiles(state, afterChange) {
    function showHow(panel, side, i, editable) {
      var card = t('aiCards')[i];
      var value = AI_VALUES[i];
      var on = state[side].indexOf(value) >= 0;
      panel.hidden = false;
      panel.innerHTML =
        '<div class="ai-how-head">' + aiMarkHtml(i, 'ai-mark-sm') +
        '<div class="ai-how-title"><b>' + esc(card[0]) + '</b>' +
        '<span class="ai-how-path">' + esc(card[1]) + '</span></div>' +
        '<button type="button" class="ai-how-close" data-how-close aria-label="' + esc(t('howClose')) + '">×</button></div>' +
        '<p class="ai-how-state">' + (on ? '✓ ' : '') + esc(on ? t('howSelectedNow') : t('howNotSelected')) + '</p>' +
        '<ol class="ai-how-steps">' + howStepsFor(i).map(function (x) {
          return '<li>' + esc(x) + '</li>';
        }).join('') + '</ol>' +
        '<p class="ai-how-note">' + esc(card[2]) + '</p>' +
        '<div class="actions ai-how-actions">' +
        '<button type="button" class="btn" data-how-copy>' + esc(T[lang].howCopy(card[0])) + '</button>' +
        (editable ? '<button type="button" class="btn plain" data-how-toggle>' +
          esc(on ? t('howDeselect') : t('howSelect')) + '</button>' : '') +
        '</div>';
      panel.querySelector('[data-how-close]').addEventListener('click', function () {
        panel.hidden = true; panel.innerHTML = '';
      });
      panel.querySelector('[data-how-copy]').addEventListener('click', function () {
        copyText(pasteTextFor(card[0]), this);
      });
      var toggle = panel.querySelector('[data-how-toggle]');
      if (toggle) toggle.addEventListener('click', function () {
        var tile = app.querySelector('[data-select="' + side + '"][data-value="' + value + '"]');
        if (tile) tile.click();
      });
    }
    app.querySelectorAll('[data-select], [data-how-only]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var editable = btn.hasAttribute('data-select');
        var side = btn.getAttribute(editable ? 'data-select' : 'data-how-only');
        var value = btn.getAttribute('data-value');
        var i = Number(btn.getAttribute('data-index'));
        if (editable) {
          var at = state[side].indexOf(value);
          if (at >= 0) state[side].splice(at, 1);
          else if (state[side].length < LIMIT) state[side].push(value);
          var on = state[side].indexOf(value) >= 0;
          btn.setAttribute('aria-pressed', String(on));
          btn.classList.toggle('on', on);
          btn.setAttribute('aria-label',
            t('aiCards')[i][0] + (on ? ' ✓ ' + t('selected') : ''));
          afterChange(side, value, on);
        }
        var section = btn.closest('.side-panel');
        var panel = section && section.querySelector('[data-how-panel]');
        if (panel) showHow(panel, side, i, editable);
      });
    });
  }
  function balanceHtml(state) {
    var a = state.myAis.length, b = state.theirAis.length;
    function bar(n) {
      return '<span class="bal-track"><span class="bal-fill" style="width:' +
        Math.round(n / LIMIT * 100) + '%"></span></span>';
    }
    return '<div class="balance" role="status">' +
      '<span class="bal-side"><b>' + esc(t('youSide')) + '</b> ' + esc(T[lang].countOf(a)) + bar(a) + '</span>' +
      '<span class="bal-side"><b>' + esc(t('themSide')) + '</b> ' + esc(T[lang].countOf(b)) + bar(b) + '</span>' +
      '<span class="bal-note">' + esc(T[lang].balanceNote(a, b)) + '</span></div>';
  }

  function pricingHtml() {
    return '<section class="band" id="pricing"><h2>' + esc(t('pricingT')) + '</h2>' +
      '<p class="pricing-beta"><b>' + esc(t('pricingBetaLine')) + '</b></p>' +
      '<p class="lede">' + esc(t('pricingNote')) + '</p><div class="plans">' +
      t('plans').map(function (p, i) {
        return '<div class="plan' + (i === 1 ? ' plan-main' : '') + '">' +
          '<div class="plan-name">' + esc(p[0]) + '</div>' +
          '<div class="plan-price">' + esc(p[1]) + '</div>' +
          '<div class="plan-who">' + esc(p[2]) + '</div><ul>' +
          p[3].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
          '</ul>' + (i >= 1
            ? '<p class="plan-cta"><a class="btn plain" href="mailto:muse-wasim@muse.ai?subject=' +
              encodeURIComponent(t(['plusMailSubject', 'proMailSubject', 'businessMailSubject'][i - 1])) + '&body=' +
              encodeURIComponent(t(['plusMailBody', 'proMailBody', 'businessMailBody'][i - 1])) + '">' +
              esc(t(['plusCta', 'proCta', 'businessCta'][i - 1])) + '</a></p>' +
              '<p class="plan-cta-note">' + esc(i === 3 ? t('businessCtaNote') : t('planCtaNote')) + '</p>'
            : '') + '</div>';
      }).join('') + '</div>' +
      '<p class="fee-example"><b>' + esc(t('countExampleT')) + '</b> ' + esc(t('countExample')) + '</p>' +
      '<p class="currency-note">' + esc(t('currencyNote')) + '</p>' +
      '<p class="downgrade-note">' + esc(t('downgradeNote')) + '</p></section>';
  }
  function faqHtml() {
    return '<section class="band" id="faq"><h2>' + esc(t('faqT')) + '</h2><div class="faq-list">' +
      t('faq').map(function (qa) {
        return '<details class="faq-item"><summary>' + esc(qa[0]) + '</summary><p>' + esc(qa[1]) + '</p></details>';
      }).join('') + '</div></section>';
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
    var invites = loadList('agentlink.invites').filter(function (i) {
      return i.status === 'pending' && !C.isInviteExpired(i);
    });
    var rows = conns.map(function (c) {
      var off = c.status === 'disconnected';
      var sides = connSides(c);
      return '<div class="conn-row' + (off ? ' conn-off' : '') + '"><div><b>' +
        esc(T[lang].connectedWith(sides.theirs.name || t('someone'))) + '</b> ' +
        (off ? '<span class="pill-pending">' + esc(t('disconnectedSt')) + '</span>'
             : '<span class="pill-done">✓ ' + esc(t('acceptedSt')) + '</span>') +
        (!off && window.AgentLinkHub && window.AgentLinkHub.isPaused() ? ' <span class="pill-pending">' + esc(t('pausedPill')) + '</span>' : '') +
        '<div class="conn-ais">' + esc(T[lang].youNamed(sides.mine.name || t('someone'))) + ' ' + (sides.mine.ais || []).length + ': ' + esc(aisText(sides.mine)) +
        '<br>' + esc(T[lang].themNamed(sides.theirs.name || t('someone'))) + ' ' + (sides.theirs.ais || []).length + ': ' + esc(aisText(sides.theirs)) +
        '<br>' + esc(t('yourScope')) + ': ' + esc(scopeText(c.id)) +
        (c.counterpartScope ? '<br>' + esc(t('theirScope')) + ': ' + esc(scopeTextOf(c.counterpartScope)) : '') +
        '</div></div>' +
        (off ? '' : '<button type="button" class="btn plain" data-disconnect="' + esc(c.id) + '">' + esc(t('disconnect')) + '</button>') +
        '</div>';
    }).join('');
    var pending = invites.map(function (i) {
      return '<div class="conn-row pending"><div><b>' + esc(i.to.name || i.email || t('someone')) + '</b> ' +
        '<span class="pill-pending">' + esc(t('pending')) + '</span>' +
        '<div class="conn-ais">' + esc(T[lang].youNamed(i.from.name || t('someone'))) + ' ' + (i.from.ais || []).length + ': ' + esc(aisText(i.from)) +
        '<br>' + esc(T[lang].themNamed(i.to.name || i.email || t('someone'))) + ' ' + (i.to.ais || []).length + ': ' + esc(aisText(i.to)) +
        (i.expiresAt ? '<br>' + esc(T[lang].expiryLine(fmtDate(i.expiresAt))) : '') + '</div></div>' +
        '<div class="conn-actions"><button type="button" class="btn plain" data-copy-invite="' + esc(i.id) + '">' + esc(t('copy')) + '</button>' +
        '<button type="button" class="btn plain" data-revoke-invite="' + esc(i.id) + '">' + esc(t('revoke')) + '</button></div></div>';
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

  /* Logo "Pair Ring": two equal arcs in the same mint colour (same
     radius, stroke, and colour on a 240 grid) form one symmetric
     ring; the center dot is the connection. See logo.svg. */
  function emblemHtml() {
    return '<svg viewBox="0 0 240 240" role="presentation" focusable="false">' +
      '<path d="M101 50 A72 72 0 0 0 101 190" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round"/>' +
      '<path d="M139 50 A72 72 0 0 1 139 190" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round"/>' +
      '<circle cx="120" cy="120" r="11" fill="currentColor"/></svg>';
  }

  /* Post-accept: invite the next person with name + AIs prefilled.
     Clicking saves them as my side and clears the guessed other
     side, so the home invite form opens ready for a new name. */
  function inviteNextHtml(name, ais) {
    var list = normalize(ais || []);
    return '<div class="invite-next"><h3>' + esc(t('inviteNextT')) + '</h3>' +
      '<p class="step-sub">' + esc(T[lang].inviteNextBody(name || t('someone'),
        list.map(aiLabel).join(' · '))) + '</p>' +
      '<div class="actions"><button type="button" class="btn btn-main" data-invite-next' +
      ' data-next-name="' + esc(name || '') + '" data-next-ais="' + esc(list.join(',')) + '">' +
      esc(t('inviteNextBtn')) + '</button></div></div>';
  }
  function wireInviteNext() {
    app.querySelectorAll('[data-invite-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-next-name') || '';
        var ais = normalize((btn.getAttribute('data-next-ais') || '').split(','));
        if (name) localStorage.setItem('agentlink.name', name);
        if (ais.length) {
          localStorage.setItem('agentlink.myAis', JSON.stringify(ais));
          localStorage.setItem('agentlink.ais', JSON.stringify(ais));
        }
        localStorage.removeItem('agentlink.theirAis');
        if (location.hash === '#invite') { currentView = ''; render(); }
        else location.hash = '#invite';
      });
    });
  }

  function inviteMailSubject(invite){return lang==='ja'?(invite.from.name+'さんからInvitePairの招待：お互いのAIをつなぎませんか'):(invite.from.name+' invited you to InvitePair: connect your AIs');}
  function inviteMailBody(invite,url){var ais=aisText(invite.from);var msg=invite.message?('\n\n'+invite.message):'';
    return lang==='ja'?((invite.to.name||'')+'さん\n\n'+invite.from.name+'さんが、InvitePairでお互いのAIをつなぐ招待を送りました。'+msg+'\n\nなぜ届いたか：'+invite.from.name+'さんがあなたを知っている相手として招待したためです。知らない人とはつながりません。\n'+invite.from.name+'さんのAI：'+ais+'\n\nできること：自分の好みを毎回AIに説明し直さなくてよい。同じ質問を複数のAIに聞いて答えを比べられる。\n費用：誘われたあなたは無料です。ベータ中は誰も課金されません。\n\n▶ 招待を受ける（ボタンの代わりにこのリンクを開いてください）\n'+url+'\n\n心当たりがなければ、開かずに無視してください。招待は7日で期限切れになります。')
    :('Hi '+(invite.to.name||'')+',\n\n'+invite.from.name+' invited you to connect your AIs on InvitePair.'+msg+'\n\nWhy you got this: '+invite.from.name+' invited you as someone they know. Never random matching.\nTheir AIs: '+ais+'\n\nWhat it does: stop re-explaining your preferences to every AI, and compare several AIs answers to the same question.\nCost: free for you. Nobody is charged in the beta.\n\n▶ Accept the invite (open this link)\n'+url+'\n\nIf you do not recognise this, ignore it. The invite expires in 7 days.');}
  function completionMessage(url){return lang==='ja'?('InvitePairの招待を受けました。\n下のリンクを開くと、両側で完了します。\n'+url):('I accepted your InvitePair invite.\nOpen this link and both sides complete.\n'+url);}
  function renderHome() {
    var state = { myAis: savedAis('agentlink.myAis', 'agentlink.ais'),
                  theirAis: savedAis('agentlink.theirAis') };
    app.innerHTML =
      '<section class="hero connect-hero"><div class="hero-copy">' +
      '<p class="eyebrow">InvitePair</p>' +
      '<h1>' + t('heroH').map(function (line) { return '<span class="hero-line">' + esc(line) + '</span>'; }).join(' ') + '</h1>' +
      '<p class="hero-pain"><b>' + esc(t('heroPain')) + '</b></p>' +
      '<p class="hero-connect-note">' + esc(t('heroConnectNote')) + '</p>' +
      '<div class="actions hero-actions"><a class="btn btn-main" href="#connect">' + esc(t('heroCta')) + '</a>' +
      '<a class="btn hero-ghost" href="#pricing">' + esc(t('heroCta2')) + '</a></div>' +
      '<p class="beta-line">' + esc(t('betaBadge')) + '</p>' +
      '<p class="payer-line"><b>' + esc(t('payerLine')) + '</b></p>' +
      '<p class="hero-sub">' + esc(t('heroSub')) + '</p>' +
      '<div class="flow3"><div><b>1. '+(lang==='ja'?'自分のAIを選ぶ':'Pick your AIs')+'</b><span>'+(lang==='ja'?'使っているAIをタップするだけ。':'Just tap the AIs you use.')+'</span></div><div><b>2. '+(lang==='ja'?'知っている相手を招待':'Invite someone you know')+'</b><span>'+(lang==='ja'?'説明入りの文を送ります。相手は無料です。':'Send a message that explains why. They are free.')+'</span></div><div><b>3. '+(lang==='ja'?'相手が受けて完了':'They accept, done')+'</b><span>'+(lang==='ja'?'サーバー版では自動完了。今は説明入りの文を1回送ります。':'Automatic in the server version. Beta: one ready-made message.')+'</span></div></div>' +
      '</div><div class="hero-emblem" aria-hidden="true">' + emblemHtml() + '</div></section>' +
      '<div id="balanceTop">' + balanceHtml(state) + '</div>' +
      '<div class="sides" id="connect">' +
      sidePanelHtml('myAis', t('youSide'), t('sideSub'), state.myAis) +
      sidePanelHtml('theirAis', t('themSide'), t('theirSub'), state.theirAis) +
      '</div>' +
      '<div id="balanceBottom">' + balanceHtml(state) + '</div>' +
      (function () {
        var hasPending = loadList('agentlink.invites').some(function (i) {
          return i.status === 'pending' && !C.isInviteExpired(i);
        });
        return '<div class="actions continue-actions"><a class="btn btn-main" href="' +
          (hasPending ? '#connections' : '#invite') + '">' +
          esc(hasPending ? t('continuePending') : t('continueInvite')) + '</a></div>';
      })() +
      '<section class="invite-box" id="invite"><h3>' + esc(t('inviteT')) + '</h3>' +
      '<p class="step-sub">' + esc(t('inviteSub')) + '</p>' +
      '<div class="grid2"><div><label for="invFrom">' + esc(t('myName')) + '</label>' +
      '<input id="invFrom" autocomplete="name" value="' + esc(myName()) + '"></div>' +
      '<div><label for="invTo">' + esc(t('toName')) + '</label><input id="invTo"></div></div>' +
      '<div class="grid2"><div><label for="invEmail">' + esc(t('inviteEmail')) + '</label>' +
      '<input id="invEmail" type="email" autocomplete="off" inputmode="email" spellcheck="false"></div>' +
      '<div><label for="invMsg">' + esc(t('inviteMsg')) + '</label><input id="invMsg"></div></div>' +
      '<p class="trust-note">' + esc(t('inviteTrust')) + '</p>' +
      '<div class="actions"><button type="button" class="btn btn-main" id="inviteCreateBtn">' +
      esc(t('inviteCreate')) + '</button></div><p class="note" id="inviteErr" role="alert"></p>' +
      '<p class="note" id="pausedNote" role="status"></p>' +
      '<div id="inviteOut"></div></section>' +
      '<nav class="feature-nav" aria-label="features">' + t('features').map(function(f){return '<a href="'+f[0]+'">'+esc(f[1])+'</a>';}).join('') + '</nav>' +
      '<section class="step" id="connections"><h2>' + esc(t('connectionsT')) + '</h2>' +
      '<div id="connList">' + connectionsHtml() + '</div>' +
      '<div class="erase-box"><h3>' + esc(t('eraseT')) + '</h3>' +
      '<p class="step-sub">' + esc(t('eraseBody')) + '</p>' +
      '<div class="actions"><button type="button" class="btn plain" id="eraseDataBtn">' +
      esc(t('eraseBtn')) + '</button></div></div></section>' +
      pricingHtml() + faqHtml() +
      '<div id="hubToolsWrap"></div>' +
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
        connections: loadList('agentlink.connections').filter(function (c) { return c.status !== 'disconnected'; })
          .map(function (c) { c.mySide = mySideOf(c); return c; }),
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
    wireAiTiles(state, function (side, value, on) {
      refresh();
      if (window.AgentLinkHub) window.AgentLinkHub.audit(on ? 'select' : 'deselect', side + ': ' + value);
      refreshHub();
    });
    document.getElementById('inviteCreateBtn').addEventListener('click', function () {
      if (window.AgentLinkHub && window.AgentLinkHub.isPaused()) { syncPaused(); return; }
      var from = document.getElementById('invFrom').value.trim();
      var toName = document.getElementById('invTo').value.trim();
      var toEmail = document.getElementById('invEmail').value.trim();
      var err = document.getElementById('inviteErr');
      err.textContent = !from ? t('inviteErrName')
        : !state.myAis.length ? t('inviteErrAi')
        : (toEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) ? t('inviteErrEmail')
        : (!toName && !toEmail) ? t('inviteErrTo') : '';
      if (err.textContent) { err.scrollIntoView({ block: 'nearest' }); return; }
      localStorage.setItem('agentlink.name', from);
      var invite = C.createInvite({ fromName: from, fromAis: state.myAis,
        toName: toName, toAis: state.theirAis, email: toEmail,
        message: document.getElementById('invMsg').value.trim() });
      var invites = loadList('agentlink.invites'); invites.unshift(invite);
      saveList('agentlink.invites', invites);
      var url = inviteUrl(invite);
      var mail = '<a class="btn plain" href="mailto:' + esc(invite.email || '') + '?subject=' +
          encodeURIComponent(inviteMailSubject(invite)) + '&body=' + encodeURIComponent(inviteMailBody(invite,url)) + '">' +
          esc(t('inviteMail')) + '</a>';
      document.getElementById('inviteOut').innerHTML =
        '<div class="invite-share"><canvas id="inviteQr" width="232" height="232" role="img" aria-label="QR"></canvas>' +
        '<div><p><b>✓ ' + esc(t('inviteReady')) + '</b></p>' +
        '<p class="conn-ais">' + esc(T[lang].balance(state.myAis.length, state.theirAis.length)) + '</p>' +
        '<p class="conn-ais">' + esc(T[lang].expiryLine(fmtDate(invite.expiresAt))) + '</p>' +
        '<p class="trust-note">' + esc(t('inviteTrust')) + '</p>' +
        '<div class="email-preview"><b>'+esc(inviteMailSubject(invite))+'</b>\n\n'+esc(inviteMailBody(invite,url))+'</div>' +
        '<label for="inviteUrl">' + esc(t('copy')) + '</label>' +
        '<textarea id="inviteUrl" rows="3" readonly>' + esc(url) + '</textarea>' +
        '<div class="actions"><button type="button" class="btn" id="copyInviteBtn">' + esc(t('copy')) +
        '</button><button type="button" class="btn plain" id="copyInviteMsgBtn">' + (lang==='ja'?'説明入りの文をコピー':'Copy explained message') + '</button>' + mail + '<button type="button" class="btn plain" id="demoServerBtn">' + (lang==='ja'?'サーバー版の動きをデモで見る':'See server version (demo)') + '</button><p class="note" id="demoServerOut" role="status"></p>' +
        '<button type="button" class="btn plain" id="revokeInviteBtn">' + esc(t('revoke')) + '</button></div></div></div>';
      var qrOk = window.AgentLinkQR && window.AgentLinkQR.draw(document.getElementById('inviteQr'), url, 4);
      if (!qrOk) document.getElementById('inviteQr').remove();
      document.getElementById('copyInviteBtn').addEventListener('click', function () {
        copyText(url, this);
      });
      document.getElementById('copyInviteMsgBtn').addEventListener('click', function () {
        copyText(inviteMailBody(invite, url), this);
      });
      document.getElementById('demoServerBtn').addEventListener('click', function () {
        var out = document.getElementById('demoServerOut');
        out.textContent = lang === 'ja'
          ? 'デモです。相手には届いていません。サーバー版では：招待が届き、相手が受けると両側で自動完了し、通知が来ます。実際の招待は返事待ちのままです。'
          : 'Demo only. Nothing was sent. Server version: invite arrives, they accept, both sides complete automatically with a notification. Your real invite is still waiting.';
      });
      document.getElementById('revokeInviteBtn').addEventListener('click', function () {
        if (!revokeInviteById(invite.id)) return;
        document.getElementById('inviteOut').innerHTML =
          '<p class="scope">' + esc(t('revokedNote')) + '</p>';
      });
      if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_created',
        (invite.to.name || invite.email || t('someone')));
      document.getElementById('connList').innerHTML = connectionsHtml();
      wireCopyInvite(); refreshHub();
    });
    function revokeInviteById(id) {
      if (!confirmAction(t('confirmRevoke'))) return false;
      var list = loadList('agentlink.invites').map(function (i) {
        return i.id === id && i.status === 'pending' ? C.revokeInvite(i) : i;
      });
      saveList('agentlink.invites', list);
      if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_revoked', '');
      document.getElementById('connList').innerHTML = connectionsHtml();
      wireCopyInvite(); refreshHub();
      return true;
    }
    function wireCopyInvite() {
      app.querySelectorAll('[data-copy-invite]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var inv = loadList('agentlink.invites').filter(function (i) {
            return i.id === btn.getAttribute('data-copy-invite');
          })[0];
          if (inv) copyText(inviteUrl(inv), btn);
        });
      });
      app.querySelectorAll('[data-revoke-invite]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          revokeInviteById(btn.getAttribute('data-revoke-invite'));
        });
      });
      app.querySelectorAll('[data-disconnect]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!confirmAction(t('confirmDisconnect'))) return;
          var id = btn.getAttribute('data-disconnect');
          saveList('agentlink.connections', loadList('agentlink.connections').map(function (c) {
            return c.id === id ? C.disconnectConnection(c) : c;
          }));
          if (window.AgentLinkHub) window.AgentLinkHub.audit('connection_disconnected', '');
          document.getElementById('connList').innerHTML = connectionsHtml();
          wireCopyInvite(); refreshHub();
        });
      });
    }
    wireCopyInvite();
    document.getElementById('eraseDataBtn').addEventListener('click', function () {
      if (!confirmAction(t('confirmErase'))) return;
      /* Everything InvitePair kept on this device goes, including the
         pause flag and completion links. Sent links and the other
         device are untouched, as the confirmation says. */
      Object.keys(localStorage).filter(function (k) {
        return k.indexOf('agentlink.') === 0;
      }).forEach(function (k) { localStorage.removeItem(k); });
      applyChrome(); renderHome();
      window.scrollTo(0, 0);
    });
  }

  function declinedIds() {
    return loadList('agentlink.declinedInvites').map(function (e) {
      return typeof e === 'string' ? e : (e && e.id);
    }).filter(Boolean);
  }
  function declinedRecord(inviteId) {
    var found = null;
    loadList('agentlink.declinedInvites').forEach(function (e) {
      if (e && typeof e === 'object' && e.id === inviteId) found = e;
    });
    return found;
  }
  function saveDeclined(invite) {
    var list = loadList('agentlink.declinedInvites').filter(function (e) {
      return (typeof e === 'string' ? e : e && e.id) !== invite.id;
    });
    list.unshift({ id: invite.id, fromName: invite.from.name,
      fromAis: (invite.from.ais || []).slice() });
    saveList('agentlink.declinedInvites', list);
  }
  function mismatchHtml() {
    return '<article class="letter"><h1>' + esc(t('revisitMismatchT')) + '</h1>' +
      '<p class="scope">' + esc(t('revisitMismatchBody')) + '</p>' +
      '<p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
  }
  /* Receipts persist per invite on this device, so a language
     switch or a later revisit re-renders the same completion link
     instead of a fresh accept form. */
  function storedReceipt(inviteId) {
    try {
      var all = JSON.parse(localStorage.getItem('agentlink.receipts') || '{}');
      var r = all && typeof all === 'object' ? all[inviteId] : null;
      return r && (r.kind === 'a' || r.kind === 'd') && r.encoded ? r : null;
    } catch (e) { return null; }
  }
  function saveReceipt(inviteId, kind, encoded) {
    try {
      var all = JSON.parse(localStorage.getItem('agentlink.receipts') || '{}');
      if (!all || typeof all !== 'object') all = {};
      all[inviteId] = { kind: kind, encoded: encoded };
      localStorage.setItem('agentlink.receipts', JSON.stringify(all));
    } catch (e) { /* best-effort in beta */ }
  }
  function isPausedNow() {
    return !!(window.AgentLinkHub && window.AgentLinkHub.isPaused());
  }
  function receiptShareHtml(title, body, url, qrId) {
    return '<div class="invite-share"><canvas id="' + qrId + '" width="232" height="232" role="img" aria-label="QR"></canvas>' +
      '<div><h3>' + esc(title) + '</h3><p>' + esc(body) + '</p>' +
      '<label for="' + qrId + 'Url">' + esc(t('copy')) + '</label>' +
      '<textarea id="' + qrId + 'Url" rows="4" readonly>' + esc(completionMessage(url)) + '</textarea>' +
      '<div class="actions"><button type="button" class="btn" id="' + qrId + 'Copy">' + esc(t('copy')) + '</button></div></div></div>';
  }
  function wireReceiptShare(qrId, url) {
    var ok = window.AgentLinkQR && window.AgentLinkQR.draw(document.getElementById(qrId), url, 4);
    if (!ok) { var c = document.getElementById(qrId); if (c) c.remove(); }
    var btn = document.getElementById(qrId + 'Copy');
    if (btn) btn.addEventListener('click', function () { copyText(completionMessage(url), btn); });
  }

  function renderInvite(invite) {
    var fromName = invite.from.name || t('someone');
    /* Already accepted on this device: show the completed state and
       the same persisted completion link, even after the invite window
       has passed or the language changed. Never a fresh accept form. */
    var existingConn = loadList('agentlink.connections').filter(function (c) {
      return c.inviteId === invite.id;
    })[0];
    var saved = storedReceipt(invite.id);
    if (existingConn && !C.samePersonFingerprint(invite.from, existingConn.from)) {
      /* Same invite id but a different inviter name or AI set: this
         is not the invite that was completed here. Show no details. */
      app.innerHTML = mismatchHtml();
      return;
    }
    if (existingConn && existingConn.status !== 'disconnected') {
      var sides = connSides(existingConn);
      var enc = null;
      if (saved && saved.kind === 'a') {
        try {
          var sr = C.decodeAcceptReceipt(saved.encoded);
          if (sr.inviteId === invite.id && sr.connectionId === existingConn.id &&
              C.samePersonFingerprint(sr.from, invite.from) &&
              C.samePersonFingerprint(sr.to, existingConn.to)) enc = saved.encoded;
        } catch (e) { enc = null; }
      }
      if (!enc) enc = C.encodeAcceptReceipt(existingConn,
            mySideOf(existingConn) === 'to' ? scopeOf(existingConn.id)
                                           : (existingConn.counterpartScope || 'none'));
      var rurl = receiptUrl('a', enc);
      app.innerHTML = '<article class="letter letter-wide">' +
        '<h1>✓ ' + esc(t('connectedDone')) + '</h1>' +
        '<p class="scope">' + esc(t('completedAlready')) + '</p>' +
        '<p>' + esc(T[lang].youNamed(sides.mine.name || t('someone'))) + ': ' + esc(aisText(sides.mine)) + '<br>' +
        esc(T[lang].themNamed(sides.theirs.name || t('someone'))) + ': ' + esc(aisText(sides.theirs)) + '<br>' +
        esc(t('yourScope')) + ': ' + esc(scopeText(existingConn.id)) + '</p>' +
        '<h3>' + esc(t('nextStepsT')) + '</h3><ul>' +
        t('nextSteps').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        receiptShareHtml(t('receiptT'), t('receiptBody'), rurl, 'receiptQr') +
        inviteNextHtml(sides.mine.name, sides.mine.ais) +
        '<p><a class="btn" href="./#connections">' + esc(t('connectionsT')) + '</a> ' +
        '<a href="./">' + esc(t('backHome')) + '</a></p></article>';
      wireReceiptShare('receiptQr', rurl);
      wireInviteNext();
      return;
    }
    if (existingConn && existingConn.status === 'disconnected') {
      app.innerHTML = '<article class="letter"><h1>' + esc(t('disconnectedSt')) + '</h1>' +
        '<p class="scope">' + esc(t('completedAlready')) + '</p>' +
        '<p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
      return;
    }
    if (declinedIds().indexOf(invite.id) >= 0) {
      var drec = declinedRecord(invite.id);
      if (drec && !C.samePersonFingerprint(invite.from,
          { name: drec.fromName, ais: drec.fromAis })) {
        app.innerHTML = mismatchHtml();
        return;
      }
      var durl2 = null;
      if (drec && saved && saved.kind === 'd') {
        try {
          var sdr = C.decodeDeclineReceipt(saved.encoded);
          if (sdr.inviteId === invite.id && sdr.fromName === invite.from.name)
            durl2 = receiptUrl('d', saved.encoded);
        } catch (e) { durl2 = null; }
      }
      app.innerHTML = '<article class="letter"><h1>' + esc(t('inviteDecline')) + '</h1><p class="scope">' +
        esc(t('declinedDone')) + '</p>' +
        (durl2 ? receiptShareHtml(t('declineReceiptT'), t('declineReceiptBody'), durl2, 'declineQr') : '') +
        '<p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
      if (durl2) wireReceiptShare('declineQr', durl2);
      return;
    }
    if (C.isInviteExpired(invite)) {
      app.innerHTML = '<article class="letter"><h1>' + esc(t('expiredT')) + '</h1><p>' +
        esc(t('expiredBody')) + '</p><p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
      return;
    }
    var state = { myAis: (preservedInviteSel && preservedInviteSel.id === invite.id)
                    ? normalize(preservedInviteSel.ais) : normalize(invite.to.ais),
                  theirAis: normalize(invite.from.ais) };
    preservedInviteSel = null;
    app.innerHTML = '<article class="letter letter-wide">' +
      '<p class="free-first"><b>' + esc(t('inviteFreeFirst')) + '</b></p>' +
      '<h1>' + esc(lang === 'ja' ? fromName + t('inviteFrom')
                                  : t('inviteFrom') + ' ' + fromName) + '</h1>' +
      '<p class="inviter-ais"><b>' + esc(T[lang].inviterAis(fromName)) + ':</b> ' +
      esc(aisText(invite.from)) + '</p>' +
      (invite.message ? '<p class="detail">' + esc(invite.message) + '</p>' : '') +
      '<p class="trust-note">' + esc(t('linkHolderWarn')) + '</p>' +
      (invite.expiresAt ? '<p class="conn-ais">' + esc(T[lang].expiryLine(fmtDate(invite.expiresAt))) + '</p>' : '') +
      '<div class="scope"><b>' + esc(t('inviteScopeT')) + '</b><p>' + esc(T[lang].inviteScope(fromName, state.myAis.length, state.theirAis.length)) + '</p><p>' + esc(t('inviteAcceptNote')) + '</p></div>' +
      '<div id="balanceTop">' + balanceHtml(state) + '</div>' +
      '<div class="sides sides-invite">' +
      sidePanelHtml('myAis', t('youSide'),
        t('sideSub') + (state.myAis.length ? ' ' + t('guessedNote') : ''), state.myAis) +
      '</div>' +
      '<label for="scopeChoice">' + esc(t('scopeChoiceT')) + '</label>' +
      '<select id="scopeChoice">' + C.SHARE_SCOPES.map(function (sc, i) {
        return '<option value="' + sc + '"' + (sc === 'none' ? ' selected' : '') + '>' + esc(t('scopeChoices')[i]) + '</option>';
      }).join('') + '</select>' +
      '<label for="invName">' + esc(t('yourNameL')) + '</label>' +
      '<input id="invName" autocomplete="name" value="' + esc(invite.to.name) + '">' +
      '<p class="note" id="acceptErr" role="alert">' +
      (isPausedNow() ? esc(t('pausedAccept')) : '') + '</p>' +
      '<div class="actions equal"><button class="btn btn-main" id="invAccept"' +
      (isPausedNow() ? ' disabled' : '') + '>' + esc(t('inviteAccept')) + '</button>' +
      '<button class="btn plain" id="invDecline"' +
      (isPausedNow() ? ' disabled' : '') + '>' + esc(t('inviteDecline')) + '</button></div>' +
      '<p class="hint">' + esc(t('ignoreNote')) + '</p>' +
      '<div id="invOut"></div>' +
      '<div class="sides sides-invite">' +
      sidePanelHtml('theirAis', T[lang].inviterSide(fromName), t('inviterSideSub'),
        state.theirAis, { readonly: true }) +
      '</div>' +
      '<p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
    /* Only the invitee's own panel is editable; the inviter panel is
       read-only, so nobody can rewrite the other side's selection. */
    wireAiTiles(state, function (side, value, on) {
      ['myAis', 'theirAis'].forEach(function (sd) {
        var el = app.querySelector('[data-count="' + sd + '"]');
        if (el) el.textContent = T[lang].countOf(state[sd].length);
      });
      document.getElementById('balanceTop').innerHTML = balanceHtml(state);
      if (window.AgentLinkHub) window.AgentLinkHub.audit(on ? 'select' : 'deselect', side + ': ' + value);
    });
    document.getElementById('invAccept').addEventListener('click', function () {
      if (isPausedNow()) {
        document.getElementById('acceptErr').textContent = t('pausedAccept');
        return;
      }
      var name = document.getElementById('invName').value.trim();
      var err = document.getElementById('acceptErr');
      err.textContent = !name ? t('acceptErrName') : !state.myAis.length ? t('acceptErrAi') : '';
      if (err.textContent) return;
      var scope = document.getElementById('scopeChoice').value;
      if (C.SHARE_SCOPES.indexOf(scope) < 0) scope = 'none';
      var conn;
      try { conn = C.acceptInvite(invite, { name: name, ais: state.myAis, scope: scope }); }
      catch (e) { err.textContent = C.isInviteExpired(invite) ? t('expiredBody') : e.message; return; }
      var conns = loadList('agentlink.connections').filter(function (c) { return c.id !== conn.id && c.inviteId !== conn.inviteId; });
      conns.unshift(conn);
      saveList('agentlink.connections', conns);
      localStorage.setItem('agentlink.myAis', JSON.stringify(conn.to.ais));
      localStorage.setItem('agentlink.theirAis', JSON.stringify(conn.from.ais));
      localStorage.setItem('agentlink.name', name);
      try {
        var scopes = loadScopes();
        scopes[conn.id] = scope;
        localStorage.setItem(SCOPE_KEY, JSON.stringify(scopes));
      } catch (e) { /* scope choice is best-effort in beta */ }
      if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_accepted', conn.from.name || '');
      this.disabled = true;
      document.getElementById('invDecline').disabled = true;
      var encoded = C.encodeAcceptReceipt(conn, scope);
      saveReceipt(invite.id, 'a', encoded);
      var url = receiptUrl('a', encoded);
      document.getElementById('invOut').innerHTML = '<div class="referral"><b>✓ ' +
        esc(t('connectedDone')) + '</b><p>' +
        esc(T[lang].balance((conn.to.ais || []).length, (conn.from.ais || []).length)) + '</p>' +
        '<p>' + esc(T[lang].youNamed(conn.to.name)) + ': ' + esc(aisText(conn.to)) + '<br>' +
        esc(T[lang].themNamed(conn.from.name)) + ': ' + esc(aisText(conn.from)) + '<br>' +
        esc(t('yourScope')) + ': ' + esc(scopeTextOf(scope)) + '</p>' +
        '<h3>' + esc(t('nextStepsT')) + '</h3><ul>' + t('nextSteps').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        receiptShareHtml(t('receiptT'), t('receiptBody'), url, 'receiptQr') +
        inviteNextHtml(conn.to.name, conn.to.ais) +
        '<p><a class="btn" href="./#connections">' + esc(t('connectionsT')) + '</a></p></div>';
      wireReceiptShare('receiptQr', url);
      wireInviteNext();
      document.getElementById('invOut').scrollIntoView({ block: 'nearest' });
    });
    document.getElementById('invDecline').addEventListener('click', function () {
      if (isPausedNow()) {
        document.getElementById('acceptErr').textContent = t('pausedAccept');
        return;
      }
      if (!confirmAction(t('confirmDecline'))) return;
      var declined;
      try {
        declined = C.declineInvite(invite, {
          name: document.getElementById('invName').value.trim() });
      } catch (e) { declined = invite; }
      /* Terminal and persisted: reopening this invite stays declined. */
      saveDeclined(invite);
      saveList('agentlink.invites', loadList('agentlink.invites').map(function (i) {
        return i.id === invite.id && i.status === 'pending' ? declined : i;
      }));
      if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_declined', invite.from.name || '');
      this.disabled = true;
      document.getElementById('invAccept').disabled = true;
      var declineHtml = '<p class="scope">' + esc(t('declinedDone')) + ' ' + esc(t('ignoreNote')) + '</p>';
      var durl = null;
      try {
        var denc = C.encodeDeclineReceipt(declined);
        saveReceipt(invite.id, 'd', denc);
        durl = receiptUrl('d', denc);
      }
      catch (e) { declineHtml += '<p class="hint">' + esc(t('declineReceiptNoName')) + '</p>'; }
      if (durl) declineHtml += receiptShareHtml(t('declineReceiptT'), t('declineReceiptBody'), durl, 'declineQr');
      document.getElementById('invOut').innerHTML = declineHtml;
      if (durl) wireReceiptShare('declineQr', durl);
    });
  }

  function renderReceipt(kind, encoded) {
    /* Pause-all button: while paused, a completion link applies nothing and
       shows no receipt details. Resume, then open the link again. */
    if (isPausedNow()) {
      app.innerHTML = '<article class="letter"><h1>' + esc(t('pausedPill')) + '</h1>' +
        '<p class="scope">' + esc(t('pausedReceipt')) + '</p>' +
        '<p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
      return;
    }
    var html;
    try {
      if (kind === 'a') {
        var receipt = C.decodeAcceptReceipt(encoded);
        var invites = loadList('agentlink.invites');
        var pending = invites.filter(function (i) {
          return i.id === receipt.inviteId && i.status === 'pending';
        })[0];
        var existing = loadList('agentlink.connections').filter(function (c) {
          return c.inviteId === receipt.inviteId && c.status !== 'disconnected';
        })[0];
        /* An already-completed connection only counts as a match if
           the receipt really is for it: same inviter name and AIs,
           same accepter name and AIs. Otherwise nothing is shown. */
        if (existing && !(receipt.connectionId === existing.id &&
            C.samePersonFingerprint(receipt.from, existing.from) &&
            C.samePersonFingerprint(receipt.to, existing.to))) {
          existing = null;
        }
        if (pending) {
          /* applyAcceptReceipt verifies inviter name AND inviter AIs
             against the invite before anything completes. */
          var applied = C.applyAcceptReceipt(pending, receipt);
          saveList('agentlink.invites', invites.map(function (i) {
            return i.id === pending.id ? applied.invite : i;
          }));
          var conns = loadList('agentlink.connections').filter(function (c) {
            return c.id !== applied.connection.id && c.inviteId !== applied.connection.inviteId;
          });
          conns.unshift(applied.connection);
          saveList('agentlink.connections', conns);
          if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_accepted', receipt.to.name || '');
          existing = applied.connection;
        }
        /* Receipt details (names, AIs, scopes) are displayed only
           after a verified match on this device. No match: no details. */
        html = existing
          ? '<h1>✓ ' + esc(t('receiptDoneT')) + '</h1><p>' + esc(t('receiptDoneBody')) + '</p>' +
            '<p>' + esc(T[lang].youNamed(existing.from.name)) + ': ' + esc(aisText(existing.from)) + '<br>' +
            esc(T[lang].themNamed(existing.to.name)) + ': ' + esc(aisText(existing.to)) + '<br>' +
            esc(t('yourScope')) + ': ' + esc(scopeText(existing.id)) + '<br>' +
            esc(t('theirScope')) + ': ' + esc(scopeTextOf(existing.counterpartScope || 'none')) + '</p>' +
            inviteNextHtml(existing.from.name, existing.from.ais) +
            '<p><a class="btn" href="./#connections">' + esc(t('connectionsT')) + '</a></p>'
          : '<h1>' + esc(t('receiptNoMatchT')) + '</h1><p>' + esc(t('receiptNoMatch')) + '</p>' +
            '<p><a href="./">' + esc(t('backHome')) + '</a></p>';
      } else {
        var dreceipt = C.decodeDeclineReceipt(encoded);
        var dinvites = loadList('agentlink.invites');
        var dpending = dinvites.filter(function (i) {
          return i.id === dreceipt.inviteId && i.status === 'pending';
        })[0];
        var dMatched = false;
        if (dpending) {
          var ddone = C.applyDeclineReceipt(dpending, dreceipt);
          saveList('agentlink.invites', dinvites.map(function (i) {
            return i.id === dpending.id ? ddone : i;
          }));
          if (window.AgentLinkHub) window.AgentLinkHub.audit('invite_declined', dreceipt.toName || '');
          dMatched = true;
        } else {
          /* Reopening the same decline receipt after it applied:
             match only if this device holds that declined invite
             from the same inviter. */
          dMatched = dinvites.some(function (i) {
            return i.id === dreceipt.inviteId && i.status === 'declined' &&
              i.from && i.from.name === dreceipt.fromName &&
              (!i.to || !i.to.name || i.to.name === dreceipt.toName);
          });
        }
        html = dMatched
          ? '<h1>' + esc(t('inviteDecline')) + '</h1><p>' + esc(t('declineReceiptDone')) + '</p>' +
            '<p><a href="./">' + esc(t('backHome')) + '</a></p>'
          : '<h1>' + esc(t('receiptNoMatchT')) + '</h1><p>' + esc(t('receiptNoMatch')) + '</p>' +
            '<p><a href="./">' + esc(t('backHome')) + '</a></p>';
      }
    } catch (e) {
      html = '<h1>InvitePair</h1><p>' + esc(t('badLink')) + '</p>' +
        '<p><a href="./">' + esc(t('backHome')) + '</a></p>';
    }
    app.innerHTML = '<article class="letter">' + html + '</article>';
    wireInviteNext();
  }

  var ANCHORS = ['#pricing', '#faq', '#connect', '#connections', '#invite',
    '#hubTools', '#contextPack', '#secondOpinion', '#governance', '#costTracker'];
  var currentView = '';
  function scrollToAnchor(hash) {
    var el = document.querySelector(hash);
    if (!el) return;
    var details = el.closest('details');
    if (details) details.open = true;
    el.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  function render() {
    applyChrome();
    var mi = location.hash.match(/#i=([A-Za-z0-9\-_]+)/);
    if (mi) {
      currentView = 'invite';
      try { renderInvite(C.decodeInvite(mi[1])); return; }
      catch (e) {
        app.innerHTML = '<article class="letter"><h1>InvitePair</h1><p>' + esc(t('badLink')) +
          '</p><p><a href="./">' + esc(t('backHome')) + '</a></p></article>';
        return;
      }
    }
    var mr = location.hash.match(/#([ad])=([A-Za-z0-9\-_]+)/);
    if (mr) { currentView = 'receipt'; renderReceipt(mr[1], mr[2]); return; }
    /* In-page anchors only scroll: re-rendering would wipe selections,
       form input, and hub-tool state the user is in the middle of. */
    if (ANCHORS.indexOf(location.hash) >= 0 && currentView === 'home') {
      scrollToAnchor(location.hash);
      return;
    }
    currentView = 'home';
    renderHome();
    if (ANCHORS.indexOf(location.hash) >= 0) scrollToAnchor(location.hash);
  }
  window.addEventListener('hashchange', render);
  render();
})();
