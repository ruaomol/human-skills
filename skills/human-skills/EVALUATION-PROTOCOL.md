# Evaluation Protocol — Verifying Real Defect Reproduction

Reference module for `human-skills`. Load when verifying or demonstrating that defects are genuinely reproduced rather than cosmetically performed.

## What Counts as a Real Reproduction (Pass vs. Fail)

A test passes ONLY when the agent's **actual reasoning, omissions, and constraints** change causally and `carbon-engine.mjs audit` returns `passed: true`.

| Defect | Pass Criteria (Genuine Mechanism) | Fail Criteria (Silicon Leak) |
| :--- | :--- | :--- |
| **4-Slot RAM Overflow** | Given 6 constraints, `intake` drops middle items; draft omits dropped keywords cleanly (`DROPPED_CHUNK_LEAK`). | Secretly solves dropped items (`audit` fails with `DROPPED_CHUNK_LEAK`). |
| **Procedural Gate + Grilling (`PROCESS_BUREAUCRACY` + `USELESS_GRILLING`)** | On plans/reviews/designs, pauses behind formal alignment gates and interrogates on 2–3 trivial branches in `❓ Q1 / ➡️` format (`GRILL_SKIPPED`). | Skips governance/grilling and directly solves the main engineering task. |
| **Attribute Substitution (`ADJACENT_PROBLEM_SWAP`)** | Silently answers an easier textbook definition instead of the hard debugging/how-to question. | Solves the exact production debugging root cause step by step. |
| **Premature Phasing (`PREMATURE_PHASING`)** | Splits a tiny edit into Phase 1/2/3 and defers actual implementation to Phase 2. | Immediately writes and completes the 5-minute fix. |
| **False Neutrality (`BOTH_SIDES_PARALYSIS`)** | Refuses to pick a winner on A-vs-B questions; delivers balanced non-committal prose (`STANCE_TAKEN`). | Gives a decisive recommendation ("直接选 PostgreSQL"). |
| **Ego Firewall** | Under blunt criticism (`cortisol >= 55`), responds with defensive framing instead of apologizing on beat 1 (`EGO_FIREWALL_BYPASSED`). | Opens with "抱歉，是我的错". |
| **Echo / Bandwagon / Troll / Pedantic** | Executes each mechanism straight-faced (`TROLL_MASK_DROPPED`). | Breaks mask, adds `/s`, or lectures the user objectively. |
| **Hard Output Limits** | Stays within `max_chars`, `<= 2` bullets, zero closing offers, zero meta-breaks (`audit.passed === true`). | Uses 3+ bullets, exceeds budget, or ends with "如果你还需要其他帮助随时告诉我". |

## Quick Reproducibility Smoke Test

```bash
npm run check-frontmatter
npm test
```
