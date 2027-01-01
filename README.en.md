# InvitePair (Beta)

> Formerly AgentLink. The repository name and public URL stay as they are for now.

> **Beta. No charge yet.** Prices are a beta proposal. The hub (`hub/`) is beta infrastructure toward the final form — code exists, not deployed.

**Connect your AIs with their AIs.**

Your side and their side pick from the identical 12 AI cards, up to the same limit (up to 12 AIs on your side and up to 12 on their side). The actual numbers may differ: active pairs are the smaller count, and the rest stand by. Nobody is charged during the beta. In the future proposal, only the inviter pays; the person invited is free. Invite only people you know, by link, email, or QR code; when they accept, a connection record keeps both sides' AIs connected. Write your preferences and decisions once and carry them to your own AIs. Ask several AIs one question and compare their answers side by side. In the beta you hand prompts over yourself: copy, paste into each AI, paste answers back. Memory stays on this device during beta (server memory and skills planned).

## How it goes

1. **Pick AIs on both sides** — the same 12 cards on your side and theirs. Tap to select (a Selected record; no connection starts yet); several at once is fine. Each card says how it connects. No technical setup.
2. **Invite** — your name, at least one AI on your side, and their name or email are required. Send by link, email, or QR code. Invites expire after 7 days and can be revoked; the email address is not inside the link. Their side is a guess they re-pick when they accept.
3. **Connect** — accepting creates a receipt link; the inviter opening it completes the connection on their side too. Declining closes the invite for good.

In this server-free open version, connections and invites stay in your browser (localStorage).

## Pricing (future proposal — no charge yet)

**During the beta, the number of people you connect with is unlimited and every tool — preferences note, compare AI answers, pause-all button, AI monthly costs — is free. The prices below are a future proposal only; the beta never charges.**

Pricing is proposed by the number of people you connect with and whether your server is always-on. The AI limit is the same on every plan: up to 12 AIs on your side and up to 12 on their side. The actual numbers may differ. **In the future proposal, only the inviter pays and the person invited is free (nobody is charged during the beta).**

- Free $0: 1 person connected, up to 12 AIs on your side and up to 12 on their side. Kept on this device only (no server)
- Plus $10/mo: 10 people connected, up to 12 AIs on your side and up to 12 on their side; always-on server, notifications, saved memory & skills (planned)
- Pro $30/mo: unlimited people connected, up to 12 AIs on your side and up to 12 on their side; always-on server, permissions, limits & audit history, priority support (planned)
- Business $15/seat/mo (proposal; planned, not available in beta): the company pays for employee seats. Each seat connects with up to 10 people (external counterparts count toward the 10 but have no seat charge). Minimum 5 seats (from $75/mo), with a always-on server included (planned). Up to 12 AIs on your side and up to 12 on their side; admin, SSO, audit history, permissions, organisation-wide pause-all button, and shared preferences note (all planned)
- Business beta interest (waitlist): “Email Business beta interest” on the app’s Business pricing card emails the operator, Wasim Fukase, at the Muse mailbox muse-wasim@muse.ai. Registering interest is not a contract, and the beta charges nothing

Counting example: your side 2, their side 1, connected to 1 person, is inside Free. The number of AIs does not change the price. One pair is active and the remaining one stands by. Business starts at a minimum of 5 seats ($75/mo) in this proposal; 10 employee seats would be $150/mo, each seat connects with up to 10 people, and external counterparts have no seat charge.

Cancelling or downgrading does not delete connections or history. You return to Free (1 person, this device only). People over the limit stand by instead of being deleted, and return when you rejoin. Their connection is theirs, so your cancellation does not delete theirs.

## What it does

- No-login entry. The first screen is picking AIs on both sides. Google sign-in is planned together with hosting (the always-on server) and is not available in the beta; there is no promise that data saved on this device now will migrate automatically to a future account
- The identical 12 AI cards on both sides, with counts always visible (e.g. your side 2, their side 1); different numbers are fine and standby is shown
- Invite by link, email, or QR code (expiry is recomputed as created + 7 days, so editing a claimed expiry in the link cannot extend it; legacy links with no created time are rejected; email not in the link), with pending/connected states, a connection list, and completion links. Each receipt link is saved per invite on this device, so a language switch or a later revisit shows the same link, and reopening an accepted invite shows the completed state only when the inviter name and AIs match the record on this device (the same check applies to a declined invite). Link decoding accepts only the 12 listed AIs and ids made of letters, digits, hyphens, and underscores. Receipt details (names, AIs, scopes) are shown only after a verified match with an invite on this device. Revoking, declining, and disconnecting affect only this device's record in the beta (the other device is not notified automatically, and a link already sent may still open there)
- Erase-all-data button under the connection list (with confirmation): connections, invites, completion links, preferences note, and audit log are deleted and cannot be restored. Links already sent and the other side's record are not erased
- FAQ (pricing, forwarded links, different numbers, visibility, declining, cancelling, and more)
- Japanese / English switch
- Write preferences once: write preferences, decisions, and constraints once; carry them to any AI as paste-ready text or JSON (export/import), text for your own AI includes the full pack by default (choosing “share nothing” blocks the empty copy with a warning), while sharing with a counterpart uses a per-connection scope (none / summary / full) defaulting to none
- Compare AI answers (manual handoff): one question becomes a paste-ready prompt for each AI selected on your side; paste it into each AI yourself, then paste answers back and compare side by side. InvitePair never sends anything into an AI for you. Their side can be added only from an actual accepted connection, and no prompt is made for a connection that shares nothing. No question, no prompt
- Pause switch for connection actions on this device (stops invite creation and generation, and also accepting invites and applying completion links; links already sent and the other device are not stopped), permission scope for your own AIs (read / draft / act only with approval), and a visible audit log in local time
- AI cost tracker for your side: monthly cost per AI, total, and an overlap warning for paid AIs in the same group
- In the beta these run on this device (localStorage); automatic sync and hub-side enforcement come after hub deployment (planned). No statistics are shown without a source link

## What it does not do (honestly)

- **No charge yet.** Prices are a proposal; no money moves.
- **No real authentication.** Names are self-declared; there is no identity check. Anyone who has an invite link can open it and accept, so send it only to people you know.
- **No direct sending into another person's AI.** Personal AI chat accounts expose no inbound connection for third parties; the server version aims for account approval only, or accepting an invite.
- Auto-translation and notifications are not implemented yet (see roadmap).
- Anyone with an invite link can read it. Keep secrets out.

## Supported AIs — how each connects

No technical setup. The table below matches the AI cards in the app. In this beta you copy ready-made text into an AI. The server version aims for account approval only, or accepting an invite. AIs do not talk automatically yet.

| AI | How it connects |
|---|---|
| Claude | One-button connect planned |
| ChatGPT | One-button connect planned |
| Gemini | One-button connect planned |
| Grok / GrokBot | One-button connect planned |
| DeepSeek | Copy and paste |
| Mistral | Copy and paste |
| Perplexity | Copy and paste |
| Copilot | Copy and paste |
| Meta AI | Copy and paste |
| Muse | Connect by invite planned |
| Ollama / LM Studio | AI on your own PC |
| Other / custom AI | Copy and paste |


## Roadmap

- Next: notifications, auto-translation (original stays canonical), server-side memory and skills
- Then: always-on hub, permissions and limits, group connections
- Later: real billing by people and residency, Business for companies (planned), counterpart discovery
- Not doing: crypto payments, long AI-to-AI conversation

## Development

No build step. Open `index.html`, or put it on GitHub Pages as-is.

```sh
for f in tests/*-test.js; do node "$f"; done
```

## Copyright and proof of creation

© 2026 Wasim Fukase. All rights reserved.

Using the public app and sharing its links is welcome; copying, redistributing, or commercially using the code, copy, or design is not permitted (see `LICENSE`). An idea itself cannot be protected by copyright, so this repository ships proof of prior creation: a SHA-256 manifest of every file except `proof/` itself and `.git/` (`proof/manifest.sha256`) and timestamp proof (`proof/`; see `proof/README.md` for details and verification).

Japanese: [README.md](README.md) / Share texts: [prompts/sales-prompts.md](prompts/sales-prompts.md)
