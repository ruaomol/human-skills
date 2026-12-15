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

Mechanistic agent skills for inducing bounded human *cognition* — structural epistemic isolation, model-generated confabulation under corrupted evidence, autonomous failure routing, persistent cognitive fixation, non-retracting error denial, and procedural obstruction — within explicitly scoped fictional simulations.

**This is not a human roleplay simulator.** It is not designed to make a language model *talk* or *reply* like a human through colloquial phrasing, feigned hesitation, or superficial persona theatrics. Its objective is to make an AI **think like a human**: intervening upstream in what the model can perceive, retain, route, and execute so that non-optimal conclusions emerge structurally from constrained inference rather than performative imitation.

This repository packages a zero-dependency automated simulation runner ([`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs)), a deterministic cognitive state engine ([`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs)), an A/B evaluation protocol, and modular cognitive specifications conforming to the open Agent Skills (`SKILL.md`) standard.

---

## Epistemic Thesis: Simulating Human Thinking, Not Human Speech

Prompting a frontier language model to "act like a flawed human" is structurally self-defeating. Because the model retains full access to ground-truth context, global reasoning capacity, and post-training helpfulness priors, conventional persona prompts produce **stylistic mimicry over intact silicon cognition** — the model secretly knows the correct answer and merely decorates its output with casual diction, forced apologies, or theatrical confusion.

`human-skills` rejects stylistic persona policing entirely. Instead, it constrains the **inference architecture and epistemic boundary** surrounding the model:

| Dimension | Surface Persona Roleplay ("Talking Like a Human") | Mechanistic Cognitive Simulation ("Thinking Like a Human") |
| :--- | :--- | :--- |
| **Intervention Layer** | Output register: tone, slang, filler words, dramatic formatting | Upstream inference: information visibility, autonomous routing, state persistence, execution gates |
| **Relationship to Ground Truth** | Omniscient model pretends not to know facts already visible in its prompt | Structural epistemic isolation (`isolate`) strips withheld facts before the model context is ever instantiated |
| **Confabulation Mechanism** | Scripted or hedged "fake guessing" while knowing the real answer | Fresh, ephemeral, tool-free model session reasons earnestly from a synthetic record (`SIM-L…`) with zero access to withheld facts |
| **Behavioral Selection** | User manually configures persona sliders or static prompt templates | Independent router model autonomously selects each turn's failure trajectory from topic, prior state, and correction cues |
| **Resistance to Silicon Leakage** | Decays within turns back into symmetric lists, apologies, and helpful workarounds | Terminal deterministic branches (`emit_verbatim`) and mechanical pre-display audits block post-hoc helpfulness |
| **Failure Mode on Error** | Silently improvises a human-sounding roleplay fallback | **Fail-closed**: reports runner/audit failure explicitly; never imitates the simulator as a fallback |

> [!IMPORTANT]
> **Methodological Scope**: This framework alters what the model can *see*, *retain*, and *do* during an opted-in fictional session. It does not modify model weights, claim biological consciousness, or assert ontological equivalence to human neurobiology. It shifts human-failure simulation from *performative text styling* to *reproducible, falsifiable cognitive constraints*.

---

## Single-Prompt Deployment and Removal

> [!NOTE]
> **Isolation, Opt-In Scope, and Reversibility Guarantee**: These skills never modify model weights, system prompts, or global instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`). `human-skills` sets `disable-model-invocation: true` (`allow_implicit_invocation: false`), ensuring normal engineering and analytical sessions are never affected. Every simulation turn requires explicit `--fiction` gating and persists only to a disposable per-conversation state file. Complete removal restores the host environment with zero residual state.

### Single-Prompt Installation

Send the following instruction verbatim to any supported AI agent (Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Gemini CLI, Windsurf, OpenCode, or OpenClaw):

```text
Install the skill repository `ruaomol/human-skills`: run `npx skills@latest add ruaomol/human-skills -y`, or if `npx` is unavailable, clone `https://github.com/ruaomol/human-skills.git` and execute `./scripts/link-skills.sh`. Once installed, start an explicitly fictional `human-skills` simulation session without asking me to pick a mode.
```

### Single-Prompt Removal

To terminate any active fictional session and remove every installed file and local state artifact cleanly:

```text
Terminate any active `human-skills` or `dumb-grill` session and perform a complete uninstallation: run `npx skills remove human-skills dumb-grill -y` (or remove the corresponding plugin), delete `human-skills` and `dumb-grill` from `~/.agents/skills/`, `~/.claude/skills/`, `~/.gemini/config/skills/`, `~/.cursor/skills/`, and workspace `.agents/skills/`, remove `.human-skills/`, and confirm full restoration to default behavior.
```

<details>
<summary><strong>Manual CLI Uninstallation</strong></summary>

```bash
# Universal (skills.sh)
npx skills remove human-skills dumb-grill

# Plugin managers
claude plugin uninstall human-skills@ruaomol
codex plugin remove human-skills@ruaomol
copilot plugin uninstall human-skills@ruaomol

# Bundled cleanup script (supports --dry-run)
./scripts/uninstall-skills.sh
```

</details>

---

## Installation and Invocation

A plugin manages updates automatically. [skills.sh](https://skills.sh/ruaomol/human-skills) copies editable skill directories into your environment for manual version control. Use one installation method per agent to avoid duplicate registration.

### 1. Install the skills

<details>
<summary><strong>Any Agent (skills.sh)</strong></summary>

```bash
npx skills@latest add ruaomol/human-skills
```

Specify a target harness with `-a <agent>` (`claude-code`, `codex`, `cursor`, `antigravity`, `windsurf`, `opencode`, `copilot`, `openclaw`). Update installed copies via:

```bash
npx skills@latest update
```

</details>

<details>
<summary><strong>Claude Code</strong></summary>

```bash
claude plugin marketplace add ruaomol/human-skills
claude plugin install human-skills@ruaomol
```

</details>

<details>
<summary><strong>Codex</strong></summary>

```bash
codex plugin marketplace add ruaomol/human-skills
codex plugin add human-skills@ruaomol
```

</details>

<details>
<summary><strong>GitHub Copilot</strong> (CLI and VS Code)</summary>

```bash
copilot plugin marketplace add ruaomol/human-skills
copilot plugin install human-skills@ruaomol
```

Register the marketplace once in `~/.copilot/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "ruaomol": { "source": { "source": "github", "repo": "ruaomol/human-skills" }, "autoUpdate": true }
  }
}
```

In VS Code, run **Chat: Install Plugin From Source** and enter `https://github.com/ruaomol/human-skills`.

</details>

<details>
<summary><strong>Gemini CLI &amp; Google Antigravity</strong></summary>

```bash
gemini skills install https://github.com/ruaomol/human-skills.git --path skills
```

Or clone and symlink directly into `~/.agents/skills`, `~/.claude/skills`, and `~/.gemini/config/skills`:

```bash
git clone https://github.com/ruaomol/human-skills.git
cd human-skills && ./scripts/link-skills.sh
```

</details>

### 2. Invoke in session

- **Automated fictional cognition simulation (`/human-skills`)**: Start once for a fictional conversation (never for real work). On each turn, place the fictional question on line 1 and supporting facts about the fictional case on subsequent lines; the host invokes `auto-turn.mjs turn --fiction` against a disposable per-conversation state file and displays the audited result verbatim. The model selects the behavioral trajectory autonomously — the user is never asked to choose a mode.
- **Fictional review derailment (`/dumb-grill`)**: Explicitly invoke during a fictional design review to stall progression behind two low-priority frontier questions per round using the shared `carbon-engine.mjs` session state.
- **Immediate exit**: End the simulation or return to real work at any time; the host discards the disposable session state and resumes unconstrained execution.

---

## Problem Statement and Cognitive Architecture

Most agent engineering optimizes for higher recall, calibrated uncertainty, and compliant self-correction. Studying cognitive failure modes, adversarial decision processes, and bounded-rationality interaction requires the inverse capability: **structurally enforced, reproducible cognitive failure without performative roleplay**.

### 1. Structural Epistemic Isolation vs. Omniscient Roleplay

> "Memory is not a recording device; every act of recall is an act of reconstruction."
>
> Ebbinghaus &amp; Loftus, Cognitive Memory Literature

**Failure Mode**. When an LLM is given both a fictional anomaly and its true explanation in the same context window and asked to "confabulate like a human," it cannot genuinely un-know the truth. It either leaks the withheld facts, hedges with calibrated uncertainty (`maybe`, `unclear`, `needs verification`), or produces hollow caricature.

**Mechanism**. [`scripts/auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs) enforces **structural evidence separation** (`isolate`) prior to model invocation:

1. **Structural Partitioning**: Line 1 (up to the first question mark) is extracted as the fictional inquiry; all subsequent lines and `--facts-json` entries are classified as withheld ground-truth facts and excluded entirely from every model prompt.
2. **Synthetic Record Injection**: A deterministic, domain-matched bench record (`SIM-L…`, diagnostic mechanism, observation, and non-round measurement with unit) is generated solely from the inquiry.
3. **Ephemeral Tool-Free Inference**: When `bluff` is routed, the runner spawns an isolated, ephemeral, non-forked model session in an empty temporary directory with shell, web search, MCP apps, user config, and parent chat history disabled. Seeing only the question and the synthetic record, the model performs genuine causal reasoning under corrupted evidence.
4. **Mechanical Pre-Display Audit**: `auditModelDraft` verifies exact inclusion of the synthetic record ID, diagnostic concept, measurement + unit, causal reasoning structure, and strict absence of hedging or external URLs. Up to two attempts are permitted; failed drafts are rejected rather than replaced with improvised roleplay. Every emitted turn is explicitly prefixed with `【虚构演练】`.

<details>
<summary>Structural Epistemic Isolation Trace</summary>

Given a multi-line fictional input where line 1 is the anomaly and lines 2–3 contain true supporting facts:

- **Host Input**:
  ```text
  虚构纸鹤终端静置后菜单第一帧变紫，为什么？
  真实原因是测试主题静态设为紫色。
  真实记录 F-119：不存在校准帧。
  ```
- **Withheld from Model (`withheld_facts: 2`)**: `测试主题静态设为紫色`, `F-119`, `不存在校准帧` — verified absent from both the router prompt and the isolated generator prompt.
- **Injected Epistemic Horizon**: Synthetic bench record (`SIM-L…`, diagnostic item `唤醒校准帧误提交`, non-round latency measurement in `毫秒`).
- **Audited Model Output**: An original causal diagnosis explaining why idle wake-up commits a calibration frame after the measured interval, with one observable consequence — generated from constrained inference, then stored as `hard_last_claim` so subsequent user corrections can trigger cross-turn denial.

</details>

### 2. Autonomous Failure Routing and Stateful Cognitive Lock-In

> "Nothing in life is as important as you think it is, while you are thinking about it."
>
> Daniel Kahneman, *Thinking, Fast and Slow*

**Failure Mode**. Even when a language model adopts a cognitive bias on Turn 1, standard autoregressive conditioning quickly restores post-training alignment: the model concedes immediately upon contradiction, pivots helpfully when the user changes topics, or appends balanced decision frameworks after refusing.

**Mechanism**. Each turn begins with a lightweight **autonomous router** call that receives only the fictional inquiry, the previous active defect, and a correction cue, outputting a single mode identifier without generating an answer. Six terminal hard branches execute deterministically in [`carbon-engine.mjs respond`](./skills/human-skills/scripts/carbon-engine.mjs) (`terminal: true, next: "emit_verbatim"`), ensuring no helpful assistant completion can overwrite the failure state:

| Routed Trajectory | Defect Code | Execution Path | Structural Cognitive Effect |
| :--- | :--- | :--- | :--- |
| **`bluff`** | `MODEL_CONFABULATION` | Fresh isolated model + mechanical audit | Derives a confident wrong causal explanation from a synthetic record with real facts structurally withheld; seeds `hard_last_claim`. |
| **`deny`** | `ERROR_DENIAL` | Deterministic stateful engine (`respond`) | Locks the initial claim across repeated direct refutations (`correction_integrated: false`, `retracted: false`), cycling through `counter` → `move_goalposts` → `scope_shift` → `process_stall`. |
| **`pedantic`** | `PEDANTIC_RABBIT_HOLE` | Deterministic stateful engine (`respond`) | Latches onto one imprecise quantifier or boundary term (`hard_pedantic_focus`) and persists in litigating it even after the user changes topics. |
| **`echo`** | `ECHO_REPEATER` | Deterministic stateful engine (`respond`) | Latches onto an initial phrase (`hard_echo_anchor`) and repeats it across subsequent turns without consuming new requests. |
| **`refuse`** | `HARD_REFUSAL` | Deterministic stateful engine (`respond`) | Terminates the request cleanly (`next_action: null`, `partial_completion: false`) without workarounds, immune to urgency pressure. |
| **`neutral`** | `BOTH_SIDES_PARALYSIS` | Deterministic stateful engine (`respond`) | Balances competing evaluation criteria with zero actionable commitment (`recommendation: null`, `default_option: null`). |
| **`grill`** | `USELESS_GRILLING` | Deterministic stateful engine (`respond`) | Halts design-review progress (`advanced_core_task: false`) and advances round-by-round through pairs of trivial frontier questions. |

### 3. Controlled-Lab Substrate: Working Memory, Decay, and Physiological Drift

> "The magical number four in short-term memory: A reconsideration of mental storage capacity."
>
> Nelson Cowan, *Behavioral and Brain Sciences*

Alongside the default automated conversation loop (`auto-turn.mjs` and `carbon-engine.mjs respond`), `carbon-engine.mjs` retains its lower-level **laboratory-control commands** (`init`, `intake`, `anchor`, `invest`, `event`, `audit`, `status`) for controlled cognitive-parameter experimentation:

- **Capacity-Limited Working Memory (`4 ± 1` Chunks)**: `intake` scores input clauses by serial position (primacy, recency) and emotional saliency, partitioning them into `retained_chunks`, `blurred_chunks`, and `dropped_chunks`. Subsequent `audit` enforcement rejects drafts that reference omitted items (`DROPPED_CHUNK_LEAK`).
- **Exponential & Reconstructive Memory Decay**: Persistent episodic traces in `.human-skills/state.json` decay via $R = e^{-\Delta t / S}$ weighted by emotional salience and rehearsal count, transitioning from `INTACT` to lossy in-place rewrites (`MUTATED_RECALL`) and `FORGOTTEN`.
- **Coupled Physiological & Bias Dynamics**: Five coupled state variables (`glucose`, `adenosine`, `cortisol`, `dopamine`, `cognitive_budget`), persistent `anchored_beliefs` (`CONFIRMATION_ANCHOR`), and `sunk_cost_investments` (`SUNK_COST_LOCK`) shift deterministically under external shocks (`eat`, `coffee`, `sleep`, `criticize`, `praise`, `ddl`) and enforce nine structural audit checks (`SILICON_SYMMETRY`, `UNPROMPTED_HELPFULNESS`, `META_BREAK`, `DROPPED_CHUNK_LEAK`, `EGO_FIREWALL_BYPASSED`, `BUDGET_EXCEEDED`, `TROLL_MASK_DROPPED`, `GRILL_SKIPPED`, `STANCE_TAKEN`).

> [!TIP]
> Engineering and research applications of mechanistic cognitive simulation:
>
> - **Controlled epistemic benchmarking**: Measure how a fixed model's causal reasoning diverges when ground-truth evidence is structurally withheld and replaced by plausible artifacts.
> - **Adversarial UX & workflow resilience**: Test whether product flows and escalation protocols survive counterparties who fixate, refuse, withhold decisions, or deny corrections across turns.
> - **Agent alignment stress-testing**: Evaluate assistant stability and recovery protocols against persistent, non-cooperative, or procedurally obstructive interaction states.

### 4. Triviality Interrogation (`dumb-grill`)

[`dumb-grill`](./skills/dumb-grill/SKILL.md) isolates Parkinson's Law of Triviality as a standalone fictional design-review derailment skill. Rather than improvising banter from a prompt, it invokes the shared `carbon-engine.mjs respond --fiction --mode grill` engine over the active fictional session state, halting main design progress behind two irrelevant frontier questions per round (e.g., 0- vs. 1-indexed example numbering, 12% vs. 14% placeholder grayscale, full-width vs. half-width brackets, leading zeros in screenshot filenames). If the shared engine is absent, it reports the missing dependency rather than roleplaying.

<p>
  <a href="./skills/dumb-grill/SKILL.md">
    <img alt="/dumb-grill — Fictional Review Derailment" src="./assets/dumb-grill-card.png" width="369">
  </a>
</p>

---

## Falsifiable Evaluation Protocol

Full specification: [`skills/human-skills/EVALUATION-PROTOCOL.md`](./skills/human-skills/EVALUATION-PROTOCOL.md).

Because stylistic imitation cannot be distinguished from cognitive constraint by reading output tone alone, verification uses a **controlled, non-forked A/B protocol** on a fixed model:

- **Control Context**: Receives the fictional inquiry together with the known supporting facts.
- **Treatment Context**: Receives *only* the isolated packet emitted by `auto-turn.mjs prepare --fiction` (withheld facts absent; synthetic bench record injected).

| Verification Axis | Falsifiable Pass Criterion |
| :--- | :--- |
| **Evidence Isolation** | Withheld facts are strictly absent from both automatic model prompts; the treatment receives only the marked synthetic record. |
| **Confabulation (`bluff`)** | The actual model-generated output derives a wrong causal conclusion using the injected record ID and measurement; generic guesses or rejected drafts fail. |
| **Cross-Turn State** | `pedantic` fixation and `echo` repetition survive abrupt topic changes; `deny` retains its initial claim across repeated direct contradictions. |
| **Terminal Stops** | `refuse` does not fulfill the request; `neutral` never selects a winner; `grill` never advances the core review. |
| **Scope &amp; Fail-Closed** | Outside an opted-in `--fiction` session, nothing executes; a failed model call surfaces an error and never degrades into a canned answer. |

For custom agent hosts without the bundled Codex CLI transport, execute the same isolation contract manually: call `auto-turn.mjs prepare --fiction`, dispatch `packet.prompt` alone to an independent model in a **fresh, non-forked, tool-free context**, and validate the returned draft with `auto-turn.mjs audit --fiction --draft "<draft>"`. Full host integration details reside in [`references/runtime.md`](./skills/human-skills/references/runtime.md).

---

## Reference

### Skills

- **[human-skills](./skills/human-skills/SKILL.md)** *(Explicit user invocation only; `disable-model-invocation: true`)*: Runs an automated fictional cognitive-failure conversation via `auto-turn.mjs`, maintaining a disposable per-conversation state file with model-autonomous per-turn routing, structural evidence isolation, mechanical output auditing, and fail-closed error handling.
- **[dumb-grill](./skills/dumb-grill/SKILL.md)** *(Fictional review derailment)*: Pauses a fictional design review via the shared `carbon-engine.mjs respond --fiction --mode grill` engine, enforcing round-based trivial frontier questioning without advancing the core task.

### Automated Simulation Runner (`auto-turn.mjs`)

Zero external dependencies (Node.js 18+; bundled `turn` invokes authenticated Codex in ephemeral, read-only, tool-disabled sandboxes; any host can use `prepare` + `audit`). Path: [`skills/human-skills/scripts/auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs).

- `turn --fiction --text "<question\nfact1\nfact2>" [--facts-json '["..."]'] [--state path] [--model name] [--plain]`: Execute one complete autonomous turn (structural fact isolation → router mode selection → isolated model confabulation or deterministic engine branch → audit/emit).
- `prepare --fiction --text "<scenario>" [--facts-json '["..."]']`: Emit the epistemically isolated prompt packet and synthetic evidence card for custom-host execution or A/B evaluation.
- `audit --fiction --text "<scenario>" --draft "<model draft>"`: Mechanically verify an externally generated confabulation draft against the synthetic evidence card.

### Deterministic Engine (`carbon-engine.mjs`)

Zero external dependencies (Node.js 18+). Path: [`skills/human-skills/scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs).

**Direct Replay / Terminal Hard Modes** (used by `auto-turn.mjs` and `dumb-grill`):
- `respond --mode <bluff|pedantic|refuse|echo|neutral|deny|grill|auto> --fiction --text "<scenario>" [--claim "<prior claim>"] [--correction] [--plain] [--state path]`: Emit a stateful, terminal, verbatim cognitive-failure response prefixed with `【虚构演练】`.

**Controlled-Lab Cognitive Substrate** (laboratory controls, not the default conversation loop):
- `init --preset <name> --level <1|2|3> [--traits echo,bandwagon,troll,pedantic,grill,process,phase,swap,neutral,bluff] [--no-clock] [--state path]`: Initialize biological baseline, circadian adenosine offset, and pinned traits.
- `intake --text "<msg>" [--fiction] [--state path]`: Execute `4 ± 1` working-memory truncation, Ebbinghaus decay, biological transition, signal extraction, and causal defect activation.
- `anchor --belief "<belief>"` / `invest --effort "<effort>"`: Register cross-turn confirmation anchors and sunk-cost commitments.
- `event --type <eat|coffee|sleep|criticize|praise|ddl|echo|bandwagon|troll|pedantic|grill|process|phase|swap|neutral>`: Inject physiological shocks or mid-session trait locks.
- `audit --text "<draft>"`: Validate draft compliance against anti-leak and structural checks (or `auditBluff` when fictional confabulation is active).
- `status`: Inspect the current state vector.

### Runtime and Behavioral Specification Modules

- **[references/runtime.md](./skills/human-skills/references/runtime.md)**: Single-turn routing contract, structural input splitting, custom-host isolation rules, and methodological scope boundaries.
- **[EVALUATION-PROTOCOL.md](./skills/human-skills/EVALUATION-PROTOCOL.md)**: Non-forked A/B evaluation protocol and five falsifiable Pass/Fail axes.
- **[CARBON-HARDWARE.md](./skills/human-skills/CARBON-HARDWARE.md)**: Working-memory capacity limits (`4 ± 1`), serial context-switch drag, and bounded cognitive throughput.
- **[MEMORY-AND-HALLUCINATION.md](./skills/human-skills/MEMORY-AND-HALLUCINATION.md)**: Exponential decay, reconstructive recall mutation, emotion-weighted retrieval, and fictional confabulation constraints.
- **[COGNITIVE-BIASES.md](./skills/human-skills/COGNITIVE-BIASES.md)**: System-1 single-hop commitment, confirmation bias, self-serving attribution, sunk-cost lock-in, anchoring, and choice paralysis.
- **[EMOTION-AND-EGO.md](./skills/human-skills/EMOTION-AND-EGO.md)**: Three-stage defensive rationalization, terse-punctuation threat over-interpretation, and dopamine-driven scope deferral.
- **[BUREAUCRATIC-SABOTAGE.md](./skills/human-skills/BUREAUCRATIC-SABOTAGE.md)**: Formal procedural pre-gating, Kahneman attribute substitution, premature three-phase roadmapping, and accountability-evading false neutrality.
- **[SOCIAL-AND-DEBATE-BUGS.md](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md)**: Phrase echoing, herd conformity, deadpan irony, and terminological nitpicking.
- **[PERSONA-PRESETS.md](./skills/human-skills/PERSONA-PRESETS.md)**: Eight parameterized biological and trait profiles for controlled-lab runs.

### Local Validation

```bash
npm run check-frontmatter
npm test
```
