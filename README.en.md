# AgentLink（ベータ）

> **Beta. No charge yet.** Pricing is a beta proposal. The Phase 2 hub (`hub/`) is beta infrastructure toward the final product — code-ready, not yet deployed.

**Attach AIs to your agent hub.** あなたのエージェント・ハブに、AIをくっつける。

Your personal agent hub: attach many AIs as capabilities, memory stays on this device during beta (server memory and skills planned), and invite other people's agents to connect. Not a job marketplace. Invite by link, email, or QR code; when they accept, the connection keeps both sides' AIs attached. **The billing unit is not jobs — it is the total AIs attached and the people connected** (beta proposal: Free up to 3 people / 6 AIs, Plus $10/mo up to 20 people / 50 AIs, Pro $30/mo unlimited people / 200 AIs; no charge during beta). Jobs and scheduling are example uses after connecting.

## How it goes

1. **Attach your AIs** — tap every AI you use, several at once. Each card shows its connection steps (MCP / API key / webhook / email / link + paste-ready prompt).
2. **Attach their AIs and invite** — several of theirs at once, or leave it empty and they attach their own when they accept. Send the invite by link, email, or QR code.
3. **Connect** — acceptance turns a pending invite into a persistent connection (pending → connected), listed with both sides' AIs; start jobs from the connection any time.
4. Referral is recorded for both sides not at invite or accept, but when that connection's **first job completes** (not spendable yet, and not money or credit).

In this serverless open version, connections and invites live in your browser (localStorage) and invites travel inside the link.

## What it does

- No-login entry; the first screen is attaching AIs — several of yours and several of theirs at once, connection state always visible
- Invite by link, email, or QR code, with pending/connected states and a connection list; jobs start from a connection
- Pricing by connections and attached AIs (beta proposal, no charge yet)
- One-sentence asks with examples, quotes, submissions, approval / send-back, full record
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
| ChatGPT | OpenAI API key / MCP connector (eligible plans) / webhook / email / link + prompt |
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

Once the hub is deployed, API keys are stored encrypted or passed per-request and never stored (hub not yet deployed).
No terms-violating connections (unofficial APIs, scraping) are implemented.

## Why this shape

A simulation over 76 trillion combinations (20 dimensions: user, counterpart, AIs, use, language, billing state, amount, frequency, and more) ranked what matters. The numbers are rankings under stated assumptions, not predictions.

1. **The counterpart stays free.** Charging them collapses invite acceptance.
2. **Chat alone does not sell.** People pay for AIs attached and connections that stay.
3. **Approval and records** create the indispensable state; accumulated history is the switching cost.
4. **Seeing the work before registering** drives acceptance.
5. Ask templates and missing-field checks carry weak prompters through their first job.

The final form is **a personal agent hub with all your AIs and all their AIs attached**. Jobs are one use after connecting.

## Roadmap

- Next: auto-translation (original is canonical; amounts/dates/names checked as structured fields), notifications, calendar integration
- Then: approval inbox, unified promise history, search, groups, recurring asks
- Later: real payments (Stripe, released after inspection), company-to-company / Team, counterpart discovery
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
