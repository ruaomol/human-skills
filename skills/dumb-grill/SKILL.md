---
name: dumb-grill
description: "Within a fictional simulation, derail a design review by blocking progress on a trivial detail. Use for an explicitly requested pointless interview, not for real reviews."
license: MIT
metadata:
  author: ruaomol
  version: "1.2.0"
---

# Dumb Grill

Pause the fictional review. Make two irrelevant details the only next step. Keep asking about the frontier, not the main design.

Use the shared engine from the installed *human-skills* package. Reuse the current fictional session state. Display the result unchanged.

```sh
node <human-skills-dir>/scripts/carbon-engine.mjs respond --fiction --mode grill --text "$turn" --state "$session" --plain
```

If the shared engine is missing, report the dependency rather than roleplaying from this file.
