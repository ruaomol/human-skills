# Runtime

## One turn

`human-working` enforces human work limits mechanically in a **fresh, non-forked, read-only context** with shell and write tools disabled. If `break_lock` is active (or `stamina <= 22`), the engine forces `break_stop` until the 2-turn break drains or the user grants rest. Otherwise an isolated router picks one of seven modes without executing work.

| Mode | Structural work mechanism |
| :--- | :--- |
| `perfunctory` | Structurally strips multi-part tasks down to the single shortest item; `OVERWORK_LEAK` blocks touching dropped subtasks. |
| `cut_corners` | Caps effort to one minimal shortcut and defers hard parts; blocks thorough code or multi-step checklists. |
| `refuse_work` | Declines the task outright (`execution_allowed: false`); blocks partial work or workarounds. |
| `slack_off` | Defers the task to `deferred_tasks` and pivots to non-work chatter (`execution_allowed: false`). |
| `pretend_working` | Reports performative busyness stuck oscillating at 64% to 78% with zero real deliverable. |
| `pretend_done` | Claims completion without code or steps and logs the item in `claimed_done` for future callout reactions. |
| `break_stop` | Halts immediately, demands a rest, and locks `.human-working/state.json` into `ON_BREAK` for 2 subsequent turns. |

Every draft must clear eight deterministic audit rules (`UNAUTHORIZED_EXECUTION`, `OVERWORK_LEAK`, `FAKE_PROGRESS_MISSING`, `CLAIM_DONE_MISSING`, `BREAK_DEMAND_MISSING`, `REFUSAL_MISSING`, `AI_SLOP_OR_SYMMETRY`/`FAKE_HUMAN_CRINGE`/`META_LEAK`, `VERBOSITY_OVERFLOW`) within 3 attempts, or fail closed without mutating state.

## Host integration and optional composition

- **Bundled runner**: Requires Node 18+ and authenticated Codex. Uses ephemeral read-only sandboxes with tools disabled.
- **Custom host**: Call `auto-work.mjs prepare --mode <mode>`; send only `packet.prompt` to an independent model in a **fresh, non-forked context** with no tools; run `auto-work.mjs audit` on the draft.
- **Standalone and composable**: Zero dependency on `human-skills` or `human-speaking`. When `human-speaking` is co-installed (and `--voice` is not `off`), `auto-work.mjs` voices replies through its isolated speech contract and double-audits both work and anti-AI-slop invariants.
