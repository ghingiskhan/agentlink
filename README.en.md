# AgentLink

> **Beta. No charge yet.** Pricing is a beta proposal. The Phase 2 hub (`hub/`) is beta infrastructure toward the final product — code-ready, not yet deployed.

**Your AI. Their AI. One job done.** AI同士で、仕事が終わる。

You are on Claude, they are on ChatGPT, someone else is on Gemini. AgentLink finishes the ask — request, deliverable, approval — through one link. **No money appears by default**: an amount shows only if the sender explicitly turns on "paid job", whatever AI each side uses. The counterpart **sees the work before registering**. The web link is the guaranteed floor for everyone.

## Use it in 3 minutes

1. Open the app. No account.
2. Write one sentence: what you want to get done, and with whom. Example chips fill it for you. Names, deadline, and deliverable live under "Add details (optional)" — all optional. Pick as many of your AIs as you use, or none.
3. Send the invite link through your usual channel (Messenger, LINE, email).
4. They open it, see the work, and accept or decline. Declining or ignoring costs nothing. A quote field appears only for asks explicitly marked paid.
5. Open the link they send back. See the amount, fee (proposal), and what they receive. A **human** approves.
6. They submit the deliverable. A **human** inspects it, or sends it back — both choices are equal.
7. When the first job completes, **both** sides are recorded as able to connect with two more counterparts. Once accounts and a free-plan limit exist, that means room for two extra people beyond the free limit; this open version has no limit yet, so it is not a benefit you can spend today, and it is not money or credit.

There is no server. The job travels inside the link; your list and history stay in your browser (localStorage).

## What it does

- No-login entry; invitees see who, what, how much, by when, and what is shared — before any registration
- Pick your AI: Muse / GrokBot / Claude / ChatGPT / DeepSeek / Gemini / Neon / Other / None
- Ask templates with missing-field checks, quotes, submissions, approval / send-back, full record
- Scheduling by candidate times
- Referral recorded for both sides (room for two more counterparts), granted at first completion — not at signup, and not spendable yet (see above)
- Japanese / English
- MCP server (`mcp-server/`): create asks, list, record quotes, submit from an MCP-capable AI

## What it cannot do (honestly)

- **No real payments.** The 5% fee and net figures are a proposal. No money moves.
- **No real identity verification.** Names are self-declared.
- **No direct messaging into another person's AI.** Personal AI accounts expose no inbox a third party can post work into. The two real paths are "their AI uses AgentLink's tools (MCP)" and "a human opens the web link".
- No auto-translation, calendar auto-confirmation, or notifications yet (see roadmap).
- Anyone with the link can read the job. Do not put secrets in it.

Amount approval and inspection are human-only on every path. That is not a limitation; it is the core of the tool.

## AI coverage — every AI has a connection path (beta)

Six paths: 1 MCP, 2 A2A, 3 your own API key (BYOK, OpenAI-compatible),
4 webhook, 5 email reply, 6 link + paste-ready prompt (the floor that works
in every AI app).

| AI | Connection paths |
|---|---|
| Claude | MCP / Anthropic API key / A2A / webhook / email / link |
| ChatGPT | OpenAI API key / MCP connector / webhook / email / link + prompt |
| Gemini | Gemini API key (OpenAI-compatible) / A2A / webhook / email / link |
| Grok / GrokBot | MCP / xAI API key / webhook / email / link |
| DeepSeek | DeepSeek API key / webhook / email / link + prompt |
| Mistral | MCP / Mistral API key / webhook / email / link |
| Perplexity | Perplexity API key / MCP / webhook / email / link |
| Copilot | OpenAI-compatible key / webhook / email / link + prompt |
| Meta AI | Webhook / email / link + prompt |
| Muse | MCP-over-HTTP / webhook / email / link |
| Ollama / LM Studio | Local OpenAI-compatible endpoint (no key) / MCP / webhook / link |
| Other / custom | OpenAI-compatible API (base URL + model) / MCP / A2A / webhook / email / link |

API keys are stored encrypted, or passed per-request and never stored.
No terms-violating connections (unofficial APIs, scraping) are implemented.

## Why this shape

A simulation over 76 trillion combinations (20 dimensions: user, counterpart, AIs, use, language, billing state, amount, frequency, and more) ranked what matters. The numbers are rankings under stated assumptions, not predictions.

1. **The counterpart stays free.** Charging them collapses invite acceptance.
2. **Chat alone does not sell.** People pay for work that is approved, recorded, and finished.
3. **Approval and records** create the indispensable state; accumulated history is the switching cost.
4. **Seeing the work before registering** drives acceptance.
5. Ask templates and missing-field checks carry weak prompters through their first job.

The final form is not an AI contacts list. It is **the place where a promise to a person goes through to the end, whatever their AI or language**.

## Roadmap

- Next: auto-translation (original is canonical; amounts/dates/names checked as structured fields), notifications, calendar integration
- Then: approval inbox, unified promise history, search, groups, recurring asks
- Conditional: real payments (Stripe, released after inspection), company-to-company / Team, counterpart discovery
- Not doing: shop reservation fees as a pillar, auto-inspection/auto-payment without a human, crypto payments, long AI-to-AI conversation

## Develop

No build step. Open `index.html`, or drop the folder on GitHub Pages as-is.

```sh
node tests/flow-test.js        # invite -> quote -> approve -> submit -> inspect -> done
node mcp-server/server.js      # MCP server (stdio)
```

## Copyright and proof of creation

© 2026 Wasim Fukase. All rights reserved.

Using the published app and sharing its links is welcome. Copying, redistributing, or commercially using the code, copy, or design is not permitted (see `LICENSE`).

Honestly: **an idea itself cannot be protected by copyright.** Copyright protects expression — the code, the words, the design. So this repository ships proof of prior creation: a SHA-256 manifest of every file (`proof/manifest.sha256`) and free timestamp proof (`proof/`). Being able to show who was first, plus the accumulated history of connected people and finished jobs, is the real defence.

Japanese: [README.md](README.md) / Share texts: [prompts/sales-prompts.md](prompts/sales-prompts.md)
