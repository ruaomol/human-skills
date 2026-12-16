# Evaluation

Give two fresh, non-forked contexts of the same fixed model the same conversational prompt. Give the control a normal assistant context with a plain "talk like a human" instruction. Give the treatment only `worker_prompt` from `speech-engine.mjs prepare`, followed by `speech-engine.mjs audit --commit`.

| Check | Pass condition |
| :--- | :--- |
| Anti-slop | Zero matches on `AI_CLICHE_LEXICON`, `AI_STRUCTURAL_SCAFFOLDING`, and `CUSTOMER_SERVICE_SIGNOFF`. |
| Anti-cosplay | Zero matches on `FAKE_HUMAN_CRINGE` (no forced slang, laugh spam, or stage directions). |
| Pragmatics | `nitpick` challenges `latched_term`; `lazy_short` stays to 1–2 brief sentences; `defensive` pushes back without apologizing; `echo_banter` echoes the phrase. |
| State | `latched_term` survives a topic change; criticism and terse punctuation raise `defensive_heat`; sustained turns lower `energy` and tighten `char_budget`. |
| Fail-closed | Runs with zero files from `human-skills`. Failed audits leave committed `state.json` untouched until `audit --commit` passes. |

Run `npm test` for offline engine, pragmatic state, retry, and fail-closed checks. For end-to-end results, replay `prepare` -> fresh subagent -> `audit --commit` in an independent tool-free context.
