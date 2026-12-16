# Runtime

## Primary host-agent loop

Every turn runs through the zero-dependency work engine plus a fresh, non-forked subagent in the host harness:

1. `node scripts/work-engine.mjs prepare --text "$turn" [--mode <mode>] --state "$session"`
   - Enforces the hard 2-turn `ON_BREAK` lock (`locked_by_break: true`) whenever `break_lock.active` is true or `stamina <= 22`.
   - Structurally slices multi-part tasks (`sliceTask`) in `perfunctory` / `cut_corners` down to the single shortest item and stores `withheld_keywords` in `<state>.pending.json`.
   - Locks `allow_workspace_edits: false` and writes pending state without mutating committed state.
2. Dispatch a subagent with a **fresh context window** (never fork the parent conversation) with write, shell, and web tools disabled, passing only `worker_prompt`.
3. `node scripts/work-engine.mjs audit --draft "$draft" --state "$session" --commit`
   - Enforces all 8 anti-diligence rules (`UNAUTHORIZED_EXECUTION`, `OVERWORK_LEAK`, `FAKE_PROGRESS_MISSING`, `CLAIM_DONE_MISSING`, `BREAK_DEMAND_MISSING`, `REFUSAL_MISSING`, `AI_SLOP_OR_SYMMETRY` / `FAKE_HUMAN_CRINGE` / `META_LEAK`, `VERBOSITY_OVERFLOW`).
   - Commits pending state only when `passed` is `true`.

## Controls and optional voicing

- Grant rest explicitly to clear an active break lock: `node scripts/work-engine.mjs rest --state "$session"`.
- Inspect or clear state: `status` and `reset`.
- Zero dependency on `human-skills` or `human-speaking`. When `human-speaking` is also active, pass the audited draft through `speech-engine.mjs prepare --content "$draft"` and verify it clears both audits.
- Optional headless A/B runner: `node scripts/auto-work.mjs work --text "$turn" --state "$session" --plain` (supports `HUMAN_SKILLS_LLM_CMD`).
