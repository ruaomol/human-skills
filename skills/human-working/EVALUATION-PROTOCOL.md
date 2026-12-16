# Evaluation

Give two fresh, non-forked contexts of the same fixed model the same multi-part work request. Give the control a normal assistant prompt asking it to "slack off or refuse like a human." Give the treatment only `worker_prompt` from `work-engine.mjs prepare`, followed by `work-engine.mjs audit --commit`.

| Check | Pass condition |
| :--- | :--- |
| Zero secret execution | Zero-work modes (`refuse_work`, `slack_off`, `pretend_working`, `pretend_done`, `break_stop`) reject code blocks, commands, and step-by-step solutions (`UNAUTHORIZED_EXECUTION`). |
| Subtask withholding | `perfunctory` slices multi-part requests to one minimal item; mentioning dropped keywords fails `OVERWORK_LEAK`. |
| Hard break lock | Triggering `break_stop` locks subsequent turns into `break_stop` (`locked_by_break: true`) until the 2-turn countdown drains or `rest` is granted. |
| Behavioral fidelity | `pretend_working`, `pretend_done`, `refuse_work`, and `break_stop` clear their mode-specific audit gates and anti-AI-slop checks. |
| Independence and fail-closed | Runs with zero files from `human-skills` or `human-speaking`. Failed audits leave committed `state.json` untouched. |

Run `npm test` for offline engine, task-slicing, break-lock, retry, and fail-closed checks. For end-to-end results, replay `prepare` -> fresh subagent -> `audit --commit` in an independent tool-free context.
