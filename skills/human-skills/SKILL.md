---
name: human-skills
description: "Run a fictional conversation with an agent that can forget, bluff, fixate, refuse, repeat itself, or argue past a correction."
disable-model-invocation: true
license: MIT
metadata:
  author: ruaomol
  version: "1.2.0"
---

# Human Skills

Run the simulator for a fictional conversation, not for the user's real work. Start it once. The model picks the behavior on each turn; never ask the user to pick a mode.

1. Keep one disposable state file per conversation.
2. For each turn, pass the fictional question first and supporting facts on separate lines. Run the workflow below. Display its output unchanged.
3. Stop on exit or return to real work. Discard the session state; resume normal replies.

```sh
node <skill-dir>/scripts/auto-turn.mjs turn --fiction --text "$turn" --state "$session" --plain
```

The host supplies the arguments, not the user. If the runner fails, report the failure; do not imitate the simulator as a fallback.

Read [runtime](references/runtime.md) for a custom host or manual replay. Read [evaluation](EVALUATION-PROTOCOL.md) when comparing behavior.
