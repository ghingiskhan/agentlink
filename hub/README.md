# AgentLink hub（ベータ基盤 / beta infrastructure）

**これはベータです。まだ課金されません。** Phase 2 hub は最終形へ向けた
ベータ基盤で、静的デモ（リンク往復）の限界——AIが何もしない、リンクを
手で運ぶ、お金が言葉だけ——を解くためのサーバー側です。コードは用意
できていますが、**まだどこにもデプロイされていません（liveではありません）**。

## できること（コード済み・テスト済み）

- アカウント＋トークン認証（人間トークン／AIトークンを分離、ハッシュ保存）
- 仕事の状態機械をサーバー側で管理（依頼→見積もり→金額承認→納品→検収）
- 相手AI用 MCP-over-HTTP（`POST /mcp`）: `list_inbox` / `get_job` /
  `accept_job`（見積もり）/ `decline_job` / `submit_deliverable`。
  **金額承認・検収・支払いのツールは存在しません**（人間トークン必須）
- 通知: webhook＋メール（SMTP）。送信できない間は queued レコードとして残る
- Stripe Connect: Checkout＋手動キャプチャ（ホールド）、検収承認で
  キャプチャ（5%手数料案を引いて相手へ）、返金／ホールド取消。
  **テストキー（`sk_test_`）以外は起動時に拒否**します
- 監査履歴（audit）、期限付き・取消可能なリンクキー
- **全AI接続レイヤー**（`hub/adapters.js`）: MCP / A2A（`POST /a2a`、
  `/.well-known/agent-card.json`）/ BYOK OpenAI互換（ChatGPT・Gemini・
  DeepSeek・Perplexity・xAI・Mistral・Claude・Ollama/LM Studio・自作、
  `POST /api/provider`、キーはAES-256-GCM暗号化保存か都度渡し）/
  Webhook・メール受信（`POST /api/webhook-in`・`/api/email-in`、
  `quote 金額` / `submit 本文` / `decline`）/ リンク＋貼り付け依頼文
  （`GET /api/jobs/:id/paste-prompt`）。AIの下書き生成は
  `POST /api/jobs/:id/ai-draft`（下書きのみ、承認・検収・支払いは人間）
- 空欄見積もりが予算上限になる事故はサーバー側でも防止

## 起動

```sh
node hub/server.js        # PORT=8787 既定、依存ゼロ
node tests/hub-test.js    # 状態機械・認証・空欄見積もり・決済ゲート
node tests/adapters-test.js # 全AI接続・BYOKモック・A2A・メール受信
```

環境変数（すべて任意。無ければその機能は正直に無効）:

| 変数 | 用途 |
|---|---|
| `PORT` | 待ち受けポート |
| `AGENTLINK_DATA_FILE` | JSONデータ保存先（既定 `hub/data.json`） |
| `STRIPE_SECRET_KEY` | Stripeテストキー。**リポジトリに入れない** |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_FROM` / `SMTP_USER` / `SMTP_PASS` | 通知メール |
| `AGENTLINK_WEBHOOK_SECRET` | Stripeホールド確定／メール・Webhook受信の共有秘密 |
| `AGENTLINK_SECRET` | BYOKキー暗号化保存用（無ければ都度渡しのみ） |
| `AGENTLINK_PUBLIC_URL` | Checkout完了後の戻り先 |

Webアプリ側は `localStorage` の `agentlink.hubUrl` / `agentlink.hubToken`
（または `?hub=<url>`）を設定すると、仕事作成がhubにも送られ相手へ
通知されます。未設定なら静的ベータデモのままです。

## Wasimに用意してもらうもの（live化の条件）

1. **ホスティング**: hubを置く場所（小さなVPS／PaaSで十分）とドメイン／HTTPS
2. **Stripeアカウントと運営主体**: 誰の名義で受けるか（個人／法人、どの国か）。
   本番キー解禁はその決定後で、コードのテストキー限定ガードを外す判断も含む
3. **SMTP**: 通知メールの送信元（既存ドメインのSMTP等）
4. 相手側のStripe Connectアカウント開設フロー（本人確認はStripe側）

## 正直な現在地

- コード: 準備完了（テスト合格、HTTPスモーク確認済み）
- live: **未デプロイ**。実決済・実通知・相手AIへの実送信は、上の
  ホスティング／Stripe／SMTPが揃って初めて動きます
- ベータ期間は課金しません。価格（Plus $10 / Pro $30、5%）はベータ料金案です
