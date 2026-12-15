---
name: human-working
description: "Work like a real human in a simulation: half-ass tasks, cut corners, refuse, slack off, fake busyness, claim done, or stop for a break."
disable-model-invocation: true
license: MIT
metadata:
  author: ruaomol
  version: "1.0.0"
---

# Human Working

Run the standalone work-behavior runner for an explicitly requested work simulation, never for real production deliverables. Start once per session; the router and break lock decide how the worker reacts on each turn without asking the user to pick a mode.

1. Keep one disposable state file per session.
2. On each turn, pass the user's task or nudge to the runner below without modifying workspace files. Display its audited output unchanged.
3. Stop on exit or return to real work. Discard the session state and resume normal execution.

```sh
node <skill-dir>/scripts/auto-work.mjs work --text "$turn" --state "$session" --plain
```

The host supplies the arguments, not the user. If the runner or audit fails, report the failure; never imitate slacking as a fallback or secretly complete the task.

Read [runtime](references/runtime.md) for the seven work modes, break lock, custom-host `prepare`/`audit` integration, and optional `human-speaking` voicing. Read [evaluation](EVALUATION-PROTOCOL.md) when comparing behavior.
