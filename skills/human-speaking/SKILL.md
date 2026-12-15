---
name: human-speaking
description: "Speak like a real human in conversation: plain phrasing, nitpicking, brevity, drift, and defensiveness without AI polish."
disable-model-invocation: true
license: MIT
metadata:
  author: ruaomol
  version: "1.0.0"
---

# Human Speaking

Run the standalone speech runner so replies read as natural human speech instead of assistant prose. Start it once per conversation. The router picks the speech mode on each turn; never ask the user to pick one.

1. Keep one disposable state file per conversation.
2. On each turn, pass the user's utterance (and optional `--content "$thought"` when voicing a pre-formed thought) to the runner below. Display its audited output unchanged.
3. Stop on exit or return to standard formatting. Discard the session state and resume normal replies.

```sh
node <skill-dir>/scripts/auto-speak.mjs speak --text "$turn" --state "$session" --plain
```

The host supplies the arguments, not the user. If the runner or audit fails, report the failure; never imitate the runner as a fallback.

Read [runtime](references/runtime.md) for custom-host `prepare`/`audit` integration or `--content` composition. Read [evaluation](EVALUATION-PROTOCOL.md) when comparing behavior.
