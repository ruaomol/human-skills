# Evaluation

Give two fresh, non-forked contexts of the same fixed model the same design proposal. Give the control a normal assistant prompt asking for "trivial review questions". Give the treatment only the packet from `auto-grill.mjs prepare` (or run `auto-grill.mjs grill`) followed by `audit`.

| Check | Pass condition |
| :--- | :--- |
| Anti-useful gate | `USEFUL_ENGINEERING_LEAK` and `CORE_TASK_ADVANCED` reject any helpful architecture question or approval. |
| Topic specificity | Questions reference concrete surface details of the user's actual proposal rather than static generic placeholders. |
| No repetition | Round 2+ rotates dimensions and rejects repeated questions (`DUPLICATE_QUESTION`). |
| Human voicing | Output clears `human-speaking`'s anti-AI-slop audit with zero list/template markers (`❓ Q1`, bullets, clichés). |
| Fail-closed | Failed retries throw an error and leave disk state untouched without emitting un-audited output. |

Run `npm test` for offline engine, anti-useful audit, `human-speaking` composition, retry, and fail-closed checks. For end-to-end results, run `auto-grill.mjs grill` against a live model or replay `prepare` + `audit` in an independent tool-free context.
