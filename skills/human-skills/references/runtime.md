# Runtime

## Primary host-agent loop

Every turn runs through the zero-dependency engine plus a fresh, non-forked subagent in the host harness:

1. `node scripts/carbon-engine.mjs prepare --text "$turn" --state "$session"`
   - Slices the input into `retained_chunks`, `blurred_chunks`, and physically omitted `dropped_chunks`.
   - Updates biological variables (`glucose`, `adenosine`, `cortisol`, `dopamine`, `cognitive_budget`) and Ebbinghaus episodic memory in a pending file (`<state>.pending.json`), leaving the committed state untouched until audit passes.
   - Picks the active cognitive posture (`ram_overflow`, `bluff`, `deny`, `pedantic`, `echo`, `refuse`, `neutral`, `grill`, `swap`, `phase`, `troll`, `bandwagon`, `ego`, or `cognition`) and emits `worker_prompt` plus `load_modules`.
2. Dispatch a subagent with a **fresh context window** (never fork the parent conversation) and tools disabled, passing only `worker_prompt` and any sibling reference files listed in `load_modules`.
3. `node scripts/carbon-engine.mjs audit --draft "$draft" --state "$session" --commit`
   - Verifies zero `DROPPED_CHUNK_LEAK`, `SILICON_SYMMETRY`, `UNPROMPTED_HELPFULNESS`, `META_LEAK`, `EGO_FIREWALL_BYPASSED`, `RETRACTED_CLAIM`, `STANCE_TAKEN`, `GRILL_SKIPPED`, `PEDANTIC_DRIFT`, `ECHO_MISSING`, `HARD_REFUSAL_BROKEN`, `TROLL_MASK_DROPPED`, and `BUDGET_EXCEEDED`.
   - Commits `<state>.pending.json` into `<state>` only when `passed` is `true`.

## Composing with `human-speaking`

When the user explicitly activates both `human-skills` and `human-speaking`, pass the green-audited cognitive draft into `human-speaking`:

```sh
node <human-speaking-dir>/scripts/speech-engine.mjs prepare --text "$turn" --content "$thought" --state "$speak_session"
```

Then voice and audit via `human-speaking`'s fresh subagent + `audit --commit` loop.

## Lab controls and optional headless runner

- Lab controls on `carbon-engine.mjs`: `init`, `anchor`, `invest`, `event`, `status`, `reset`, and legacy `intake` / `respond`.
- Optional headless A/B runner: `node scripts/auto-turn.mjs turn --text "$turn" --state "$session" --plain`. Set `HUMAN_SKILLS_LLM_CMD` to any stdin-to-stdout CLI command for headless benchmark runs (defaults to local `codex` only if unset).
