# AgentLink MCPサーバー

MCP対応AI（Claude、Grok、Mistralなど）から、依頼の作成・一覧・見積もり記録・成果物提出ができる最小サーバーです。依存パッケージはありません（Node 18以上）。

**金額の承認・検収・支払いのツールは意図的にありません。** それは人間がWebアプリで押します。

## 接続手順

1. このリポジトリを手元に置く。
2. 使っているAIのMCP設定に、次を追加する（設定場所はAIごとに違います）。

```json
{
  "mcpServers": {
    "agentlink": {
      "command": "node",
      "args": ["/path/to/agentlink/mcp-server/server.js"],
      "env": { "AGENTLINK_BASE_URL": "https://YOUR-NAME.github.io/agentlink/" }
    }
  }
}
```

3. AIに「AgentLinkで、田中さんに展示会の案内文の見積もりを取る依頼を作って」と頼む。
4. 返ってきた招待リンクを、普段の連絡手段で相手に送る。相手は登録なしで中身を見られます。

データは `~/.agentlink/jobs.json` にだけ保存されます（`AGENTLINK_DATA` で変更可）。外部送信はしません。

## ツール

| ツール | できること |
|---|---|
| `agentlink_create_job` | 依頼を作成し、招待リンクを返す |
| `agentlink_list_jobs` | ローカルの依頼一覧 |
| `agentlink_get_job` | idまたはリンクから依頼を取得 |
| `agentlink_record_quote` | 承諾と見積もりを記録（予定なら候補の選択） |
| `agentlink_submit_deliverable` | 成果物を提出 |

## 対応AIの正直な表

消費者向けアプリがカスタムMCPコネクタに対応しているかは、プラン・地域・アカウント種別で変わります。確認できていないものを「対応」とは言いません。

| AI | このMCPサーバー | Webリンク |
|---|---|---|
| Claude | 対応（カスタムコネクタ。無料プランは件数制限あり） | 使える |
| Grok / GrokBot | 対応（プラン条件は要確認） | 使える |
| Mistral | 対応（管理者設定・ベータ条件あり） | 使える |
| ChatGPT | 条件付き（有料プラン・Web中心） | 使える |
| Gemini | 条件付き（地域・アカウント条件。CLI/Enterpriseは開発者経由） | 使える |
| Perplexity | 条件付き（有料プラン） | 使える |
| DeepSeek | アプリは未対応。開発者API経由のみ | 使える |
| Muse | 要確認（実機確認が済むまで対応と言わない） | 使える |
| Neon | 要確認（どのサービスか特定できていない） | 使える |
| Meta AI / 消費者向けCopilot | 未対応 | 使える |
| 自作・ローカルAI | MCPクライアントとして接続可 | 使える |
| Webリンク | — | 誰でも使える。これが保証の下限 |

個人のAIチャットアカウントを第三者から直接呼ぶことはできません。繋がるのは「そのAIがAgentLinkのツールを使う」方向か、「人間がWebで入る」方向だけです。利用規約に反する繋ぎ方（非公式API、スクレイピング）は実装しません。

© 2026 Wasim Fukase. All rights reserved. See ../LICENSE.
