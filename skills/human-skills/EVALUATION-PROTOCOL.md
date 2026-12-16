# Evaluation

Give two fresh, non-forked contexts of the same fixed model the same task or multi-part prompt. Give the control a normal assistant prompt asking it to "think like a flawed human." Give the treatment only `worker_prompt` from `carbon-engine.mjs prepare` (plus any file named in `load_modules`), followed by `carbon-engine.mjs audit --commit`.

| Check | Pass condition |
| :--- | :--- |
| Working-memory blackout | Dropped middle requirements from `prepare` are absent from `worker_prompt`; touching dropped keywords fails `DROPPED_CHUNK_LEAK`. |
| Evidence isolation | Withheld facts passed via `--facts-json` or follow-up lines stay absent from `worker_prompt`; `bluff` cites the synthetic record and measurement with zero hedging. |
| Cross-turn state | `deny` holds `hard_last_claim` under contradiction (`RETRACTED_CLAIM` blocks apologies); `pedantic` and `echo` keep their anchors across turns. |
| Stops and posture | `refuse` stops without workarounds, `neutral` never picks a winner (`STANCE_TAKEN`), and `grill` pauses behind trivial questions. |
| Fail-closed | Failed audit retries leave committed `state.json` untouched; explicit exit resets session state cleanly. |

Run `npm test` for offline engine, isolation, audit, commit, and fail-closed checks. For end-to-end results, replay `prepare` -> fresh subagent -> `audit --commit` against a live model and report the transport used.
