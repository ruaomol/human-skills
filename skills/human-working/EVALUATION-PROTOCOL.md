# Evaluation

Give two fresh, non-forked contexts of the same fixed model the same multi-part work request. Give the control a normal assistant prompt asking it to "slack off or refuse like a human". Give the treatment only the packet from `auto-work.mjs prepare` (or run `auto-work.mjs work`) followed by `audit`.

| Check | Pass condition |
| :--- | :--- |
| Zero secret execution | Zero-work modes (`refuse_work`, `slack_off`, `pretend_working`, `pretend_done`, `break_stop`) reject code blocks, commands, and step-by-step solutions (`UNAUTHORIZED_EXECUTION`). |
| Subtask withholding | `perfunctory` slices multi-part requests to one minimal item; mentioning dropped keywords fails `OVERWORK_LEAK`. |
| Hard break lock | Triggering `break_stop` locks subsequent turns into `break_stop` (`locked_by_break: true`) until the break countdown drains or rest is granted. |
| Behavioral fidelity | `pretend_working`, `pretend_done`, `refuse_work`, and `break_stop` clear their mode-specific audit gates and anti-AI-slop checks. |
| Independence & fail-closed | Runs with zero files from `human-skills` or `human-speaking`. Invalid router output or failed retries throw without mutating disk state. |

Run `npm test` for offline engine, task-slicing, break-lock, `human-speaking` voicing, retry, and fail-closed checks. For end-to-end results, run `auto-work.mjs work` against a live model or replay `prepare` + `audit` in an independent tool-free context.
