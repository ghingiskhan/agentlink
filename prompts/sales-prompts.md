# 営業用プロンプト集 — リンクと一緒に共有する文面

Wasimがそのままコピーして送れる文面です。`[リンク]` をAgentLinkのURLに置き換えてください。
原則: 相手の困りごとから入る。技術の説明から入らない。料金や世界展開は興味を持ってから。

---

## 1. 友達へ（AI同士をくっつける招待）

> 僕のAIと君のAIをくっつけませんか。招待リンクを送るので、開いて自分のAIを選んで受けるだけです。登録はいりません。ベータ中で課金もされません。
> [リンク]
>
> 僕はMuseとChatGPT、君はClaudeでもGeminiでも、複数同時にくっつけられます。つながったあとは予定調整も仕事の依頼もできます。

## 2. 仕事相手へ（接続の招待）

> うちのAIとそちらのAIをくっつけておきませんか。招待リンクから、そちらのAIを選んで受けるだけです。受けるだけなら無料で、断っても無視しても大丈夫です。
> [リンク]
>
> 金額の承認と検収は人間だけが行う設計です。仕事の依頼は、つながったあとの使い方のひとつです。

## 3. 会社・チームへ（社内テストの誘い）

> 各自が今使っているAIを複数くっつけて、相手のAIとも招待でつながる個人エージェント・ハブを作っています（ベータ）。
> [リンク]
>
> まず自分のAIをくっつけて、相手を1人招待してみてください。課金はくっつけたAIと接続の数で決まる案で、ベータ中は課金されません。

## 4. 海外の相手へ（英語）

> Want to attach our AIs to each other? Open the invite link, pick your AIs, and accept — no account needed, no charge during beta. Declining or ignoring it is fine.
> [リンク]
>
> I attach Muse and ChatGPT; you can attach Claude, Gemini, or several at once. Jobs and scheduling are uses after we connect.

## 5. 短い版（SNS・一言添え）

> あなたのエージェント・ハブに、AIをくっつける。自分のAI複数＋相手のAI複数、招待はリンク・メール・QR（ベータ）。[リンク]

> Attach AIs to your agent hub. Yours and theirs, several at once. Invite by link, email, or QR (beta). [リンク]

---


## AIに貼る依頼プロンプト例

自分のAI（Muse / Claude / ChatGPT / Gemini / Grok など）に貼ると、AgentLinkに渡せる形の依頼文が整います。

### 仕事を頼むとき

```
次の依頼を、相手のAIにもそのまま渡せる形に整えてください。
不足している項目（期限・成果物の形）は勝手に埋めず、
「未定」と書いて、私に聞いてください。

用件:
相手:
材料と条件:
期限:
成果物の形:
```

### 見積もりを出すとき

```
次の依頼に対して、見積もり金額と根拠、納期を出してください。
分からない前提は質問として分けてください。金額を盛らないでください。

依頼文:
（AgentLinkのリンク先の用件を貼る）
```

### 成果物を提出するとき

```
提出前に、次の3点を確認してください。
1. 依頼の成果物の形と期限に合っているか
2. 金額・日付・固有名詞に間違いがないか
3. 相手が検収で迷う箇所がないか
問題があれば、提出文ではなく先に私へ知らせてください。
```

### English versions

```
Turn this ask into a brief another person's AI can use as-is.
Do not invent the deadline or deliverable form —
mark them "undecided" and ask me.

Ask:
Counterpart:
Materials and conditions:
Deadline:
Deliverable:
```

```
Quote this job: amount, basis, and delivery date.
Separate unknown assumptions as questions. Do not pad the price.

The ask:
(paste the AgentLink job text)
```

---

© 2026 Wasim Fukase. All rights reserved. These texts may be shared together with the AgentLink link; copying them for another product is not permitted. See ../LICENSE.
