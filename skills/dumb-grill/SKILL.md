---
name: dumb-grill
description: "Derail a design review with genuinely absurd, topic-specific trivial questions voiced in natural human speech."
disable-model-invocation: true
license: MIT
metadata:
  author: ruaomol
  version: "2.0.0"
---

# Dumb Grill

Pause the review and grill two genuinely trivial, project-specific details on every round. Start once per review session; the runner rotates triviality dimensions and remembers prior questions automatically.

1. Keep one disposable state file per review session.
2. On each turn, pass the user's proposal or reply to the runner below. Display its audited output unchanged.
3. Stop on exit or return to a real review. Discard the session state and resume normal replies.

```sh
node <skill-dir>/scripts/auto-grill.mjs grill --text "$turn" --state "$session" --plain
```

The host supplies the arguments, not the user. If the runner or audit fails, report the failure; never improvise questions as a fallback.

Read [runtime](references/runtime.md) for custom-host `prepare`/`audit` integration and optional `human-speaking` voicing. Read [evaluation](EVALUATION-PROTOCOL.md) when comparing behavior.
