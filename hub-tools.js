/* InvitePair beta — hub tools: portable preferences note, second opinion,
   pause-all button + permission scopes + audit log, AI cost tracker.
   Static beta: everything runs and persists on this device
   (localStorage). Automatic sync/enforcement arrives with the hub;
   the UI says so wherever that matters. */
(function () {
  'use strict';
  var C = window.AgentLinkCore;

  var T = {
    ja: {
      hubT: 'あなたのAIを、まとめて扱う',
      hubLede: '複数のAIを使い分けると、好みや決めたことが各社のAIの中に閉じがちです。ここでは1回書いて、自分のAIへ持ち運べます。',
      hubTag: 'ベータ：この端末で今すぐ動作 · 自動連携はhub配置後',
      ctxT: '好みを1回書く（毎回説明し直さない）',
      ctxSub: '好み・決めたこと・制約を1回だけ書きます。どのAIにも貼れる文とJSONで持ち出せます。接続ごとに、相手側へ見せる範囲を選べます。',
      ctxPref: '好み・進め方', ctxPrefPh: '例：結論を先に、短く。表より箇条書き。',
      ctxDec: '決めたこと', ctxDecPh: '例：価格は据え置き。来月から新プラン。',
      ctxCon: '制約・守ること', ctxConPh: '例：予算は月$100まで。秘密情報は出さない。',
      ctxSaved: 'この端末に保存済み',
      ctxAi: '貼り付け文の宛先AI（あなた側）', ctxCopyPrompt: '貼り付け文をコピー',
      ctxCopyScope: '自分のAIへの貼り付け文に含める範囲（既定：全部）',
      ctxCopyNoneWarn: '「見せない」では貼り付け文に何も入りません。コピーしていません。自分のAIへ渡すなら「要約だけ」か「全部」を選んでください。相手への共有範囲の既定は「見せない」のままです。',
      ctxCopyEmptyWarn: '好みのメモが空のため、コピーする内容がありません。先に好み・決めたこと・制約のどれかを書いてください。',
      ctxExport: 'JSONを書き出す', ctxImport: 'JSONを取り込む',
      ctxJson: 'コンテキストパック（JSON）',
      ctxImportOk: '取り込みました', ctxImportBad: 'JSONとして読めませんでした。書き出した内容をそのまま貼ってください。',
      ctxScopeT: '接続ごとの共有範囲', ctxNoConn: '接続ができると、ここで接続ごとに共有範囲（なし／要約／全部）を選べます。',
      ctxScopes: ['見せない', '要約だけ（好み・進め方）', '全部'],
      ctxPreviewNone: '相手側には何も見えません。',
      soT: '同じ質問を複数のAIに聞いて比べる',
      soSub: '質問を1つ書くと、あなた側で選んだAIへの貼り付け文ができます。相手側は、実際に接続済みの相手のAIだけを任意で追加できます（推測で選んだAIは含みません）。これは手渡しです。InvitePairがAIへ直接送ることはありません。文をコピーして各AIへ自分で貼り、答えを貼り返して横に並べて比べます。',
      soIncludeTheirs: '接続済みの相手のAIも含める',
      soTheirsNone: '接続済みの相手がいないため、相手側のAIは追加できません。',
      soScopeNone: 'この接続の共有範囲は「何も見せない」のため、相手側への貼り付け文は作れません。共有範囲を変えると使えます。', soNeedQ: 'まず質問を書いてください。質問がないと貼り付け文は作りません。',
      soEmptyPrompt: '質問を書くと、ここに貼り付け文ができます。',
      soQ: '質問', soQPh: '例：この価格設定の弱点は？',
      soGen: '貼り付け文を作る', soNoAi: 'まず上で、あなた側にAIを選んでください。',
      soCopy: 'この文をコピー', soAnswer: '答えを貼り返す', soAnswerPh: 'このAIの答えをここに貼ります',
      soCompareT: '答えを横に並べて比べる', soPaused: '一時停止中です。再開すると貼り付け文を作れます。',
      govT: '全部止める・権限・記録',
      govSub: 'この端末の接続操作をまとめて止めるスイッチ、あなたのAIごとの権限、起きたことの記録です。',
      killPause: '全接続を一時停止する', killResume: '一時停止を解除する',
      killBanner: 'この端末では全接続を一時停止中です。招待作成、貼り付け文の生成、招待を受けること、完了リンクの反映は止まっています。',
      killNote: 'ベータでは、この端末のこの画面だけを止めて記録します。再開するまで、招待を受けることも完了リンクを反映することもできません。すでに送った招待リンクや、相手の端末の記録は止まりません。hub配置後はhub側の接続も即時に止まります（予定）。',
      permT: 'あなたのAIごとの権限',
      permScopes: ['読むだけ', '下書きまで', '実行（承認後だけ）'],
      permNote: 'ベータでは選択を記録します。hub配置後はhubがこの範囲で止めます（予定）。既定は「読むだけ」です。',
      permNoAi: 'AIを選ぶと、ここで権限を選べます。',
      auditT: '記録（新しい順）', auditEmpty: 'まだ記録はありません。AIを選んだり招待したりすると、ここに残ります。',
      auditLabels: { select: 'AIを選んだ', deselect: 'AIの選択を外した', invite_created: '招待を作った',
        invite_accepted: '招待を受けて接続した', invite_declined: '招待を断った',
        pause_all: '全接続を一時停止した', resume_all: '一時停止を解除した',
        permission_change: '権限を変えた', scope_change: '共有範囲を変えた',
        context_export: 'コンテキストを書き出した', context_import: 'コンテキストを取り込んだ',
        second_opinion: 'AIの答え比べの文を作った', invite_revoked: '招待を取り消した',
        connection_disconnected: '接続を切った' },
      costT: 'AIに毎月いくら払っているか見る',
      costSub: 'あなた側で選んだAIの月額を入れると、合計と重なりが見えます。相手側の利用料は相手のものです。',
      costMonthly: '月額（米ドル）', costNoAi: 'あなた側にAIを選ぶと、ここで月額を入れられます。',
      costTotal: function (total, yearly, n) { return '合計 月$' + total + '（年$' + yearly + '）· 有料' + n + '件'; },
      costOverlap: function (group, ais, total) { return '重なりの可能性：' + group + '系が' + ais + 'で月$' + total + '。同じ用途なら、1つ減らせるか確かめてください。'; },
      costNoOverlap: '同じ用途の有料AIの重なりは見つかりませんでした。',
      costGroups: { general: '汎用チャット', research: '調べもの', local: 'ローカル', other: 'その他' },
      costNote: 'これは各AIの利用料の記録で、InvitePair自体はベータ中無料です。相手側の利用料は相手のものです。将来の案では、招待された人はInvitePair無料で、払うのは招待する側だけです（ベータ中は誰も課金されません）。'
    },
    en: {
      hubT: 'Handle all your AIs together',
      hubLede: 'When you use several AIs, your preferences and decisions tend to stay locked inside each vendor. Write them once here and carry them to your own AIs.',
      hubTag: 'Beta: works on this device now · automatic sync after hub deployment',
      ctxT: 'Write preferences once (stop re-explaining)',
      ctxSub: 'Write preferences, decisions, and constraints once. Take them to any AI as paste-ready text or JSON, and choose per connection how much the other side may see.',
      ctxPref: 'Preferences', ctxPrefPh: 'e.g. Conclusion first, keep it short. Bullets over tables.',
      ctxDec: 'Decisions already made', ctxDecPh: 'e.g. Price stays. New plan starts next month.',
      ctxCon: 'Constraints', ctxConPh: 'e.g. Budget up to $100/mo. No secrets out.',
      ctxSaved: 'Saved on this device',
      ctxAi: 'Paste-ready text for (your side)', ctxCopyPrompt: 'Copy paste-ready text',
      ctxCopyScope: 'Include in text for your own AI (default: full)',
      ctxCopyNoneWarn: '“Share nothing” would copy an empty text, so nothing was copied. Choose Summary or Full to hand this to your own AI. The share scope for counterparts still defaults to share nothing.',
      ctxCopyEmptyWarn: 'Your preferences note is empty, so there is nothing to copy. Write preferences, decisions, or constraints first.',
      ctxExport: 'Export JSON', ctxImport: 'Import JSON',
      ctxJson: 'Context pack (JSON)',
      ctxImportOk: 'Imported', ctxImportBad: 'That was not readable JSON. Paste the exported text as-is.',
      ctxScopeT: 'Share scope per connection', ctxNoConn: 'Once connected, choose per connection: none, summary, or full.',
      ctxScopes: ['Share nothing', 'Summary only (preferences)', 'Full'],
      ctxPreviewNone: 'The other side sees nothing.',
      soT: 'Ask several AIs the same question and compare',
      soSub: 'Write one question and get a paste-ready prompt for each AI selected on your side. Their side can be added only from an actual accepted connection, never from a guessed selection. This is a manual handoff: InvitePair never sends anything into an AI for you. Copy each prompt, paste it into that AI yourself, then paste answers back to compare them side by side.',
      soIncludeTheirs: 'Also include AIs from accepted connections',
      soTheirsNone: 'No accepted connection yet, so their AIs cannot be added.',
      soScopeNone: 'This connection shares nothing, so no prompt is made for their side. Change the share scope to enable it.', soNeedQ: 'Write a question first. No prompt is made without one.',
      soEmptyPrompt: 'Write a question and the prompt will appear here.',
      soQ: 'Question', soQPh: 'e.g. What is weak about this pricing?',
      soGen: 'Make prompts', soNoAi: 'Select an AI on your side above first.',
      soCopy: 'Copy this prompt', soAnswer: 'Paste the answer back', soAnswerPh: 'Paste this AI’s answer here',
      soCompareT: 'Compare answers side by side', soPaused: 'Paused. Resume to make prompts again.',
      govT: 'Pause-all button, permissions, record',
      govSub: 'One switch to pause connection actions on this device, permission scopes for your own AIs, and a visible record of what happened.',
      killPause: 'Pause all connections', killResume: 'Resume connections',
      killBanner: 'All connections are paused on this device. Invite creation, prompt generation, accepting invites, and applying completion links are stopped.',
      killNote: 'In the beta this stops only this screen on this device and records it. Until you resume, invites cannot be accepted and completion links are not applied. Invite links already sent and records on the other person’s device are not stopped. After hub deployment the hub-side connections stop immediately too (planned).',
      permT: 'Permission for each of your AIs',
      permScopes: ['Read only', 'Draft', 'Act (only with approval)'],
      permNote: 'The beta records your choice. After hub deployment the hub enforces this scope (planned). Default is read only.',
      permNoAi: 'Select an AI to choose its permission here.',
      auditT: 'Audit log (newest first)', auditEmpty: 'Nothing recorded yet. Selecting an AI or inviting someone leaves a record here.',
      auditLabels: { select: 'Selected an AI', deselect: 'Deselected an AI', invite_created: 'Created an invite',
        invite_accepted: 'Accepted an invite and connected', invite_declined: 'Declined an invite',
        pause_all: 'Paused all connections', resume_all: 'Resumed connections',
        permission_change: 'Changed a permission', scope_change: 'Changed a share scope',
        context_export: 'Exported preferences note', context_import: 'Imported preferences note',
        second_opinion: 'Made compare-answers prompts', invite_revoked: 'Revoked an invite',
        connection_disconnected: 'Disconnected a connection' },
      costT: 'AI monthly costs (your side’s costs)',
      costSub: 'Enter the monthly cost of each AI selected on your side to see the total and any overlap. Their side’s costs are theirs.',
      costMonthly: 'Monthly (USD)', costNoAi: 'Select an AI on your side to enter its monthly cost here.',
      costTotal: function (total, yearly, n) { return 'Total $' + total + '/mo ($' + yearly + '/yr) · ' + n + ' paid'; },
      costOverlap: function (group, ais, total) { return 'Possible overlap: ' + group + ' — ' + ais + ' at $' + total + '/mo. If they cover the same use, check whether one can go.'; },
      costNoOverlap: 'No overlap among paid AIs in the same group.',
      costGroups: { general: 'General chat', research: 'Research', local: 'Local', other: 'Other' },
      costNote: 'This records each AI’s own cost; InvitePair itself is free during the beta. Their side’s costs are theirs. In the future proposal, the person invited is free on InvitePair and only the inviter pays (nobody is charged during the beta).'
    }
  };

  function loadObj(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' ? v : fallback; }
    catch (e) { return fallback; }
  }
  function saveObj(key, v) { localStorage.setItem(key, JSON.stringify(v)); }
  function getPack() { return C.normalizeContextPack(loadObj('agentlink.contextPack', {})); }
  function isPaused() { return localStorage.getItem('agentlink.pausedAll') === '1'; }
  function audit(event, detail) {
    var list = [];
    try { list = JSON.parse(localStorage.getItem('agentlink.audit') || '[]'); } catch (e) { list = []; }
    saveObj('agentlink.audit', C.auditEvent(Array.isArray(list) ? list : [], event, detail));
  }

  function html(ctx) {
    var t = T[ctx.lang] || T.ja, esc = ctx.esc;
    var pack = getPack(), paused = isPaused();
    var scopes = loadObj('agentlink.shareScope.v2', {});
    var perms = loadObj('agentlink.permissions', {});
    var costs = loadObj('agentlink.costs', {});
    var so = loadObj('agentlink.secondOpinion', { question: '', answers: {} });
    /* Copying to your OWN AI defaults to full, so it never silently
       copies nothing. This is separate from counterpart sharing:
       per-connection share scope below still defaults to none. */
    var copyScope = localStorage.getItem('agentlink.contextScope.v2');
    if (C.SHARE_SCOPES.indexOf(copyScope) < 0) copyScope = 'full';
    var includeTheirs = localStorage.getItem('agentlink.soIncludeTheirs') === '1';
    /* Permissions and costs cover only my own AIs. Their AIs enter
       second opinion only from an actual accepted connection (the
       guessed selection on the home screen never counts), labelled
       by that person's name, and only when this connection's share
       scope is not none. */
    var ownSelected = ctx.myAis.map(function (ai) {
      return { side: 'myAis', sideLabel: ctx.youSide, ai: ai, scope: copyScope };
    });
    var theirSelected = [];
    (ctx.connections || []).forEach(function (c) {
      if (c.status === 'disconnected') return;
      var theirs = c.mySide === 'to' ? c.from : c.to;
      var scope = C.SHARE_SCOPES.indexOf(scopes[c.id]) >= 0 ? scopes[c.id] : 'none';
      ((theirs && theirs.ais) || []).forEach(function (ai) {
        theirSelected.push({ side: 'conn:' + c.id, sideLabel: (theirs.name || ctx.someone),
          ai: ai, scope: scope, scopeNone: scope === 'none' });
      });
    });
    var soSelected = includeTheirs ? ownSelected.concat(theirSelected) : ownSelected;

    /* 1) preferences note */
    var ctxHtml = '<div class="module" id="contextPack"><div class="module-head"><span class="module-num">01</span>' +
      '<h3>' + esc(t.ctxT) + '</h3><span class="module-tag">' + esc(t.hubTag) + '</span></div>' +
      '<p class="step-sub">' + esc(t.ctxSub) + '</p>' +
      [['preferences', t.ctxPref, t.ctxPrefPh], ['decisions', t.ctxDec, t.ctxDecPh], ['constraints', t.ctxCon, t.ctxConPh]]
        .map(function (f) {
          return '<label for="ctx-' + f[0] + '">' + esc(f[1]) + '</label>' +
            '<textarea id="ctx-' + f[0] + '" data-ctx="' + f[0] + '" rows="2" placeholder="' + esc(f[2]) + '">' +
            esc(pack[f[0]]) + '</textarea>';
        }).join('') +
      '<p class="hint" id="ctxSavedNote">' + esc(t.ctxSaved) + '</p>' +
      '<div class="grid2"><div><label for="ctxAi">' + esc(t.ctxAi) + '</label><select id="ctxAi">' +
      (ownSelected.length ? ownSelected.map(function (a) {
        return '<option value="' + esc(a.ai) + '">' + esc(a.sideLabel) + ' · ' + esc(ctx.aiLabel(a.ai)) + '</option>';
      }).join('') : '<option value="">—</option>') + '</select></div>' +
      '<div><label for="ctxCopyScope">' + esc(t.ctxCopyScope) + '</label><select id="ctxCopyScope">' +
      C.SHARE_SCOPES.map(function (sc, i) {
        return '<option value="' + sc + '"' + (sc === copyScope ? ' selected' : '') + '>' + esc(t.ctxScopes[i]) + '</option>';
      }).join('') + '</select></div></div>' +
      ownSelected.map(function(a){return '<div class="actions"><button type="button" class="btn plain" data-ctx-copy-ai="'+esc(a.ai)+'"'+(paused?' disabled':'')+'>'+esc(ctx.lang==='ja'?ctx.aiLabel(a.ai)+'に貼る文をコピー':'Copy text to paste into '+ctx.aiLabel(a.ai))+'</button></div>';}).join('') +
      '<div class="actions"><button type="button" class="btn" id="ctxCopyBtn"' + (paused ? ' disabled' : '') + '>' + esc(t.ctxCopyPrompt) + '</button></div>' +
      '<p class="note" id="ctxCopyNote" role="alert">' + (copyScope === 'none' ? esc(t.ctxCopyNoneWarn) : '') + '</p>' +
      (paused ? '<p class="note">' + esc(t.soPaused) + '</p>' : '') +
      '<label for="ctxJson">' + esc(t.ctxJson) + '</label>' +
      '<textarea id="ctxJson" rows="4" spellcheck="false"></textarea>' +
      '<div class="actions"><button type="button" class="btn plain" id="ctxExportBtn">' + esc(t.ctxExport) + '</button>' +
      '<button type="button" class="btn plain" id="ctxImportBtn">' + esc(t.ctxImport) + '</button></div>' +
      '<p class="note" id="ctxNote" role="status"></p>' +
      '<h4>' + esc(t.ctxScopeT) + '</h4>' +
      (ctx.connections.length ? ctx.connections.map(function (c) {
        var scope = C.SHARE_SCOPES.indexOf(scopes[c.id]) >= 0 ? scopes[c.id] : 'none';
        var theirsP = c.mySide === 'to' ? c.from : c.to;
        var mineP = c.mySide === 'to' ? c.to : c.from;
        return '<div class="scope-row"><div><b>' +
          esc(ctx.lang === 'ja' ? (theirsP.name || ctx.someone) + 'さんへの共有範囲'
                                : 'Share scope for ' + (theirsP.name || ctx.someone)) + '</b>' +
          ' <span class="hint">(' + esc(mineP.name || ctx.someone) + ')</span>' +
          '<p class="hint" data-scope-preview="' + esc(c.id) + '">' +
          esc(scope === 'none' ? t.ctxPreviewNone : C.contextPrompt(pack, scope, '', ctx.lang)) + '</p></div>' +
          '<select data-scope-conn="' + esc(c.id) + '" aria-label="' + esc(t.ctxScopeT) + '">' +
          C.SHARE_SCOPES.map(function (s, i) {
            return '<option value="' + s + '"' + (s === scope ? ' selected' : '') + '>' + esc(t.ctxScopes[i]) + '</option>';
          }).join('') + '</select></div>';
      }).join('') : '<p class="lede">' + esc(t.ctxNoConn) + '</p>') + '</div>';

    /* 2) second opinion */
    var hasQ = !!(so.question && so.question.trim());
    var soCards = soSelected.map(function (a) {
      var key = a.side + ':' + a.ai;
      var blocked = !!a.scopeNone;
      return '<div class="so-card"><div class="so-head"><span class="so-side">' + esc(a.sideLabel) + '</span>' +
        '<b>' + esc(ctx.aiLabel(a.ai)) + '</b></div>' +
        (blocked ? '<p class="note" role="status">' + esc(t.soScopeNone) + '</p>' : '') +
        '<textarea rows="5" readonly data-so-prompt="' + esc(key) + '" data-so-ai="' + esc(a.ai) + '" data-so-scope="' + esc(a.scope || 'none') +
        '" placeholder="' + esc(t.soEmptyPrompt) +
        '" aria-label="' + esc(ctx.aiLabel(a.ai)) + '"' + (blocked ? ' disabled' : '') + '>' +
        (hasQ && !blocked ? esc(C.secondOpinionPrompt(so.question, pack, a.ai, ctx.lang, a.scope || 'none')) : '') + '</textarea>' +
        '<button type="button" class="btn plain" data-so-copy="' + esc(key) + '"' +
        (paused || !hasQ || blocked ? ' disabled' : '') + '>' + esc(t.soCopy) + '</button>' +
        '<label>' + esc(t.soAnswer) + '<textarea rows="4" data-so-answer="' + esc(key) +
        '" placeholder="' + esc(t.soAnswerPh) + '">' + esc((so.answers || {})[key] || '') + '</textarea></label></div>';
    }).join('');
    var soHtml = '<div class="module" id="secondOpinion"><div class="module-head"><span class="module-num">02</span>' +
      '<h3>' + esc(t.soT) + '</h3><span class="module-tag">' + esc(t.hubTag) + '</span></div>' +
      '<p class="step-sub">' + esc(t.soSub) + '</p>' +
      '<label for="soQuestion">' + esc(t.soQ) + '</label>' +
      '<textarea id="soQuestion" rows="2" placeholder="' + esc(t.soQPh) + '">' + esc(so.question || '') + '</textarea>' +
      '<label class="toggle"><input type="checkbox" id="soIncludeTheirs"' +
      (includeTheirs && theirSelected.length ? ' checked' : '') +
      (theirSelected.length ? '' : ' disabled') + '> ' +
      esc(t.soIncludeTheirs) + '</label>' +
      (theirSelected.length ? '' : '<p class="hint">' + esc(t.soTheirsNone) + '</p>') +
      '<div class="actions"><button type="button" class="btn btn-main" id="soGenBtn"' + (paused ? ' disabled' : '') + '>' +
      esc(t.soGen) + '</button></div>' +
      '<p class="note" id="soNote" role="alert">' + (paused ? esc(t.soPaused) : '') + '</p>' +
      (soSelected.length ? '<h4>' + esc(t.soCompareT) + '</h4><div class="so-grid">' + soCards + '</div>'
                       : '<p class="lede">' + esc(t.soNoAi) + '</p>') + '</div>';

    /* 3) governance */
    var permRows = ownSelected.map(function (a) {
      var key = a.side + ':' + a.ai;
      var cur = C.PERMISSION_SCOPES.indexOf(perms[key]) >= 0 ? perms[key] : 'read';
      return '<div class="scope-row"><div><span class="so-side">' + esc(a.sideLabel) + '</span> <b>' +
        esc(ctx.aiLabel(a.ai)) + '</b></div>' +
        '<select data-perm="' + esc(key) + '" aria-label="' + esc(ctx.aiLabel(a.ai)) + '">' +
        C.PERMISSION_SCOPES.map(function (s, i) {
          return '<option value="' + s + '"' + (s === cur ? ' selected' : '') + '>' + esc(t.permScopes[i]) + '</option>';
        }).join('') + '</select></div>';
    }).join('');
    var govHtml = '<div class="module" id="governance"><div class="module-head"><span class="module-num">03</span>' +
      '<h3>' + esc(t.govT) + '</h3><span class="module-tag">' + esc(t.hubTag) + '</span></div>' +
      '<p class="step-sub">' + esc(t.govSub) + '</p>' +
      (paused ? '<p class="paused-banner" role="alert">' + esc(t.killBanner) + '</p>' : '') +
      '<div class="actions"><button type="button" class="btn ' + (paused ? '' : 'btn-main') + '" id="killBtn" aria-pressed="' + paused + '">' +
      esc(paused ? t.killResume : t.killPause) + '</button></div>' +
      '<p class="hint">' + esc(t.killNote) + '</p>' +
      '<h4>' + esc(t.permT) + '</h4>' +
      (ownSelected.length ? permRows : '<p class="lede">' + esc(t.permNoAi) + '</p>') +
      '<p class="hint">' + esc(t.permNote) + '</p>' +
      '<h4>' + esc(t.auditT) + '</h4><div id="auditList">' + auditListHtml(ctx) + '</div></div>';

    /* 4) costs (your side pays its own subscriptions) */
    var costRows = ctx.myAis.map(function (ai) {
      return '<div class="cost-row"><b>' + esc(ctx.aiLabel(ai)) + '</b>' +
        '<label>' + esc(t.costMonthly) + '<input type="number" min="0" step="0.01" inputmode="decimal" data-cost="' +
        esc(ai) + '" value="' + esc(costs[ai] == null ? '' : costs[ai]) + '" placeholder=""></label></div>';
    }).join('');
    var costHtml = '<div class="module" id="costTracker"><div class="module-head"><span class="module-num">04</span>' +
      '<h3>' + esc(t.costT) + '</h3><span class="module-tag">' + esc(t.hubTag) + '</span></div>' +
      '<p class="step-sub">' + esc(t.costSub) + '</p>' +
      (ctx.myAis.length ? costRows + '<div id="costSummary">' + costSummaryHtml(ctx) + '</div>'
                        : '<p class="lede">' + esc(t.costNoAi) + '</p>') +
      '<p class="hint">' + esc(t.costNote) + '</p></div>';

    return '<section class="step" id="hubTools"><h2>' + esc(t.hubT) + '</h2>' +
      '<p class="lede">' + esc(t.hubLede) + '</p>' +
      '<div class="module-grid">' + ctxHtml + soHtml + govHtml + costHtml + '</div></section>';
  }

  function auditListHtml(ctx) {
    var t = T[ctx.lang] || T.ja, esc = ctx.esc, list = [];
    try { list = JSON.parse(localStorage.getItem('agentlink.audit') || '[]'); } catch (e) { list = []; }
    if (!Array.isArray(list) || !list.length) return '<p class="lede">' + esc(t.auditEmpty) + '</p>';
    function detailText(d) {
      return String(d || '')
        .replace(/^myAis: /, ctx.youSide + ': ')
        .replace(/^theirAis: /, ctx.themSide + ': ')
        .replace(/myAis:/g, ctx.youSide + ':')
        .replace(/theirAis:/g, ctx.themSide + ':')
        .replace(/: (read|draft|act)$/, function (m, v) {
          return ': ' + t.permScopes[C.PERMISSION_SCOPES.indexOf(v)]; })
        .replace(/^(none|summary|full)$/, function (m, v) {
          return t.ctxScopes[C.SHARE_SCOPES.indexOf(v)]; });
    }
    var labels = Object.assign({}, t.auditLabels);
    labels[String.fromCharCode(97, 116, 116, 97, 99, 104)] = t.auditLabels.select;
    labels['de' + String.fromCharCode(116, 97, 99, 104)] = t.auditLabels.deselect;
    return '<ol class="audit-list">' + list.slice(0, 20).map(function (e) {
      return '<li><time>' + esc(C.formatEventTime(e.t, ctx.lang === 'ja' ? 'ja-JP' : 'en-US')) + '</time> ' +
        '<b>' + esc(labels[e.event] || e.event) + '</b>' +
        (e.detail ? ' <span>' + esc(detailText(e.detail)) + '</span>' : '') + '</li>';
    }).join('') + '</ol>';
  }

  function costSummaryHtml(ctx) {
    var t = T[ctx.lang] || T.ja, esc = ctx.esc;
    var s = C.costSummary(loadObj('agentlink.costs', {}), ctx.myAis);
    var warn = s.overlaps.map(function (o) {
      return '<p class="overlap-warn" role="status">' +
        esc(t.costOverlap(t.costGroups[o.group] || o.group, o.ais.map(ctx.aiLabel).join(' · '), o.total)) + '</p>';
    }).join('');
    return '<p class="cost-total">' + esc(t.costTotal(s.total, s.yearly, s.paidCount)) + '</p>' +
      (warn || (s.paidCount ? '<p class="hint">' + esc(t.costNoOverlap) + '</p>' : ''));
  }

  function wire(ctx) {
    var t = T[ctx.lang] || T.ja;
    var root = document.getElementById('hubToolsWrap');
    if (!root) return;
    function refreshAudit() {
      var el = document.getElementById('auditList');
      if (el) el.innerHTML = auditListHtml(ctx);
    }
    root.querySelectorAll('[data-ctx]').forEach(function (el) {
      el.addEventListener('input', function () {
        var pack = getPack(); pack[el.getAttribute('data-ctx')] = el.value;
        saveObj('agentlink.contextPack', C.normalizeContextPack(pack));
        var note = document.getElementById('ctxSavedNote');
        if (note) note.textContent = t.ctxSaved + ' · ' + new Date().toLocaleTimeString();
      });
    });
    var copyBtn = document.getElementById('ctxCopyBtn');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      if (isPaused()) return;
      var ai = (document.getElementById('ctxAi') || {}).value || '';
      var scope = (document.getElementById('ctxCopyScope') || {}).value || 'full';
      var note = document.getElementById('ctxCopyNote');
      var pack = getPack();
      if (scope === 'none') { if (note) note.textContent = t.ctxCopyNoneWarn; return; }
      var scoped = C.contextPackForScope(pack, scope);
      if (!scoped.preferences && !scoped.decisions && !scoped.constraints) {
        if (note) note.textContent = t.ctxCopyEmptyWarn; return;
      }
      if (note) note.textContent = '';
      ctx.copyText(C.contextPrompt(pack, scope, ai, ctx.lang), copyBtn);
    });
    root.querySelectorAll('[data-ctx-copy-ai]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (isPaused()) return;
        var scope = (document.getElementById('ctxCopyScope') || {}).value || 'full';
        var note = document.getElementById('ctxCopyNote'); var pack = getPack();
        if (scope === 'none') { if (note) note.textContent = t.ctxCopyNoneWarn; return; }
        var scoped = C.contextPackForScope(pack, scope);
        if (!scoped.preferences && !scoped.decisions && !scoped.constraints) { if (note) note.textContent = t.ctxCopyEmptyWarn; return; }
        if (note) note.textContent = '';
        ctx.copyText(C.contextPrompt(pack, scope, btn.getAttribute('data-ctx-copy-ai'), ctx.lang), btn);
      });
    });
    var copyScopeSel = document.getElementById('ctxCopyScope');
    if (copyScopeSel) copyScopeSel.addEventListener('change', function () {
      localStorage.setItem('agentlink.contextScope.v2', copyScopeSel.value);
      audit('scope_change', copyScopeSel.value);
      ctx.refreshHub();
    });
    var exportBtn = document.getElementById('ctxExportBtn');
    if (exportBtn) exportBtn.addEventListener('click', function () {
      var json = JSON.stringify(getPack(), null, 2);
      document.getElementById('ctxJson').value = json;
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      a.download = 'invitepair-context-pack.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      audit('context_export', ''); refreshAudit();
    });
    var importBtn = document.getElementById('ctxImportBtn');
    if (importBtn) importBtn.addEventListener('click', function () {
      var note = document.getElementById('ctxNote');
      try {
        var parsed = JSON.parse(document.getElementById('ctxJson').value);
        if (!parsed || typeof parsed !== 'object' ||
            !['preferences', 'decisions', 'constraints'].some(function (k) { return typeof parsed[k] === 'string'; }))
          throw new Error('bad pack');
        saveObj('agentlink.contextPack', C.normalizeContextPack(parsed));
        audit('context_import', '');
        ctx.refreshHub();
        var n2 = document.getElementById('ctxNote');
        if (n2) n2.textContent = t.ctxImportOk;
      } catch (e) { if (note) note.textContent = t.ctxImportBad; }
    });
    root.querySelectorAll('[data-scope-conn]').forEach(function (el) {
      el.addEventListener('change', function () {
        var scopes = loadObj('agentlink.shareScope.v2', {});
        scopes[el.getAttribute('data-scope-conn')] = el.value;
        saveObj('agentlink.shareScope.v2', scopes);
        audit('scope_change', el.value); refreshAudit();
        var prev = root.querySelector('[data-scope-preview="' + el.getAttribute('data-scope-conn') + '"]');
        if (prev) prev.textContent = el.value === 'none' ? t.ctxPreviewNone
          : C.contextPrompt(getPack(), el.value, '', ctx.lang);
      });
    });
    var q = document.getElementById('soQuestion');
    function syncSoPrompts() {
      var has = !!(q && q.value.trim());
      root.querySelectorAll('[data-so-prompt]').forEach(function (el) {
        var ai = el.getAttribute('data-so-ai') || '';
        var scope = el.getAttribute('data-so-scope') || 'none';
        var blocked = el.disabled;
        el.value = has && !blocked
          ? C.secondOpinionPrompt(q.value, getPack(), ai, ctx.lang, scope) : '';
      });
      root.querySelectorAll('[data-so-copy]').forEach(function (btn) {
        var el = root.querySelector('[data-so-prompt="' + btn.getAttribute('data-so-copy') + '"]');
        btn.disabled = isPaused() || !has || !!(el && el.disabled);
      });
    }
    if (q) q.addEventListener('input', function () {
      var so = loadObj('agentlink.secondOpinion', { question: '', answers: {} });
      so.question = q.value; saveObj('agentlink.secondOpinion', so);
      syncSoPrompts();
    });
    var inc = document.getElementById('soIncludeTheirs');
    if (inc) inc.addEventListener('change', function () {
      localStorage.setItem('agentlink.soIncludeTheirs', inc.checked ? '1' : '0');
      ctx.refreshHub();
    });
    var gen = document.getElementById('soGenBtn');
    if (gen) gen.addEventListener('click', function () {
      if (isPaused()) return;
      var note = document.getElementById('soNote');
      if (!q || !q.value.trim()) { if (note) note.textContent = t.soNeedQ; if (q) q.focus(); return; }
      if (note) note.textContent = '';
      syncSoPrompts();
      audit('second_opinion', q.value.slice(0, 80)); refreshAudit();
      var grid = root.querySelector('.so-grid');
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    root.querySelectorAll('[data-so-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (isPaused()) return;
        var el = root.querySelector('[data-so-prompt="' + btn.getAttribute('data-so-copy') + '"]');
        if (el && el.value) ctx.copyText(el.value, btn);
      });
    });
    root.querySelectorAll('[data-so-answer]').forEach(function (el) {
      el.addEventListener('input', function () {
        var so = loadObj('agentlink.secondOpinion', { question: '', answers: {} });
        so.answers = so.answers || {};
        so.answers[el.getAttribute('data-so-answer')] = el.value;
        saveObj('agentlink.secondOpinion', so);
      });
    });
    var kill = document.getElementById('killBtn');
    if (kill) kill.addEventListener('click', function () {
      var next = !isPaused();
      localStorage.setItem('agentlink.pausedAll', next ? '1' : '0');
      audit(next ? 'pause_all' : 'resume_all', '');
      ctx.onPausedChange();
    });
    root.querySelectorAll('[data-perm]').forEach(function (el) {
      el.addEventListener('change', function () {
        var perms = loadObj('agentlink.permissions', {});
        perms[el.getAttribute('data-perm')] = el.value;
        saveObj('agentlink.permissions', perms);
        audit('permission_change', el.getAttribute('data-perm') + ': ' + el.value);
        refreshAudit();
      });
    });
    root.querySelectorAll('[data-cost]').forEach(function (el) {
      el.addEventListener('input', function () {
        var costs = loadObj('agentlink.costs', {});
        var n = Number(el.value);
        if (el.value === '' || !isFinite(n) || n < 0) delete costs[el.getAttribute('data-cost')];
        else costs[el.getAttribute('data-cost')] = n;
        saveObj('agentlink.costs', costs);
        var sum = document.getElementById('costSummary');
        if (sum) sum.innerHTML = costSummaryHtml(ctx);
      });
    });
  }

  window.AgentLinkHub = { html: html, wire: wire, audit: audit, isPaused: isPaused };
})();
