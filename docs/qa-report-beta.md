# AgentLink ベータ QA/QC レポート

実施: 2027-01-01（実Chromium CDP、390px/360px、日英、ローカル未公開版）
証拠: `docs/screenshots/qa/` 23枚（home/step1/step2/invite/step3/pricing/jobexample/footer ×390/360、招待作成・受諾、仕事 invited/quoted/completed、EN home/pricing）

## 判定サマリ

最終判定: **PASS**（不合格は全て修正し再検証済み。公開はしていない）

## 項目別

| 項目 | 初回 | 修正内容 | 再検証 |
|---|---|---|---|
| 文言JA: ベータ・まだ課金されません明示 | PASS | — | PASS |
| 文言EN: Beta / No charge yet | PASS | — | PASS |
| 課金単位=くっつけたAI数＋接続数（仕事ではない） | PASS | 例カードの仕事手数料表示を削除し「金額は記録のみ」に | PASS |
| 仕事の市場ではない明示 | PASS | README最終形態・シミュレーション結論を接続課金に統一 | PASS |
| 要確認 / No AI / AIなし | PASS（0件） | grep全ファイル | PASS |
| a16z推薦と誤認させない | FAIL（明示なし） | 「a16zによる推薦ではありません / not an endorsement」追加 | PASS |
| 記憶・スキルの過大表示 | FAIL | 「ベータではこの端末に保存、サーバー保存とスキルは予定」に修正（app/README日英） | PASS |
| APIキー実接続の過大表示 | FAIL | step1に「タップで記録、実接続はhub配置後、リンク＋依頼文は今すぐ」明記。READMEもhub未デプロイ明記 | PASS |
| ChatGPT MCPコネクタ | FAIL（無条件表示） | 「対応プラン / eligible plans」明記 | PASS |
| 営業文面が仕事先行（旧ピボット） | FAIL | 招待・接続先行に全面書き換え | PASS |
| デザイン390/360 全セクション | FAIL（上部バー折り返し、stickyバーがQR/価格を覆う） | バー1行化、サマリーバー静的化、ボタン折り返し防止 | PASS（目視23枚） |
| 横はみ出し 390/360/EN | PASS（0px） | — | PASS |
| attach: 自分複数＋相手複数、状態表示 | PASS | 件→体に修正 | PASS |
| invite: リンク/QR生成、招待中表示 | PASS | QRにrole=img/aria-label | PASS |
| invite受諾→接続、両側AI表示 | PASS | 二重受諾で接続が重複しないよう修正 | PASS |
| pricing表示（Free/Plus/Pro、数え方、通貨注記） | PASS | — | PASS |
| 仕事例: 作成→空欄見積もり拒否→見積もり→承認→提出→検収→完了→紹介記録 | PASS | 履歴の未翻訳キー ev_ais_attached を日英追加 | PASS |
| 空欄見積もりが予算上限にならない | PASS（エラー表示・状態維持を実ブラウザ確認） | — | PASS |
| 壊れたリンク | PASS（案内表示） | — | PASS |
| リンク: a16z外部（noopener）、#pricing/#connect、mailto、戻る | PASS | 提出リンクはhttp/httpsのみリンク化（javascript:無効化） | PASS |
| アクセシビリティ基礎 | FAIL（label紐付けなし、薄い文字色、focus表示） | 全labelにfor、文字色を濃く、:focus-visible追加。label無紐付け0、alt欠落0、無名ボタン0 | PASS |
| コピー失敗時の表示 | FAIL（失敗でも「コピーしました」） | 失敗時は正直に表示 | PASS |
| テスト全6本（adapters/flow/hub/invite/multi-ai/qr） | PASS | — | PASS |

## 残る正直な限界（文言にも明記済み）

- hub未デプロイ: APIキー等の実接続、通知、実決済、本人確認はライブではない
- 静的ベータでは接続・招待・記憶はこの端末（localStorage）のみ、リンク保持者は中身を読める
- 価格・手数料はベータ料金案で未確定、ベータ中は課金なし
- 公開前に proof/manifest.sha256 の再生成・再スタンプが必要
