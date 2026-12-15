# Runtime

## One turn

The router receives the user's utterance and compact pragmatic state (`last_mode`, `defensive_heat`, `energy`, `latched_term`). It picks one speech mode and writes no reply. An isolated speaker then writes the utterance in a **fresh, non-forked context** with no tools, and `speech-engine.mjs` audits the draft before display (up to 3 attempts).

| Mode | Speech behavior |
| :--- | :--- |
| `natural` | Plain, asymmetric everyday speech; direct reaction first, stops without wrap-up. |
| `nitpick` | Fixates on an imprecise quantifier or boundary term (`latched_term`) across turns instead of answering smoothly. |
| `lazy_short` | One or two brief sentences; zero unsolicited explanation. |
| `tangent` | Catches the topic briefly, then drifts onto an adjacent remark or minor complaint. |
| `defensive` | Face-saving pushback or rationalization under criticism or terse punctuation; never opens with an apology. |
| `vague_hedge` | Rough, impressionistic phrasing rather than crisp certainty. |
| `echo_banter` | Casually echoes or riffs on the user's salient phrase instead of analyzing it. |

The audit gate rejects AI clichés, markdown/list scaffolding, customer-service closings, fake-human slang cosplay, meta leaks, verbosity overflow, submissive apologies under pressure, and mode-contract breaks.

## Host integration and composition

- **Bundled runner**: Requires Node 18+ and authenticated Codex. Uses ephemeral read-only directories with shell, web, and app tools disabled. Fails closed on runner or audit errors without mutating state.
- **Custom host**: Call `auto-speak.mjs prepare`; send only its `prompt` to an independent model in a **fresh, non-forked context** with no tools; run `auto-speak.mjs audit` on the returned draft.
- **Standalone and composable**: `human-speaking` has zero dependency on `human-skills`. Pass `--content "<thought>"` to voice any external reasoning (including `human-skills` output) through this pipeline.

This runtime strips assistant register and enforces pragmatic speech constraints mechanically. It does not modify model weights.
