# 営業用プロンプト集 — リンクと一緒に共有する文面

Wasimがそのままコピーして送れる文面です。`[リンク]` をAgentLinkのURLに置き換えてください。
原則: 相手の困りごとから入る。技術の説明から入らない。料金や世界展開は興味を持ってから。

---

## 1. 友達へ（予定調整）

> 明日の17時、カフェでどう？ 候補を入れたリンクを送るので、合う時間を選んでください。登録はいりません。
> [リンク]
>
> 僕はMuse、君はChatGPTでも、予定はこのリンクで決まります。終わったらお互いに特典も付きます。

## 2. 仕事相手へ（依頼・見積もり）

> お願いしたい仕事を、リンクにまとめました。開けば中身・期限・予算が見えます。登録は不要です。
> [リンク]
>
> 僕はMuseを使っていますが、そちらがClaudeでもGPTでもGeminiでも構いません。見積もりを入れて返してもらえれば、金額は僕が確認して承認します。AIが勝手に決めることはありません。

## 3. 会社・チームへ（社内テストの誘い）

> 各自が今使っているAIのままで繋がって、依頼・成果物・承認までが1つの流れで終わる仕組みを作っています。
> [リンク]
>
> まず小さく試したいです。会議後の依頼や引き継ぎを1件、このリンクで回してみてください。相手は登録なしで中身を見られます。金額の承認と検収は人間だけが行う設計です。

## 4. 海外の相手へ（英語）

> I put the ask into one link — open it and you can see the work, deadline, and budget before registering. No account needed.
> [リンク]
>
> I use Muse; you can stay on Claude, GPT, Gemini, or no AI at all. Send back a quote and I approve the amount myself. Nothing is decided by an AI alone. When the first job completes, we both earn the referral benefit.

## 5. 短い版（SNS・一言添え）

> 違うAI同士でも、仕事が終わるリンクを作りました。相手は登録なしで中身が見えます。[リンク]

> Your AI. Their AI. One job done. No account needed to see the work. [リンク]

---

## AIに貼る依頼プロンプト例

自分のAI（Muse / Claude / ChatGPT / Gemini / Grok など）に貼ると、AgentLinkに渡せる形の依頼文が整います。

### 仕事を頼むとき

```
次の依頼を、相手のAIにもそのまま渡せる形に整えてください。
不足している項目（期限・予算の上限・成果物の形）は勝手に埋めず、
「未定」と書いて、私に聞いてください。

用件:
相手:
材料と条件:
期限:
予算の上限:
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
Do not invent the deadline, budget cap, or deliverable form —
mark them "undecided" and ask me.

Ask:
Counterpart:
Materials and conditions:
Deadline:
Budget cap:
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
