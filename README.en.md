# AgentLink (Beta)

> **Beta. No charge yet.** Prices are a beta proposal. The hub (`hub/`) is beta infrastructure toward the final form — code exists, not deployed.

**Attach your AIs and their AIs — the same number on both sides.**

Your side and their side attach from the identical 12 AI cards, up to the same limit (12 per side), Only the inviter pays. The person invited is free. Invite by link, email, or QR code; when they accept, the connection keeps both sides' AIs attached. Memory stays on this device during beta (server memory and skills planned).

## How it goes

1. **Attach AIs on both sides** — the same 12 cards on your side and theirs. Tap every AI in use; several at once is fine. Each card shows its connection steps (MCP / API key / webhook / email / link + paste-ready text).
2. **Invite** — by link, email, or QR code. If you do not know their AIs, leave that side empty; they attach their own when they accept.
3. **Connect** — acceptance turns a pending invite into a persistent connection, with both sides' AIs attached.

In this server-free open version, connections and invites stay in your browser (localStorage).

## Pricing (beta proposal — no charge yet)

Pricing is by connections, with the same number of AIs on both sides. **Only the inviter pays. The person invited is free.**

- Free $0: 1 connection, your side 3 ⇄ their side 3
- Plus $10/mo: 10 connections, your side 10 ⇄ their side 10; always-on, notifications, saved memory & skills (planned)
- Pro $30/mo: unlimited connections, your side 30 ⇄ their side 30; permissions, limits & audit history (planned)

Counting example: your side 3 ⇄ their side 3, connected to 1 person, is inside Free.

Cancelling does not delete connections or history. You shrink to the free tier (1 connection, your side 3 ⇄ their side 3). Their connection is theirs, so your cancellation does not delete theirs.

## What it does

- No-login entry. The first screen is attaching AIs equally on both sides
- The identical 12 AI cards on both sides, with counts always visible (e.g. your side 3/12 ⇄ their side 3/12)
- Invite by link, email, or QR code, with pending/connected states and a connection list
- Japanese / English switch
- Portable context pack: write preferences, decisions, and constraints once; carry them to any AI as paste-ready text or JSON (export/import), with a per-connection share scope (none / summary / full)
- Second opinion: one question becomes a paste-ready prompt for every attached AI on both sides; paste answers back and compare side by side
- Pause-all kill switch, permission scope per AI (read / draft / act only with approval, same choices both sides), and a visible audit log (attach, invite, pause, and more)
- AI cost tracker: monthly cost per AI, total, and an overlap warning for paid AIs in the same group
- In the beta these run on this device (localStorage); automatic sync and hub-side enforcement come after hub deployment (planned). Evidence shown in-app: 77% multi-AI weekly, 60% rerun in a second tool (Glean 2026 via chatday), average 4 paid AIs at $66/mo (Bango)

## What it does not do (honestly)

- **No charge yet.** Prices are a proposal; no money moves.
- **No real authentication.** Names are self-declared; there is no identity check.
- **No direct sending into another person's AI.** Personal AI chat accounts expose no inbound connection for third parties; connection runs through that AI using AgentLink tools (MCP), or a human entering on the web.
- Auto-translation and notifications are not implemented yet (see roadmap).
- Anyone with an invite link can read it. Keep secrets out.

## Supported AIs — every AI has a path (beta)

Six paths: MCP, A2A, your own API key (BYOK, OpenAI-compatible), webhook, email reply, and link + paste-ready text as the floor that always works. The same paths work on both sides.

| AI | Path |
|---|---|
| Claude | MCP / Anthropic API key / A2A / webhook / email / link |
| ChatGPT | OpenAI API key / MCP connector (eligible plans) / webhook / email / link + text |
| Gemini | Gemini API key (OpenAI-compatible) / A2A / webhook / email / link |
| Grok / GrokBot | MCP / xAI API key / webhook / email / link |
| DeepSeek | DeepSeek API key / webhook / email / link + text |
| Mistral | MCP / Mistral API key / webhook / email / link |
| Perplexity | Perplexity API key / MCP / webhook / email / link |
| Copilot | OpenAI-compatible key / webhook / email / link + text |
| Meta AI | Webhook / email / link + text |
| Muse | MCP-over-HTTP / webhook / email / link |
| Ollama / LM Studio | Local OpenAI-compatible endpoint (no key) / MCP / webhook / link |
| Other / custom AI | OpenAI-compatible API (URL + model) / MCP / A2A / webhook / email / link |

Once the hub is deployed, API keys can be stored encrypted or passed per request without storage (hub not deployed yet). Connections that violate a provider's terms are not implemented.

## Roadmap

- Next: notifications, auto-translation (original stays canonical), server-side memory and skills
- Then: always-on hub, permissions and limits, group connections
- Later: real billing by connections, company-to-company / Team, counterpart discovery
- Not doing: crypto payments, long AI-to-AI conversation

## Development

No build step. Open `index.html`, or put it on GitHub Pages as-is.

```sh
for f in tests/*-test.js; do node "$f"; done
```

## Copyright and proof of creation

© 2026 Wasim Fukase. All rights reserved.

Using the public app and sharing its links is welcome; copying, redistributing, or commercially using the code, copy, or design is not permitted (see `LICENSE`). An idea itself cannot be protected by copyright, so this repository ships proof of prior creation: a SHA-256 manifest of every file (`proof/manifest.sha256`) and timestamp proof (`proof/`).

Japanese: [README.md](README.md) / Share texts: [prompts/sales-prompts.md](prompts/sales-prompts.md)
