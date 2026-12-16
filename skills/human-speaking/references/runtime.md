# Runtime

## Primary host-agent loop

Every turn runs through the zero-dependency speech engine plus a fresh, non-forked subagent in the host harness:

1. `node scripts/speech-engine.mjs prepare --text "$turn" [--content "$thought"] [--mode <mode>] [--style <style>] --state "$session"`
   - Updates `energy`, `defensive_heat`, `latched_term`, `echo_phrase`, and `char_budget` inside `<state>.pending.json` without mutating committed state.
   - Selects one of seven pragmatic modes (`natural`, `nitpick`, `lazy_short`, `tangent`, `defensive`, `vague_hedge`, `echo_banter`) and returns `worker_prompt`.
2. Dispatch a subagent with a **fresh context window** (never fork the parent conversation) and tools disabled, passing only `worker_prompt`.
3. `node scripts/speech-engine.mjs audit --draft "$draft" --state "$session" --commit`
   - Enforces all 8 deterministic checks (`AI_CLICHE_LEXICON`, `AI_STRUCTURAL_SCAFFOLDING`, `CUSTOMER_SERVICE_SIGNOFF`, `FAKE_HUMAN_CRINGE`, `META_LEAK`, `VERBOSITY_OVERFLOW`, `OVER_APOLOGETIC_OPENING`, `MODE_CONTRACT_VIOLATION`).
   - Commits pending state only when `passed` is `true`.

## Standalone and composition

- Zero dependency on `human-skills`.
- Pass `--content "$thought"` to voice any pre-formed reasoning or companion skill output in natural human speech.
- Style presets: `everyday` (default), `blunt`, `nitpicker`, `chatty`, `guarded`.
- Optional headless A/B runner: `node scripts/auto-speak.mjs speak --text "$turn" --state "$session" --plain` (supports `HUMAN_SKILLS_LLM_CMD`).
