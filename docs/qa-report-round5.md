# QA report — Round 5 fixes (2027-01-01, not published)

| # | Item | Result | Evidence |
|---|---|---|---|
| A | hub/README stale claims removed/rewritten as planned: no `hubUrl`/`hubToken` web-app integration claim (the public beta sends nothing to the hub; web–hub integration is planned after hub deployment), no 5% fee anywhere in hub/README; Stripe Connect marked planned/not deployed, fee rate undecided, not connected to the current people-and-residency pricing proposal; closing price line is Plus $10/mo, Pro $30/mo, Business $15/seat/mo as a future, undecided proposal; beta charges nothing | PASS | tests/round5-test.js; grep `hubUrl\|hubToken\|5%` in hub/README.md = 0 |
| B | Muse + Other/custom AI cards planned-qualified in app (JA/EN, path label and description: planned after hub deployment, not connected / guidance only in the beta) and in both README path tables, matching the card labels | PASS | round5-test.js; screenshots/round5/cards-ja-390.png |
| C | Proof manifest regenerated over all files (159 entries: every file except `proof/` itself, which cannot hash itself, and `.git/`), `sha256sum -c` clean; previous manifest archived as `proof/manifest-v2.sha256` with its `.ots`/`.ots.b64` (v1 archive kept); new manifest stamped with OpenTimestamps (`proof/manifest.sha256.ots`, calendar-pending until `ots upgrade` confirms it in Bitcoin) and `.ots.b64` regenerated; proof/README and both main READMEs state the exclusions and pending status accurately | PASS | round5-test.js manifest walk + hash check; `sha256sum -c proof/manifest.sha256`; `ots info proof/manifest.sha256.ots` |
| D | FAQ prices wording: FAQ sits below pricing, so "下の料金 / prices below" in the FAQ became "上の料金 / prices above" (JA/EN); the pricing section itself still correctly says prices below | PASS | round5-test.js; screenshots/round5/faq-ja-390.png (opened FAQ items visually inspected) |
| E | README Pro line now includes priority support (planned), matching the app Pro card (JA 優先サポート（予定） / EN priority support (planned)) | PASS | round5-test.js; screenshots/round5/pricing-ja-390.png |
| F | Payer future-proposal qualifier in FAQ first item and cost-tracker note (JA/EN): invited person free and inviter pays only in the future proposal; beta charges nobody | PASS | round5-test.js; screenshots/round5/faq-ja-390.png, cost-ja-390.png |
| G | Contrast: hero eyebrow and beta line `#bcd0ff` → `#dbe4ff` on blue `#003cff`, 4.40:1 → 5.36:1 (WCAG AA for normal text) | PASS | round5-test.js computed ratio; screenshots/round5/home-ja-390.png, home-ja-360.png, home-en-390.png (visually inspected) |

All tests: `for f in tests/*-test.js; do node "$f"; done` — 14 files pass
(includes new tests/round5-test.js, which also walks the tree and
verifies every manifest hash).
Browser: headless Chromium via CDP, 390px (scrollWidth=390, no
horizontal overflow) and 360px home; screenshots in
docs/screenshots/round5/ (7 files: home JA 390/360, home EN 390,
pricing, FAQ opened, cards, cost tracker).
Grep criteria zero: `hubUrl|hubToken|5%` in hub/README.md;
`#bcd0ff` in style.css; prices-below wording inside the FAQ;
unqualified payer wording in FAQ/cost tracker.
Not published; no deploy performed. The only external send was the
OpenTimestamps calendar submission of the manifest hash (no file
contents), as in previous rounds.
