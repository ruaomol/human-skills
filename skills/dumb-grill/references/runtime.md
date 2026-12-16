# Runtime

## Primary host-agent loop

Every round runs through the zero-dependency grill engine plus a fresh, non-forked subagent in the host harness:

1. `node scripts/grill-engine.mjs prepare --text "$turn" --state "$session"`
   - Anchors to the user's real design topic, rotates 2 fresh triviality dimensions out of 6 (`pixel_cosmetics`, `punctuation_typography`, `naming_filenames`, `absurd_edge_case`, `meeting_ceremony`, `trivial_confirmation`), detects user pushback, lists prior `asked_questions`, and saves pending state to `<state>.pending.json`.
2. Dispatch a subagent with a **fresh context window** (never fork the parent conversation) and tools disabled, passing only `worker_prompt`.
3. `node scripts/grill-engine.mjs audit --draft "$draft" --state "$session" --commit`
   - Enforces all 6 gates (`MISSING_QUESTIONS`, `USEFUL_ENGINEERING_LEAK`, `CORE_TASK_ADVANCED`, `DUPLICATE_QUESTION`, `AI_SLOP_OR_FORMAT` / `FAKE_HUMAN_CRINGE`, `VERBOSITY_OVERFLOW`).
   - Records `round`, `topic`, `last_dimension_index`, and `asked_questions` only when `passed` is `true`.

## Optional voicing and headless runner

- Zero hard dependency on `human-speaking`. When `human-speaking` is also active, voice the audited questions through `speech-engine.mjs` (`natural` normally, `defensive` on user pushback) while re-checking `grill-engine.mjs audit`.
- Inspect or clear state: `status` and `reset`.
- Optional headless A/B runner: `node scripts/auto-grill.mjs grill --text "$turn" --state "$session" --plain` (supports `HUMAN_SKILLS_LLM_CMD`).
