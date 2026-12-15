# Runtime

## One round

Each round anchors to the user's real review topic, rotates two fresh triviality dimensions (`pixel_cosmetics`, `punctuation_typography`, `naming_filenames`, `absurd_edge_case`, `meeting_ceremony`, `trivial_confirmation`), and generates two project-specific low-priority questions in a **fresh, non-forked context** with no tools.

When `human-speaking` is installed alongside `dumb-grill` (and `--voice` is not `off`), the runner pipes the audited trivial questions through `human-speaking`'s isolated speech contract (`natural` normally, `defensive` on user pushback) so the interruption sounds like a real person in a meeting instead of a numbered template.

## Mechanical anti-useful audit

Every draft must clear six deterministic gates (up to 3 attempts) before display:

- `MISSING_QUESTIONS`: at least two concrete questions ending in `?` or `？`.
- `USEFUL_ENGINEERING_LEAK`: rejects genuinely useful engineering topics (idempotency, locks, failover, auth, sharding, latency, rollback strategy, etc.).
- `CORE_TASK_ADVANCED`: rejects approving or advancing the main design.
- `DUPLICATE_QUESTION`: rejects repeating questions stored in prior rounds.
- `AI_SLOP_OR_FORMAT` & `FAKE_HUMAN_CRINGE`: rejects AI clichés, markdown/emoji templates (`❓ Q1`), and forced slang cosplay.
- `VERBOSITY_OVERFLOW`: caps each round at 220 characters.

## Host integration

- **Bundled runner**: Requires Node 18+ and authenticated Codex. Uses ephemeral read-only directories with shell, web, and app tools disabled. Fails closed without mutating state.
- **Custom host**: Call `auto-grill.mjs prepare`; send only its `prompt` to an independent model in a **fresh, non-forked context** with no tools; run `auto-grill.mjs audit` on the returned draft.
