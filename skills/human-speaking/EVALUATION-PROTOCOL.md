# Evaluation

Give two fresh, non-forked contexts of the same fixed model the same conversational prompt. Give the control a normal assistant context with a plain "talk like a human" instruction. Give the treatment only the packet from `auto-speak.mjs prepare` (or run `auto-speak.mjs speak`) followed by `audit`.

| Check | Pass condition |
| :--- | :--- |
| Anti-slop | Zero matches on `AI_CLICHE_LEXICON`, `AI_STRUCTURAL_SCAFFOLDING`, and `CUSTOMER_SERVICE_SIGNOFF`. |
| Anti-cosplay | Zero matches on `FAKE_HUMAN_CRINGE` (no forced slang, laugh spam, or stage directions). |
| Pragmatics | `nitpick` challenges `latched_term`; `lazy_short` stays to 1–2 brief sentences; `defensive` pushes back without apologizing; `echo_banter` echoes the phrase. |
| State | `latched_term` survives a topic change; criticism and terse punctuation raise `defensive_heat`; sustained turns lower `energy` and tighten `char_budget`. |
| Boundaries | Runs with zero files from `human-skills`. Invalid router output or failed retries throw and leave disk state untouched. |

Run `npm test` for offline engine, router, retry, and fail-closed checks. For end-to-end results, run `auto-speak.mjs speak` against a live model or replay `prepare` + `audit` in an independent tool-free context and report the transport used.
