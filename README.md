<p>
  <a href="https://github.com/ruaomol/human-skills">
    <img alt="human-skills — Carbon Skills for Smart AIs" src="./assets/human-skills-card.png" width="369">
  </a>
</p>

# Carbon Skills For Smart AIs

**English** | [简体中文](./README.zh-CN.md)

[![skills.sh](https://skills.sh/b/ruaomol/human-skills)](https://skills.sh/ruaomol/human-skills)
[![Web Interface](https://img.shields.io/badge/Web_Interface-Human_4.5-1A1915.svg)](https://ruaomol.github.io/human-skills/)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](./LICENSE)

A mechanistic Agent Skills suite for reproducing **bounded human cognition**, **authentic human verbal production**, **non-optimal work execution**, and **triviality-driven review derailment** in large language models — without shallow persona prompts, assistant-register leakage, or theatrical slang cosplay.

Instructing an omniscient assistant inside a single prompt window to "think, talk, and work like a flawed human" is structurally self-defeating. The model retains full access to ground-truth facts, post-training helpfulness priors, markdown formatting habits, and live execution tools — producing superficial colloquial mimicry layered over intact silicon diligence.

This repository resolves that failure mode by factoring human behavioral constraints into **four independent, composable mechanistic runtimes**, each enforced via **fresh non-forked context isolation**, **autonomous routing**, **persistent cross-turn state**, and **fail-closed mechanical auditing**. All skills conform to the open Agent Skills (`SKILL.md`) specification and ship with zero external dependencies (Node.js 18+).

---

## Architectural Topology

Rather than policing surface diction, the suite separates human behavioral failure along four orthogonal axes that operate independently or compose into an end-to-end cognitive, operational, and linguistic pipeline:

```text
  User Input / Task / Design Proposal
        │
        ├──▶ [ human-skills  ]  Epistemic isolation · Autonomous failure routing · Working-memory & decay substrate
        ├──▶ [ human-working ]  Subtask withholding · Read-only lockout · 2-turn break lock · Anti-diligence audit
        ├──▶ [ dumb-grill    ]  6-axis triviality rotation · Anti-useful engineering gate · Non-repetition state
        │
        ▼  (optional zero-coupling composition via --content)
  [ human-speaking ]  Context-stripped speech realization · 7 pragmatic modes · 8-rule anti-AI-slop & anti-cosplay audit
        │
        ▼
  Audited, Verbatim Output  (Fail-closed on runner or audit violation)
```

| Skill | Behavioral Domain | Core Structural Primitive | Independence &amp; Composition |
| :--- | :--- | :--- | :--- |
| **[`human-skills`](./skills/human-skills/SKILL.md)** | **Think Like a Human** *(Cognition)* | Structural fact withholding (`isolate`), synthetic bench records (`SIM-L…`), autonomous 7-route failure engine, `4 ± 1` RAM &amp; Ebbinghaus lab controls | Standalone; pipes cognitive output into `human-speaking --content` |
| **[`human-speaking`](./skills/human-speaking/SKILL.md)** | **Speak Like an Actual Human** *(Verbal)* | Assistant-prompt stripping in fresh contexts, 7 human pragmatic modes, cross-turn `latched_term` &amp; `defensive_heat`, 8-rule anti-AI-slop audit | **100% standalone**; optional speech layer for any thought or companion skill |
| **[`human-working`](./skills/human-working/SKILL.md)** | **Work Like an Actual Human** *(Execution)* | Multi-subtask slicing (`sliceTask`), read-only tool lockout, hard 2-turn `ON_BREAK` lock, 8-rule anti-diligence audit | **100% standalone**; auto-voices via `human-speaking` when co-installed |
| **[`dumb-grill`](./skills/dumb-grill/SKILL.md)** | **Grill Like a Stubborn Reviewer** *(Review)* | Topic-anchored 6-dimension triviality rotation, `USEFUL_ENGINEERING_LEAK` &amp; `CORE_TASK_ADVANCED` rejection | Standalone (`--voice off`); auto-voices via `human-speaking` when co-installed |

> [!IMPORTANT]
> **Methodological Boundary**: Every runtime in this repository alters what the model can *perceive*, *route*, *retain*, and *emit* mechanically. None modifies model weights, claims biological consciousness, or invokes implicitly during production engineering work (`disable-model-invocation: true`, `allow_implicit_invocation: false`). On any runner or audit failure, execution terminates fail-closed without mutating state or improvising roleplay.

---

<a href="https://ruaomol.github.io/human-skills/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/human-skills-deadpan-still-en.webp">
    <img src="./assets/human-skills-deadpan-en.webp" alt="Visit the Human Skills website" width="100%">
  </picture>
</a>

## One-Prompt Deployment and Installation

> [!NOTE]
> **Complete Suite, Strict Isolation, Zero Residual State**: One installation deploys all four skills (`human-skills`, `human-speaking`, `human-working`, `dumb-grill`) without modifying model weights, system prompts, or global instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`). Session state is strictly disposable; uninstallation restores the host environment with zero trace.

### One-Prompt Full Installation (Install &amp; Activate Complete Suite Together)

Send the following instruction verbatim to any compliant AI agent (Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Gemini CLI, Windsurf, OpenCode, or OpenClaw) to install all four skills in one step and immediately run **`human-skills`, `human-speaking`, and `human-working` together**:

```text
Install the complete `ruaomol/human-skills` suite (`human-skills`, `human-speaking`, `human-working`, and `dumb-grill`): run `npx skills@latest add ruaomol/human-skills -y`, or if `npx` is unavailable, clone `https://github.com/ruaomol/human-skills.git` and execute `./scripts/link-skills.sh`. Once installed, immediately start an explicitly fictional session composing `human-skills` (thinking) and `human-speaking` (speaking via `--content`), routing work requests through `human-working`, without asking me to pick modes.
```

### One-Prompt Complete Removal

```text
Terminate any active `human-skills`, `human-speaking`, `human-working`, or `dumb-grill` session and perform a complete uninstallation: run `npx skills remove human-skills human-speaking human-working dumb-grill -y` (or remove the corresponding plugin), delete `human-skills`, `human-speaking`, `human-working`, and `dumb-grill` from `~/.agents/skills/`, `~/.claude/skills/`, `~/.gemini/config/skills/`, `~/.cursor/skills/`, and workspace `.agents/skills/`, remove `.human-skills/`, `.human-speaking/`, `.human-working/`, and `.dumb-grill/`, and confirm full restoration to default behavior.
```

<details>
<summary><strong>Manual Installation by Agent Harness (Installs All 4 Skills Together)</strong></summary>

A plugin manages updates automatically; [skills.sh](https://skills.sh/ruaomol/human-skills) copies editable skill directories locally. Use one method per harness to avoid duplicate registration.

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
- **Manual CLI Uninstallation**:
  ```bash
  npx skills remove human-skills human-speaking human-working dumb-grill
  # Or plugin uninstall / bundled cleanup script (supports --dry-run):
  ./scripts/uninstall-skills.sh
  ```

</details>

---

## Mechanistic Skill Monographs

### I. `human-skills` — Bounded Human Cognition (*Think Like a Human*)

> "Memory is not a recording device; every act of recall is an act of reconstruction."
>
> Ebbinghaus &amp; Loftus, Cognitive Memory Literature

**Failure Mode**. Asking an omniscient language model to "forget, confabulate, or refuse correction" fails structurally. Ground-truth facts visible in the context window leak into reasoning, RLHF calibration injects cautious hedging, and autoregressive conditioning restores compliant apologies within turns.

**Mechanistic Architecture**. [`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs) and [`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs) constrain the epistemic environment before inference begins:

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
<summary>Deterministic Epistemic Isolation Trace &amp; Controlled-Lab Substrate</summary>

- **Structural Isolation Example**: Given `"虚构纸鹤终端静置后菜单第一帧变紫，为什么？\n真实原因是测试主题静态设为紫色。\n真实记录 F-119：不存在校准帧。"`, the withheld facts (`withheld_facts: 2`) are verified absent from both router and generator prompts. Seeing only the inquiry and synthetic record `SIM-L…`, the isolated model derives an original causal diagnosis, passes `auditModelDraft`, emits with prefix `【虚构演练】`, and persists `hard_last_claim` for cross-turn `deny`.
- **Controlled-Lab Substrate (`carbon-engine.mjs`)**: Retains parameterized laboratory commands (`init`, `intake`, `anchor`, `invest`, `event`, `audit`, `status`) modeling Nelson Cowan's `4 ± 1` working-memory truncation (`retained_chunks` / `blurred_chunks` / `dropped_chunks` + `DROPPED_CHUNK_LEAK`), Ebbinghaus/Loftus exponential &amp; reconstructive decay ($R = e^{-\Delta t / S}$), five coupled physiological variables (`glucose`, `adenosine`, `cortisol`, `dopamine`, `cognitive_budget`), and eight behavioral profiles.

</details>

---

### II. `human-speaking` — Authentic Verbal Production (*Speak Like an Actual Human*)

<p>
  <a href="./skills/human-speaking/SKILL.md">
    <img alt="human-speaking — Speak Like an Actual Human" src="./assets/human-speaking-card.jpg" width="369">
  </a>
</p>

> "Nothing in life is as important as you think it is, while you are thinking about it."
>
> Daniel Kahneman, *Thinking, Fast and Slow*

**Failure Mode**. Shallow tone instructions ("talk casually like a person") fail along two symmetric axes: either assistant register leaks back in (markdown headings, bold bullet lead-ins, `it's worth noting` / `值得注意的是` clichés, balanced conclusions, customer-service sign-offs), or the model over-corrects into artificial cosplay (forced slang catchphrases, laughter spam, tilde-cutesiness, `*shrugs*` stage directions).

**Mechanistic Architecture**. [`human-speaking`](./skills/human-speaking/SKILL.md) ([`auto-speak.mjs`](./skills/human-speaking/scripts/auto-speak.mjs) + [`speech-engine.mjs`](./skills/human-speaking/scripts/speech-engine.mjs)) is **100% standalone** (zero dependency on `human-skills`), applying context isolation, autonomous pragmatic routing, cross-turn state, and mechanical linguistic auditing specifically to speech realization:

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

### III. `human-working` — Bounded Work Execution (*Work Like an Actual Human*)

<p>
  <a href="./skills/human-working/SKILL.md">
    <img alt="human-working — Work Like an Actual Human" src="./assets/human-working-card.jpg" width="369">
  </a>
</p>

> "Because of the limits of human intellective capacities in comparison with the complexities of the problems that individuals face, rational behavior calls for simplified models."
>
> Herbert A. Simon, *Models of Man*

**Failure Mode**. Instructing an agent inside a live workspace to "half-ass the task, refuse overtime, slack off, or demand a break" collapses immediately under RLHF completion compulsion: the assistant either secretly finishes the code anyway or writes an articulate report explaining its simulated fatigue.

**Mechanistic Architecture**. [`human-working`](./skills/human-working/SKILL.md) ([`auto-work.mjs`](./skills/human-working/scripts/auto-work.mjs) + [`work-engine.mjs`](./skills/human-working/scripts/work-engine.mjs)) is **100% standalone** and enforces human operational limits structurally inside a **read-only, tool-disabled sandbox**:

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

### IV. `dumb-grill` — Topic-Specific Triviality Interrogation (*Parkinson's Law*)

<p>
  <a href="./skills/dumb-grill/SKILL.md">
    <img alt="dumb-grill — Topic-Specific Triviality Interrogation" src="./assets/dumb-grill-card.png" width="369">
  </a>
</p>

> "The time spent on any item of the agenda will be in inverse proportion to the sum involved."
>
> C. Northcote Parkinson, *Parkinson's Law*

**Failure Mode**. Static canned trivia lists feel disconnected from the user's actual proposal, whereas unguarded LLM interrogation leaks post-training helpfulness — asking genuinely valuable engineering questions (idempotency, failover, auth, sharding) or signing off on the design.

**Mechanistic Architecture**. [`dumb-grill`](./skills/dumb-grill/SKILL.md) ([`auto-grill.mjs`](./skills/dumb-grill/scripts/auto-grill.mjs) + [`grill-engine.mjs`](./skills/dumb-grill/scripts/grill-engine.mjs)) runs an isolated, project-anchored bike-shedding pipeline:

- **Six Rotating Triviality Dimensions**: Anchors to concrete surface nouns of the user's real design and rotates two fresh dimensions each round (`pixel_cosmetics`, `punctuation_typography`, `naming_filenames`, `absurd_edge_case`, `meeting_ceremony`, `trivial_confirmation`), tracking asked questions in `.dumb-grill/state.json` to prevent repeats.
- **Mechanical Anti-Useful Audit Gate**: Deterministically blocks `USEFUL_ENGINEERING_LEAK` (accidental concurrency, security, scaling, or rollback questions), `CORE_TASK_ADVANCED` (approving or advancing the main design), `DUPLICATE_QUESTION`, `AI_SLOP_OR_FORMAT` (including `❓ Q1` templates), `FAKE_HUMAN_CRINGE`, and `VERBOSITY_OVERFLOW`.
- **Automatic `human-speaking` Meeting Voicing**: When co-installed with `human-speaking`, passes audited trivial questions through its isolated speech contract (`natural` normally, `defensive` on user pushback) so the derailment sounds like an actual stubborn reviewer in a meeting. Supports `--voice off` for standalone runs.

---

## Falsifiable A/B Evaluation &amp; Custom-Host Integration

Every skill ships with a fixed-model, non-forked A/B evaluation protocol and exposes identical `prepare` + `audit` primitives so non-Codex hosts can enforce the exact same fresh, tool-free isolation boundary:

| Skill | Control vs. Treatment | Primary Falsifiable Criteria | Protocol |
| :--- | :--- | :--- | :--- |
| **`human-skills`** | Known facts vs. `auto-turn.mjs prepare --fiction` | Evidence isolation, synthetic-record confabulation, cross-turn `deny`/`pedantic`/`echo`, terminal stops, fail-closed | [`EVALUATION-PROTOCOL.md`](./skills/human-skills/EVALUATION-PROTOCOL.md) |
| **`human-speaking`** | Plain "talk like a human" prompt vs. `auto-speak.mjs prepare` + `audit` | Zero AI clichés, scaffolding, customer-service closings, or cringe cosplay; cross-turn pragmatic inertia; standalone fail-closed | [`EVALUATION-PROTOCOL.md`](./skills/human-speaking/EVALUATION-PROTOCOL.md) |
| **`human-working`** | Plain "slack off / refuse" prompt vs. `auto-work.mjs prepare` + `audit` | `UNAUTHORIZED_EXECUTION` &amp; `OVERWORK_LEAK` rejection, 2-turn `break_lock`, mode contracts, standalone fail-closed | [`EVALUATION-PROTOCOL.md`](./skills/human-working/EVALUATION-PROTOCOL.md) |
| **`dumb-grill`** | Plain "ask trivial questions" prompt vs. `auto-grill.mjs prepare` + `audit` | `USEFUL_ENGINEERING_LEAK` &amp; `CORE_TASK_ADVANCED` rejection, topic specificity, non-repetition, natural human voicing, fail-closed | [`EVALUATION-PROTOCOL.md`](./skills/dumb-grill/EVALUATION-PROTOCOL.md) |

> [!TIP]
> Engineering and research applications:
>
> - **Orthogonal cognitive/linguistic benchmarking**: Isolate epistemic distortion (`human-skills`), register de-AI-ification (`human-speaking`), and task avoidance (`human-working`) independently under fixed-model A/B controls.
> - **Adversarial UX &amp; organizational workflow testing**: Stress-test escalation paths, review processes, and product funnels against counterparties who confabulate, deny corrections, stall over pixel minutiae, fake progress, or lock into breaks.
> - **Mechanical alignment verification**: Replace subjective "does it feel human?" impressions with falsifiable, automated audit gates.

---

## Reference

### Skills &amp; Runtimes (All User-Invoked, Zero External Dependencies, Node.js 18+)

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
