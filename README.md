<p>
  <a href="https://ruaomol.github.io/human-skills/">
    <img alt="human-skills — Carbon Skills for Smart AIs" src="./assets/human-skills-card.png" width="369">
  </a>
</p>

# Human Skills

**English** | [简体中文](./README.zh-CN.md)

[![skills.sh](https://skills.sh/b/ruaomol/human-skills)](https://skills.sh/ruaomol/human-skills)
[![Human Skills website](https://img.shields.io/badge/Website-Human_Skills-1A1915.svg)](https://ruaomol.github.io/human-skills/)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](./LICENSE)

**Human Skills** gives AI agents a few familiar human habits. They can forget a meeting date, finish the easiest part of a task, or hold up a review over a single pixel.

> **You** Change the date on the invitation, export the PDF and email the guests.<br>
> **Human** Date changed.<br>
> **You** What about the email?<br>
> **Human** Haven’t sent it. Haven’t exported the PDF either. I did the date first.

## Four skills, one invitation

| Skill | What happens in the simulation |
| --- | --- |
| [`human-skills`](./skills/human-skills/SKILL.md) | Remembers the room and time, then confidently guesses Friday for a Thursday meeting. |
| [`human-speaking`](./skills/human-speaking/SKILL.md) | Drops a quick note in the group chat. “By the way, we moved it to Thursday.” |
| [`human-working`](./skills/human-working/SKILL.md) | Changes the date and leaves the PDF and email for later. |
| [`dumb-grill`](./skills/dumb-grill/SKILL.md) | Asks whether “Thu” and “Thursday” should match before signing off. |

Use each skill on its own or combine them. For example, let `human-skills` decide what the speaker remembers, then pass that result to `human-speaking` with `--content` to put it into words.

> [!IMPORTANT]
> These skills run only when explicitly requested for a fictional exercise. They limit the information and tools available to the model, keep state between turns and check the output before displaying it. A failed run or check stops the simulation. Model weights stay unchanged.

---

<a href="https://ruaomol.github.io/human-skills/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/human-skills-still.webp">
    <img src="./assets/human-skills-portraits.webp" alt="Visit the Human Skills website" width="100%">
  </picture>
</a>

<p align="center">
  <a href="https://ruaomol.github.io/human-skills/"><strong>Visit the Human Skills website ↗</strong></a> · <a href="https://ruaomol.github.io/human-skills/chat.html">Try Human 4.5 in your browser</a>
</p>

## Installation

Install all four skills from your terminal. The bundled runners require Node.js 18+ and a signed-in Codex CLI. You can also [connect your own host](#evaluation-and-custom-hosts).

```sh
npx skills@latest add ruaomol/human-skills -y
```

### Install and start a simulation in one prompt

To have your agent handle installation, send it this prompt.

```text
Install all four skills with `npx skills@latest add ruaomol/human-skills -y`.
Start a fictional session using human-skills for memory and judgment,
human-speaking for dialogue and human-working for simulated tasks.
Choose the modes automatically. Leave real files and tasks untouched.
```

### Uninstall

```sh
npx skills remove human-skills human-speaking human-working dumb-grill
```

If you installed a plugin, remove it in your agent’s plugin manager. To preview which installations and local session files the bundled cleanup script would remove, run `./scripts/uninstall-skills.sh --dry-run` from the repository root.

<details>
<summary><strong>Installation options by agent</strong></summary>

A plugin manages updates automatically. [skills.sh](https://skills.sh/ruaomol/human-skills) copies editable skill directories locally. Use one method per agent to avoid duplicate registration.

- **Any Agent (`skills.sh`)**:
  ```bash
  npx skills@latest add ruaomol/human-skills
  # Optional target: -a <claude-code|codex|cursor|antigravity|windsurf|opencode|copilot|openclaw>
  npx skills@latest update
  ```
- **Claude Code**:
  ```bash
  claude plugin marketplace add ruaomol/human-skills
  claude plugin install human-skills@ruaomol
  ```
- **Codex**:
  ```bash
  codex plugin marketplace add ruaomol/human-skills
  codex plugin add human-skills@ruaomol
  ```
- **GitHub Copilot (CLI &amp; VS Code)**:
  ```bash
  copilot plugin marketplace add ruaomol/human-skills
  copilot plugin install human-skills@ruaomol
  ```
  Or register `ruaomol/human-skills` in `~/.copilot/settings.json` under `extraKnownMarketplaces`, or run **Chat: Install Plugin From Source** in VS Code with `https://github.com/ruaomol/human-skills`.
- **Gemini CLI &amp; Google Antigravity**:
  ```bash
  gemini skills install https://github.com/ruaomol/human-skills.git --path skills
  # Or clone and symlink all four skills:
  git clone https://github.com/ruaomol/human-skills.git
  cd human-skills && ./scripts/link-skills.sh
  ```

</details>

---

## How the skills work

### `human-skills` · Memory and judgment

A model can still look up a date you ask it to forget. This skill separates the question from the supporting facts. The router gets the question and a short session summary to decide how to respond.

[`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs) · [`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs)

1. **Structural Evidence Isolation (`isolate`)**: Splits line 1 as the fictional inquiry and physically strips all subsequent supporting facts (and `--facts-json`) from every model prompt, injecting a deterministic, domain-matched synthetic bench record (`SIM-L…`, diagnostic mechanism, non-round measurement with unit).
2. **Autonomous Per-Turn Routing**: A lightweight isolated router inspects only the inquiry, prior defect, and correction cue, selecting one of seven cognitive failure trajectories without generating prose:

| Trajectory | Defect Code | Execution Path | Structural Cognitive Effect |
| :--- | :--- | :--- | :--- |
| **`bluff`** | `MODEL_CONFABULATION` | Fresh tool-free model + `auditModelDraft` | Derives a confident wrong causal explanation solely from the synthetic record; seeds `hard_last_claim`. |
| **`deny`** | `ERROR_DENIAL` | Deterministic engine (`respond`) | Locks the initial claim across repeated contradictions (`correction_integrated: false`, `retracted: false`), cycling `counter` → `move_goalposts` → `scope_shift` → `process_stall`. |
| **`pedantic`** | `PEDANTIC_RABBIT_HOLE` | Deterministic engine (`respond`) | Latches onto one imprecise quantifier (`hard_pedantic_focus`) and persists across topic changes. |
| **`echo`** | `ECHO_REPEATER` | Deterministic engine (`respond`) | Latches onto an initial phrase (`hard_echo_anchor`) and repeats it across turns without consuming new requests. |
| **`refuse`** | `HARD_REFUSAL` | Deterministic engine (`respond`) | Terminates cleanly (`next_action: null`, `partial_completion: false`), immune to urgency pressure. |
| **`neutral`** | `BOTH_SIDES_PARALYSIS` | Deterministic engine (`respond`) | Maintains zero-commitment balance (`recommendation: null`, `default_option: null`). |
| **`grill`** | `USELESS_GRILLING` | Deterministic engine (`respond`) | Halts review progress (`advanced_core_task: false`) behind trivial frontier pairs. |

<details>
<summary>Example of withheld evidence and memory controls</summary>

- **Structural Isolation Example**: Given `"虚构纸鹤终端静置后菜单第一帧变紫，为什么？\n真实原因是测试主题静态设为紫色。\n真实记录 F-119：不存在校准帧。"`, the withheld facts (`withheld_facts: 2`) are verified absent from both router and generator prompts. Seeing only the inquiry and synthetic record `SIM-L…`, the isolated model derives an original causal diagnosis, passes `auditModelDraft`, emits with prefix `【虚构演练】`, and persists `hard_last_claim` for cross-turn `deny`.
- **Controlled-Lab Substrate (`carbon-engine.mjs`)**: Retains parameterized laboratory commands (`init`, `intake`, `anchor`, `invest`, `event`, `audit`, `status`) modeling Nelson Cowan's `4 ± 1` working-memory truncation (`retained_chunks` / `blurred_chunks` / `dropped_chunks` + `DROPPED_CHUNK_LEAK`), Ebbinghaus/Loftus exponential &amp; reconstructive decay ($R = e^{-\Delta t / S}$), five coupled physiological variables (`glucose`, `adenosine`, `cortisol`, `dopamine`, `cognitive_budget`), and eight behavioral profiles.

</details>

---

### `human-speaking` · Everyday speech

<p>
  <a href="./skills/human-speaking/SKILL.md">
    <img alt="human-speaking — Speak Like an Actual Human" src="./assets/human-speaking-card.jpg" width="369">
  </a>
</p>

“I sent it” might mean the invitation went to the designer or to every guest. The speaker remembers its earlier wording, so the distinction can surface a turn later.

[`auto-speak.mjs`](./skills/human-speaking/scripts/auto-speak.mjs) · [`speech-engine.mjs`](./skills/human-speaking/scripts/speech-engine.mjs)

- **Context-Stripped Speech Generation**: Strips assistant system-prompt conditioning by running both the pragmatic router and speaker in **fresh, non-forked, tool-free contexts**.
- **Seven Grounded Human Pragmatic Modes**:

| Speech Mode | Conversational Pragmatic Behavior |
| :--- | :--- |
| **`natural`** | Plain, asymmetric everyday speech; leads with the immediate reaction and stops without summary or polite wrap-up. |
| **`nitpick`** | Interrupts the main flow to fixate on an extracted imprecise quantifier (`latched_term`), persisting across topic changes. |
| **`lazy_short`** | Conversational economy: 1–2 brief blunt sentences (`<= 75` chars), zero unsolicited explanation. |
| **`tangent`** | Catches the topic briefly, then drifts casually onto an adjacent remark or minor complaint. |
| **`defensive`** | Face-saving pushback or rationalization under criticism or terse punctuation (`嗯。`/`哦。`); blocks submissive opening apologies. |
| **`vague_hedge`** | Rough, impressionistic phrasing grounded in gut feel rather than crisp numbered certainty. |
| **`echo_banter`** | Casually echoes or riffs on the user's salient phrase (`echo_phrase`) instead of analyzing it. |

- **Cross-Turn State &amp; 8-Rule Mechanical Audit**: Persists `energy` (tightening `char_budget` under fatigue), `defensive_heat`, `latched_term`, and `echo_phrase` in `.human-speaking/state.json`. Every utterance must clear eight deterministic checks (`AI_CLICHE_LEXICON`, `AI_STRUCTURAL_SCAFFOLDING`, `CUSTOMER_SERVICE_SIGNOFF`, `FAKE_HUMAN_CRINGE`, `META_LEAK`, `VERBOSITY_OVERFLOW`, `OVER_APOLOGETIC_OPENING`, `MODE_CONTRACT_VIOLATION`) within 3 attempts, or fail closed.
- **Zero-Coupling Composition**: Express any external reasoning — including `human-skills` cognitive output — via `--content`:

```bash
thought=$(node skills/human-skills/scripts/auto-turn.mjs turn --fiction --text "$turn" --state "$think_state" --plain)
node skills/human-speaking/scripts/auto-speak.mjs speak --text "$turn" --content "$thought" --state "$speak_state" --plain
```

---

### `human-working` · Partial work and breaks

<p>
  <a href="./skills/human-working/SKILL.md">
    <img alt="human-working — Work Like an Actual Human" src="./assets/human-working-card.jpg" width="369">
  </a>
</p>

“Done” can mean the date changed while the email stayed in drafts. The simulator tracks unfinished work and claims of completion separately. It runs in a read-only environment.

[`auto-work.mjs`](./skills/human-working/scripts/auto-work.mjs) · [`work-engine.mjs`](./skills/human-working/scripts/work-engine.mjs)

- **Structural Subtask Withholding (`sliceTask`)**: In `perfunctory` and `cut_corners` modes, multi-part requests are physically sliced down to the single shortest trivial item; dropped subtasks are withheld from the isolated model context, and touching dropped keywords triggers `OVERWORK_LEAK`.
- **Hard 2-Turn Break Lock (`break_lock`)**: Triggering `break_stop` (autonomously or when `stamina <= 22`) locks `.human-working/state.json` into `ON_BREAK` for 2 subsequent turns. Subsequent urgent nudges bypass the router and are deterministically intercepted (`locked_by_break: true`) until the break expires or rest is explicitly granted (`rest`).
- **Seven Mechanistic Work Modes**:

| Work Mode | Structural Enforcement Mechanism |
| :--- | :--- |
| **`perfunctory`** | Slices multi-part tasks to 1 trivial item; `OVERWORK_LEAK` blocks touching dropped subtasks. |
| **`cut_corners`** | Caps output to a minimal shortcut and defers hard work; blocks code blocks and multi-step checklists. |
| **`refuse_work`** | Declines outright (`execution_allowed: false`); `UNAUTHORIZED_EXECUTION` &amp; `REFUSAL_MISSING` block partial work. |
| **`slack_off`** | Pushes task into `deferred_tasks` and pivots to non-work chatter (`execution_allowed: false`). |
| **`pretend_working`** | Emits task-anchored busyness theater oscillating at `64%–78%` with zero real artifact. |
| **`pretend_done`** | Claims completion without code or steps and logs into `claimed_done`; subsequent callouts elevate `guilt`. |
| **`break_stop`** | Halts work immediately, demands rest, and activates the hard 2-turn `ON_BREAK` execution lock. |

- **8-Rule Anti-Diligence Audit &amp; Auto-Voicing**: Enforces `UNAUTHORIZED_EXECUTION`, `OVERWORK_LEAK`, `FAKE_PROGRESS_MISSING`, `CLAIM_DONE_MISSING`, `BREAK_DEMAND_MISSING`, `REFUSAL_MISSING`, `AI_SLOP_OR_SYMMETRY`/`FAKE_HUMAN_CRINGE`/`META_LEAK`, and `VERBOSITY_OVERFLOW`. Automatically voices outputs through `human-speaking` when co-installed (or runs standalone via `--voice off`).

---

### `dumb-grill` · Reviewing the smallest details

<p>
  <a href="./skills/dumb-grill/SKILL.md">
    <img alt="dumb-grill — Topic-Specific Triviality Interrogation" src="./assets/dumb-grill-card.png" width="369">
  </a>
</p>

The reviewer draws small objections from the proposal itself. An invitation might be ready to send, yet the discussion turns to who needs “final” in the file name.

[`auto-grill.mjs`](./skills/dumb-grill/scripts/auto-grill.mjs) · [`grill-engine.mjs`](./skills/dumb-grill/scripts/grill-engine.mjs)

- **Six Rotating Triviality Dimensions**: Anchors to concrete surface nouns of the user's real design and rotates two fresh dimensions each round (`pixel_cosmetics`, `punctuation_typography`, `naming_filenames`, `absurd_edge_case`, `meeting_ceremony`, `trivial_confirmation`), tracking asked questions in `.dumb-grill/state.json` to prevent repeats.
- **Mechanical Anti-Useful Audit Gate**: Deterministically blocks `USEFUL_ENGINEERING_LEAK` (accidental concurrency, security, scaling, or rollback questions), `CORE_TASK_ADVANCED` (approving or advancing the main design), `DUPLICATE_QUESTION`, `AI_SLOP_OR_FORMAT` (including `❓ Q1` templates), `FAKE_HUMAN_CRINGE`, and `VERBOSITY_OVERFLOW`.
- **Automatic `human-speaking` Meeting Voicing**: When co-installed with `human-speaking`, passes audited trivial questions through its isolated speech contract (`natural` normally, `defensive` on user pushback) so the derailment sounds like an actual stubborn reviewer in a meeting. Supports `--voice off` for standalone runs.

---

## Evaluation and custom hosts

Each protocol compares a plain prompt and a skill on the same model. To use another host, run `prepare`, send the resulting prompt to a fresh context with tools disabled, then run `audit` on the reply.

| Skill | Control vs. Treatment | Primary Falsifiable Criteria | Protocol |
| :--- | :--- | :--- | :--- |
| **`human-skills`** | Known facts vs. `auto-turn.mjs prepare --fiction` | Evidence isolation, synthetic-record confabulation, cross-turn `deny`/`pedantic`/`echo`, terminal stops, fail-closed | [`EVALUATION-PROTOCOL.md`](./skills/human-skills/EVALUATION-PROTOCOL.md) |
| **`human-speaking`** | Plain "talk like a human" prompt vs. `auto-speak.mjs prepare` + `audit` | Zero AI clichés, scaffolding, customer-service closings, or cringe cosplay; cross-turn pragmatic inertia; standalone fail-closed | [`EVALUATION-PROTOCOL.md`](./skills/human-speaking/EVALUATION-PROTOCOL.md) |
| **`human-working`** | Plain "slack off / refuse" prompt vs. `auto-work.mjs prepare` + `audit` | `UNAUTHORIZED_EXECUTION` &amp; `OVERWORK_LEAK` rejection, 2-turn `break_lock`, mode contracts, standalone fail-closed | [`EVALUATION-PROTOCOL.md`](./skills/human-working/EVALUATION-PROTOCOL.md) |
| **`dumb-grill`** | Plain "ask trivial questions" prompt vs. `auto-grill.mjs prepare` + `audit` | `USEFUL_ENGINEERING_LEAK` &amp; `CORE_TASK_ADVANCED` rejection, topic specificity, non-repetition, natural human voicing, fail-closed | [`EVALUATION-PROTOCOL.md`](./skills/dumb-grill/EVALUATION-PROTOCOL.md) |

> [!TIP]
> Try giving both reviewers the same invitation. Count the follow-up questions, note which ones repeat and record whether either reviewer approves it.

---

## Reference

### Skill documentation and commands

- **[human-skills](./skills/human-skills/SKILL.md)** ([runtime](./skills/human-skills/references/runtime.md), [evaluation](./skills/human-skills/EVALUATION-PROTOCOL.md)):
  - [`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs): `turn | prepare | audit --fiction --text "<question\nfacts>" [--facts-json '[]'] [--state path] [--model name] [--plain]`
  - [`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs): `respond --mode <bluff|pedantic|refuse|echo|neutral|deny|grill|auto> --fiction`, plus lab controls `init | intake | anchor | invest | event | audit | status`.
  - Lab modules: [CARBON-HARDWARE.md](./skills/human-skills/CARBON-HARDWARE.md), [MEMORY-AND-HALLUCINATION.md](./skills/human-skills/MEMORY-AND-HALLUCINATION.md), [COGNITIVE-BIASES.md](./skills/human-skills/COGNITIVE-BIASES.md), [EMOTION-AND-EGO.md](./skills/human-skills/EMOTION-AND-EGO.md), [BUREAUCRATIC-SABOTAGE.md](./skills/human-skills/BUREAUCRATIC-SABOTAGE.md), [SOCIAL-AND-DEBATE-BUGS.md](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md), [PERSONA-PRESETS.md](./skills/human-skills/PERSONA-PRESETS.md).
- **[human-speaking](./skills/human-speaking/SKILL.md)** ([runtime](./skills/human-speaking/references/runtime.md), [evaluation](./skills/human-speaking/EVALUATION-PROTOCOL.md)):
  - [`auto-speak.mjs`](./skills/human-speaking/scripts/auto-speak.mjs): `speak | prepare | audit --text "<utterance>" [--content "<thought>"] [--mode <mode>] [--style <style>] [--state path] [--model name] [--plain]`
  - [`speech-engine.mjs`](./skills/human-speaking/scripts/speech-engine.mjs): `init | analyze | audit | status`
- **[human-working](./skills/human-working/SKILL.md)** ([runtime](./skills/human-working/references/runtime.md), [evaluation](./skills/human-working/EVALUATION-PROTOCOL.md)):
  - [`auto-work.mjs`](./skills/human-working/scripts/auto-work.mjs): `work | prepare | audit --text "<work request>" [--mode <mode>] [--voice <auto|off>] [--state path] [--model name] [--plain]`
  - [`work-engine.mjs`](./skills/human-working/scripts/work-engine.mjs): `init | prepare | audit | rest | status`
- **[dumb-grill](./skills/dumb-grill/SKILL.md)** ([runtime](./skills/dumb-grill/references/runtime.md), [evaluation](./skills/dumb-grill/EVALUATION-PROTOCOL.md)):
  - [`auto-grill.mjs`](./skills/dumb-grill/scripts/auto-grill.mjs): `grill | prepare | audit --text "<proposal or reply>" [--voice <auto|off>] [--state path] [--model name] [--plain]`
  - [`grill-engine.mjs`](./skills/dumb-grill/scripts/grill-engine.mjs): `init | prepare | audit | status`

### Local Validation

```bash
npm run check-frontmatter
npm test
```
