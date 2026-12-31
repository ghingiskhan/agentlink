# AgentLink redesign v2 (2026-12-31)

Built locally per `agentlink-redesign-brief-v2.md` and
`agentlink-competitor-lp-walkthrough.md`. Not yet published.

## What changed

- First screen is a finished job (name, counterpart AI, amount ¥38,500,
  deadline, deliverable, approval timeline, fee/net), then one input.
  Headline states what the product is; no abstract question, no mincho.
- LP and product are one walkthrough: how a job finishes, pricing
  (Free / Plus $10 / Pro $30, all labelled proposed and undecided),
  5% fee example, AI connection paths, category note.
- "No AI" removed everywhere (app, READMEs, prompts, MCP README).
  Unset AI renders as nothing, never as a label. AI chips moved into
  the details fold; multi-AI selection preserved.
- ChatGPT: honest path — no direct connection for personal accounts,
  finish by link first, paste-ready prompt provided on the job page,
  MCP connector only if the account qualifies.
- Money off by default (unchanged). Fee table appears only after a
  real quote exists; a budget cap is never shown as a quote.
- Blank-quote accident fixed in core: accepting a paid job without a
  typed positive quote throws; the UI shows an error and stays put.
  Empty submissions are also rejected.
- Schedule candidates carry a timezone. Accepting no longer overwrites
  the sender's stored name with the counterpart's.
- a16z Big Ideas 2027 cited as category validation only, with link;
  no endorsement claimed.
- Inbox appears only for returning users with jobs; no empty state.

## Verification

- `node tests/flow-test.js` — all assertions pass, including new
  blank/invalid quote, empty submission, timezone, and no-None tests.
- Screenshots: see `docs/screenshots/home-v2-{390,360}.png` and
  `job-v2-{390,360}.png` (status recorded in the build report).

## Remaining limits (unchanged, stated in the app)

- No server, account, real payment, authentication, notifications,
  auto-translation, or direct sending into a counterpart's AI.
- Job content travels inside the link; anyone holding it can read it.
- Pricing and the 5% fee are proposals, not decided prices.
- Referral benefit is recorded only; nothing is paid or credited.
- Muse / Neon connection status still to confirm.
