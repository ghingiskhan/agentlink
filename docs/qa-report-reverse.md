# QA Report — User-reverse product spec (beta, unpublished)

Criteria from workspace/agentlink-user-reverse-product.md §11-12. Doubt = FAIL.

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | No job wording user-facing | PASS | grep app.js index.html README.md README.en.md prompts/sales-prompts.md exit=1 (0 hits); tests/copy-symmetry-test.js + reverse-product-test.js |
| 2 | Symmetric same number/limit visible | PASS | screenshots qa-reverse/home-390.png, accept-390.png (3/12 ⇄ 3/12), home/accept 360; single LIMIT=12 |
| 3 | Inviter pays, invitee free in hero/pricing/accept first line | PASS | hero payerLine, pricingNote, accept freeFirst JA+EN; reverse-product-test counts |
| 4 | Pricing Free 1 conn 3⇄3 / Plus $10 10 conn 10⇄10 / Pro $30 unlimited 30⇄30, pair notation, no per-AI extra | PASS | app.js plans JA+EN, README JA+EN; old 6/50/200 + extra-AI removed (test) |
| 5 | Beta no-charge + honest real-connection limits | PASS | betaBadge/priceStrip/footLimits unchanged |
| 6 | Decline equal to accept | PASS | .actions.equal flex:1 both buttons |
| 7 | Visible scope before accept + scope choice recorded | PASS | inviteScope (who, counts, visible name/AIs/note, memory not visible, disconnect anytime); scopeChoice select saved localStorage |
| 8 | Next steps after connect | PASS | nextStepsT/nextSteps shown on accept |
| 9 | Monthly hub activity frame, no fake numbers | PASS | monthlyT/monthlyBody in pricing section |
| 10 | Downgrade not delete, counterpart unaffected | PASS | downgradeNote pricing JA+EN + README |

Tests: all tests/*-test.js pass including new reverse-product-test.js.
Screenshots: docs/screenshots/qa-reverse/{home,pricing,accept}-{390,360}.png (EN headless; JA copy verified by test/grep).
Not published. Proof manifest stale — regenerate before publish.
