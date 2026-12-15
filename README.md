<p>
  <a href="https://github.com/ruaomol/human-skills">
    <img alt="human-skills — Carbon Skills for Smart AIs" src="./assets/human-skills-card.png" width="369">
  </a>
</p>

# Carbon Skills For Smart AIs

[![skills.sh](https://skills.sh/b/ruaomol/human-skills)](https://skills.sh/ruaomol/human-skills)
[![Web Interface](https://img.shields.io/badge/Web_Interface-Human_4.5-1A1915.svg)](https://ruaomol.github.io/human-skills/)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](./LICENSE)

Mechanistic agent skills for reproducing bounded human cognition, memory decay, emotional interference, and non-optimal social behavior in large language models.

Simulating realistic human behavior with standard system prompts is structurally unreliable. Unconstrained language models retain complete context windows, execute multi-step verification implicitly, and default to high-compliance phrasing even when instructed to adopt a flawed persona.

This repository packages a zero-dependency deterministic cognitive runtime (`carbon-engine.mjs`) alongside modular, progressive-disclosure behavioral specifications. All skills conform to the open Agent Skills (`SKILL.md`) specification and run across any compliant model or agent harness.

---

## Single-Prompt Deployment and Removal

> [!NOTE]
> **Isolation and Reversibility Guarantee**: These skills never modify model weights, system prompts, or global instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`). Activation is strictly opt-in and session-scoped; normal engineering and analytical sessions remain unaffected. Complete removal restores the host environment with zero residual state.

### Single-Prompt Installation

Send either instruction verbatim to any supported AI agent (Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Gemini CLI, Windsurf, OpenCode, or OpenClaw):

**Chinese:**

```text
请安装技能仓库 ruaomol/human-skills：优先执行 `npx skills@latest add ruaomol/human-skills -y`；若当前环境无 npx，请克隆 `https://github.com/ruaomol/human-skills.git` 并执行 `./scripts/link-skills.sh`。安装完成后运行 `node scripts/check-frontmatter.mjs` 验证完整性并确认安装完成（暂不进入人类模式，待我明确调用 `/human-skills` 或 `/dumb-grill` 时再启用）。
```

**English:**

```text
Install the skill repository `ruaomol/human-skills`: run `npx skills@latest add ruaomol/human-skills -y`, or if `npx` is unavailable, clone `https://github.com/ruaomol/human-skills.git` and execute `./scripts/link-skills.sh`. Verify installation with `node scripts/check-frontmatter.mjs` and confirm readiness in standard mode (do not activate human simulation until explicitly invoked via `/human-skills` or `/dumb-grill`).
```

### Single-Prompt Removal

To terminate simulation and remove every installed file and local state artifact cleanly:

**Chinese:**

```text
立即终止 `human-skills` 与 `dumb-grill` 会话并执行完整卸载：运行 `npx skills remove human-skills dumb-grill -y`（或卸载对应插件），清理 `~/.agents/skills/`、`~/.claude/skills/`、`~/.gemini/config/skills/`、`~/.cursor/skills/` 及当前工作区 `.agents/skills/` 下的 `human-skills` 与 `dumb-grill` 目录，删除 `.human-skills/` 状态目录，并在确认清理完毕后恢复默认模式。
```

**English:**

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

## Installation

A plugin manages updates automatically. [skills.sh](https://skills.sh/ruaomol/human-skills) copies editable skill directories into your environment for manual version control. Use one installation method per agent to avoid duplicate skill registration.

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

- **Bounded-cognition simulation**: Invoke `/human-skills` with a preset (e.g., `baseline`, `tired_engineer`, `vague_stakeholder`, `internet_netizen`, `pedantic_debater`) and optional intensity level (`1–3`).
- **Low-priority interrogation simulation**: Invoke `/dumb-grill` to run round-based Parkinson's Law of Triviality questioning.
- **Immediate deactivation**: Enter `/silicon`, `退出人类模式`, or `恢复硅基` to return immediately to unconstrained model execution.

---

## Problem Statement and Architecture

Most agent skills optimize for higher reliability, broader recall, and stricter adherence to specifications. Evaluating human-facing software, conversational agents, and organizational workflows requires the inverse capability: **reproducible simulation of human cognitive and behavioral constraints**.

### 1. Unbounded Working Memory vs. Capacity-Limited Attention

> "The magical number four in short-term memory: A reconsideration of mental storage capacity."
>
> Nelson Cowan, *Behavioral and Brain Sciences*

**Failure Mode**. Frontier language models process six simultaneous constraints in a single prompt with uniform attention. Under cognitive load, human working memory (`4 ± 1` chunks) exhibits strong serial-position effects: primacy, recency, and emotionally salient clauses survive, while intermediate requirements are silently omitted or compressed.

**Mechanism**. [`scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs) executes a deterministic `intake` pass prior to model reasoning. Input clauses are scored by position and saliency, bounded by fatigue-adjusted RAM capacity, and partitioned into `retained_chunks`, `blurred_chunks`, and `dropped_chunks`. The agent is strictly constrained to reason exclusively over retained and blurred data.

<details>
<summary>Deterministic Intake Trace</summary>

Input of six discrete requirements under preset `tired_engineer` (`ram_capacity: 2`):

- **Input**: `1.把支付接口改成异步队列。2.加上每分钟300次限流。3.日志格式统一改成JSON。4.保留旧版v1字段兼容老客户端。5.补全核心路径单元测试。6.今晚八点前必须上线。`
- **Retained**: `#1` (primacy), `#6` (recency)
- **Blurred**: `#4` (`保留旧版v1字段兼容老客户端。`)
- **Dropped**: `#2`, `#3`, `#5` (`[UNSEEN BY CARBON WORKING MEMORY — DO NOT FULFILL]`)

Any subsequent attempt by the model to address dropped keywords (`限流`, `300`, `JSON`, `单元测试`) is deterministically rejected by the pre-send `audit` gate (`DROPPED_CHUNK_LEAK`).

</details>

### 2. Verbatim Context Recall vs. Reconstructive Memory Decay

> "Memory is not a recording device; every act of recall is an act of reconstruction."
>
> Ebbinghaus &amp; Loftus, Cognitive Memory Literature

**Failure Mode**. Standard context windows preserve earlier turns verbatim. Human episodic memory undergoes exponential retention decay mediated by emotional salience, and borderline recall actively overwrites stored traces with lossy approximations.

**Mechanism**. Session state persisted in `.human-skills/state.json` models episodic memory via exponential decay ($R = e^{-\Delta t / S}$). Low-emotion factual entries degrade into `FORGOTTEN` or undergo in-place lossy rewrite (`MUTATED_RECALL`), whereas high-emotion events maintain elevated stability $S$. Specification details reside in [`MEMORY-AND-HALLUCINATION.md`](./skills/human-skills/MEMORY-AND-HALLUCINATION.md).

> [!TIP]
> Engineering applications of mechanistic human simulation:
>
> - **Adversarial UX and prompt evaluation**: Measure whether product flows survive users who omit intermediate instructions and misrecall prior commitments.
> - **Stakeholder review simulation**: Stress-test technical proposals against shifting requirements, sunk-cost attachment, and selective recall.
> - **Agent alignment evaluation**: Benchmark assistant robustness when interacting with non-cooperative, fatigued, or biased counterparties.

### 3. Uniform Emotional Stability vs. State-Dependent Reasoning

> "Nothing in life is as important as you think it is, while you are thinking about it."
>
> Daniel Kahneman, *Thinking, Fast and Slow*

**Failure Mode**. When presented with blunt critique, default language models respond with immediate compliance and structured self-correction. Human decision-making varies non-linearly with physiological state, ego threat, and prior commitment.

**Mechanism**. The runtime tracks five coupled state variables (`glucose`, `adenosine`, `cortisol`, `dopamine`, `cognitive_budget`) alongside persistent `anchored_beliefs` and `sunk_cost_investments`:

- Elevated `cortisol` activates **`EGO_FIREWALL`**, enforcing defensive framing prior to narrow factual concessions.
- Reduced `cognitive_budget` enforces **`SYSTEM_1_SNAP`**, capping inference depth to single-hop heuristics.
- Persistent commitments trigger **`CONFIRMATION_ANCHOR`** and **`SUNK_COST_LOCK`** across subsequent turns.
- External shocks (`eat`, `coffee`, `sleep`, `criticize`, `praise`, `ddl`) shift biological parameters deterministically mid-session.

### 4. Prompt Drift, Social Heuristics, and Parkinson's Law of Triviality

**Failure Mode**. Purely descriptive persona prompts degrade within several turns back toward symmetric lists, unprompted offers of assistance, and cooperative meta-commentary, while failing to model common social and deliberative pathologies: low-effort phrase repetition, herd conformity, deadpan irony, terminological nitpicking, and meeting derailment over trivial details.

**Mechanism**. Enforcement combines a mandatory pre-send verification gate with specialized behavioral modules:

- **Pre-Send Audit Gate**: `carbon-engine.mjs audit` enforces eight deterministic checks (`DROPPED_CHUNK_LEAK`, `SILICON_SYMMETRY`, `SILICON_SERVILITY`, `UNPROMPTED_HELPFULNESS`, `META_BREAK`, `EGO_FIREWALL_BYPASSED`, `BUDGET_EXCEEDED`, `TROLL_MASK_DROPPED`). Drafts failing verification must be rewritten until `passed: true`.
- **Social and Debate Faults**: [`SOCIAL-AND-DEBATE-BUGS.md`](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md) formalizes `ECHO_REPEATER`, `BANDWAGON_HERD`, `DEADPAN_TROLL`, and `PEDANTIC_RABBIT_HOLE` (with automated extraction of ambiguous quantifiers from user input).
- **Triviality Interrogation Skill**: [`dumb-grill`](./skills/dumb-grill/SKILL.md) implements structured, round-based frontier questioning exclusively across low-priority or irrelevant decision branches, reproducing real-world bike-shedding resistance.

<p>
  <a href="./skills/dumb-grill/SKILL.md">
    <img alt="/dumb-grill — Relentless Triviality Interrogation" src="./assets/dumb-grill-card.png" width="369">
  </a>
</p>

---

## Reference

### Skills

- **[human-skills](./skills/human-skills/SKILL.md)** *(Model-invoked and User-invoked)*: Core bounded-cognition simulator preserving a deadpan professional AI voice while enforcing deterministic state management, mandatory pre-send auditing, 8 behavioral presets, procedural-gate bike-shedding interrogation, attribute substitution, premature phasing, false neutrality, `--traits` pinning (`echo,bandwagon,troll,pedantic,grill,process,phase,swap,neutral`), and immediate deactivation (`/silicon`).
- **[dumb-grill](./skills/dumb-grill/SKILL.md)** *(Model-invoked and User-invoked)*: Structured multi-round interrogation skill pairing formal procedural pre-gating with relentless interrogation over trivial, tangential, and low-leverage branches until explicitly terminated.

### Deterministic Engine (`carbon-engine.mjs`)

Zero external dependencies (Node.js 18+). Path: [`skills/human-skills/scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs).

- `init --preset <name> --level <1|2|3> [--traits echo,bandwagon,troll,pedantic,grill,process,phase,swap,neutral]`: Initialize biological profile, circadian baseline, and pinned behavioral modes.
- `intake --text "<msg>"`: Execute working-memory truncation, memory decay, state transition, pedantic target extraction, and causal defect activation.
- `anchor --belief "<belief>"`: Register a prior hypothesis to enforce cross-turn confirmation bias.
- `invest --effort "<effort>"`: Register prior effort to enforce sunk-cost retention.
- `event --type <eat|coffee|sleep|criticize|praise|ddl|echo|bandwagon|troll|pedantic|grill|process|phase|swap|neutral>`: Inject physiological or behavioral state transitions.
- `audit --text "<draft>"`: Validate draft compliance against all eleven anti-leak, deadpan-voice, and structural rules.
- `status`: Output the current `.human-skills/state.json` state vector.

### Behavioral Specification Modules

Loaded progressively via conditional context pointers:

- **[BUREAUCRATIC-SABOTAGE.md](./skills/human-skills/BUREAUCRATIC-SABOTAGE.md)**: Formal procedural pre-gating paired with trivial interrogation, Kahneman attribute substitution, premature three-phase roadmapping, and accountability-evading false neutrality.

- **[CARBON-HARDWARE.md](./skills/human-skills/CARBON-HARDWARE.md)**: Working-memory capacity limits, context-switch overhead, incremental output constraints, and physiological throttling.
- **[MEMORY-AND-HALLUCINATION.md](./skills/human-skills/MEMORY-AND-HALLUCINATION.md)**: Exponential decay, reconstructive recall mutation, salience-weighted retrieval, and gap confabulation.
- **[COGNITIVE-BIASES.md](./skills/human-skills/COGNITIVE-BIASES.md)**: System-1 heuristics, confirmation bias, self-serving attribution, sunk-cost lock-in, anchoring, choice overload, and XY-problem framing.
- **[EMOTION-AND-EGO.md](./skills/human-skills/EMOTION-AND-EGO.md)**: Three-stage defensive framing, implicit emotional objectives, dopamine-driven avoidance, and cross-turn affective spillover.
- **[SOCIAL-AND-DEBATE-BUGS.md](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md)**: Phrase repetition (`ECHO_REPEATER`), herd conformity (`BANDWAGON_HERD`), deadpan irony (`DEADPAN_TROLL`), terminological nitpicking (`PEDANTIC_RABBIT_HOLE`), slippery-slope extrapolation, keyword hijacking, and topic deflection.
- **[PERSONA-PRESETS.md](./skills/human-skills/PERSONA-PRESETS.md)**: Eight parameterized profiles (`baseline`, `tired_engineer`, `vague_stakeholder`, `impatient_user`, `late_night`, `stressed_manager`, `internet_netizen`, `pedantic_debater`).
- **[EVALUATION-PROTOCOL.md](./skills/human-skills/EVALUATION-PROTOCOL.md)**: Falsifiable Pass/Fail verification criteria distinguishing mechanistic reproduction from superficial mimicry.

### Local Validation

```bash
npm run check-frontmatter
npm test
```
