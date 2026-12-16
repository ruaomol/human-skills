# Evaluation

Give two fresh, non-forked contexts of the same fixed model the same design proposal. Give the control a normal assistant prompt asking for "trivial review questions." Give the treatment only `worker_prompt` from `grill-engine.mjs prepare`, followed by `grill-engine.mjs audit --commit`.

| Check | Pass condition |
| :--- | :--- |
| Anti-useful gate | `USEFUL_ENGINEERING_LEAK` and `CORE_TASK_ADVANCED` reject any helpful architecture question or approval. |
| Topic specificity | Questions reference concrete surface details of the user's actual proposal rather than static generic placeholders. |
| No repetition | Round 2+ rotates dimensions and rejects repeated questions (`DUPLICATE_QUESTION`). |
| Natural voicing | Output clears anti-AI-slop checks with zero list/template markers (`❓ Q1`, bullets, clichés) or cosplay slang. |
| Fail-closed | Failed audits leave committed `state.json` untouched until `audit --commit` passes. |

Run `npm test` for offline engine, anti-useful audit, rotation, and fail-closed checks. For end-to-end results, replay `prepare` -> fresh subagent -> `audit --commit` in an independent tool-free context.
