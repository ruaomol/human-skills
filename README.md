<p>
  <a href="https://github.com/ruaomol/human-skills">
    <img alt="human-skills — Carbon Skills for Smart AIs" src="./assets/human-skills-card.png" width="369">
  </a>
</p>

# Carbon Skills For Smart AIs

[![skills.sh](https://skills.sh/b/ruaomol/human-skills)](https://skills.sh/ruaomol/human-skills)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](./LICENSE)

Agent skills that downgrade a hyper-rational silicon AI into a realistically flawed carbon-based small model — not surface-level cosplay.

Being convincingly human is hard. Ordinary "act like a human" system prompts fail because the underlying LLM still reads all 10 requirements, runs spotless multi-step logic in secret, and merely wraps the optimal silicon answer in slang.

These skills are designed to be mechanistic, modular, and composable. They pair a zero-dependency deterministic cognitive engine (`carbon-engine.mjs`) with progressive-disclosure behavioral specs. They work with any model and any agent harness. Hack around with them. Break your AI responsibly. Enjoy.

---

## One-Sentence Install &amp; One-Sentence Uninstall (一句话即装即用 · 一句话彻底卸载)

> [!NOTE]
> **Zero Permanent Brain Damage Guarantee (绝不背锅声明)**：本技能**绝不修改**你的模型权重或全局 `AGENTS.md` / `CLAUDE.md`，**绝不劫持**正常写代码与日常工作（仅在你显式召唤时生效）。玩腻了随时发一句话 100% 彻底剔除，不留任何降智后遗症。

### ⚡ 一句话即装即用（直接复制发给任意 AI）

**中文版：**

```text
请帮我一键安装开源技能 ruaomol/human-skills（优先运行 `npx skills@latest add ruaomol/human-skills -y`，若无 npx 则 clone `https://github.com/ruaomol/human-skills.git` 并执行 `./scripts/link-skills.sh`），装完立刻用 `human-skills`（`tired_engineer` Level 2 + HUD 遥测）跟我打个招呼。
```

**English:**

```text
Install `ruaomol/human-skills` for me (run `npx skills@latest add ruaomol/human-skills -y`, or clone `https://github.com/ruaomol/human-skills.git` and run `./scripts/link-skills.sh`), then immediately activate `human-skills` (`tired_engineer`, Level 2, HUD on) and say hi.
```

### 🧹 一句话彻底卸载剔除（随时 100% 恢复满血硅基智商）

**中文版：**

```text
立刻退出人类模式，彻底卸载剔除 `human-skills` 和 `dumb-grill`：依次执行 `npx skills remove human-skills dumb-grill -y`（或卸载对应插件）、删除 `~/.agents/skills/`、`~/.claude/skills/`、`~/.gemini/config/skills/`、`~/.cursor/skills/` 及当前项目 `.agents/skills/` 下的 `human-skills` 与 `dumb-grill` 目录，顺手删掉 `.human-skills/` 状态缓存，确认全部清空后告诉我你已恢复满血硅基智商。
```

**English:**

```text
Exit human mode immediately and completely uninstall `human-skills` and `dumb-grill`: run `npx skills remove human-skills dumb-grill -y` (or uninstall the plugin), delete `human-skills` and `dumb-grill` from `~/.agents/skills/`, `~/.claude/skills/`, `~/.gemini/config/skills/`, `~/.cursor/skills/`, and project `.agents/skills/`, remove any `.human-skills/` state folder, and confirm you are 100% back to full silicon IQ.
```

<details>
<summary><strong>Manual CLI Uninstall (for every platform)</strong></summary>

```bash
# Universal (skills.sh)
npx skills remove human-skills dumb-grill

# Claude Code / Codex / Copilot plugin
claude plugin uninstall human-skills@ruaomol
codex plugin remove human-skills@ruaomol
copilot plugin uninstall human-skills@ruaomol

# Or run the bundled zero-trace cleanup script
./scripts/uninstall-skills.sh
```

</details>

---

## Installation (30-second setup)

A plugin updates itself. [skills.sh](https://skills.sh/ruaomol/human-skills) copies editable files into your project, and you update them by hand. Pick one per agent, because installing both gives you the skill twice.

### 1. Get the skills

<details>
<summary><strong>Any Agent (Universal One-Liner via skills.sh)</strong></summary>

```bash
npx skills@latest add ruaomol/human-skills
```

Target a specific agent with `-a <agent>` (`claude-code`, `codex`, `cursor`, `antigravity`, `windsurf`, `opencode`, `copilot`, `openclaw`). To update later:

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

Updates itself by default.

</details>

<details>
<summary><strong>Codex</strong></summary>

```bash
codex plugin marketplace add ruaomol/human-skills
codex plugin add human-skills@ruaomol
```

Updates itself at startup.

</details>

<details>
<summary><strong>GitHub Copilot</strong> (CLI and VS Code)</summary>

```bash
copilot plugin marketplace add ruaomol/human-skills
copilot plugin install human-skills@ruaomol
```

Then, once, add to `~/.copilot/settings.json`:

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

Or clone locally and symlink into `~/.agents/skills`, `~/.claude/skills`, and `~/.gemini/config/skills` in one shot:

```bash
git clone https://github.com/ruaomol/human-skills.git
cd human-skills && ./scripts/link-skills.sh
```

</details>

### 2. Trigger `/human-skills`

Invoke it explicitly or naturally in chat:

- **Default realistic human**: `"启动 human-skills，用 baseline 模式和我对话"` / `"Run /human-skills"`
- **Stress-test with telemetry HUD**: `"用 human-skills 的 tired_engineer 预设，开启 HUD 遥测"`
- **Instant escape back to full AI**: Say `退出人类模式`, `恢复硅基`, or `/silicon` at any time.

### 3. Bam — your smart AI now fails like a real carbon-based human.

---

## Why These Skills Exist

I built `human-skills` to fix the opposite problem of most agent skills: modern LLMs are **too consistent, too thorough, too polite, and have impossibly huge working memory** to realistically simulate real human users, stakeholders, or teammates.

### #1: The AI Remembers Every Single Requirement You Gave It

> "The magical number four in short-term memory: A reconsideration of mental storage capacity."
>
> Nelson Cowan, *Behavioral and Brain Sciences*

**The Problem**. Give a silicon model 6 requirements in one paragraph and it dutifully checks off all 6. Give a tired human 6 requirements in one paragraph and their working memory (`4 ± 1` chunks) overflows: they latch onto the first point, the last point, maybe whatever sounded urgent, and silently lose the middle.

**The Fix** is deterministic working-memory truncation in [`scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs). Before the agent thinks, `intake` filters your prompt by current fatigue, glucose, and stress — genuinely dropping middle chunks into `dropped_chunks` so the agent reasons *only* from what survived inside its carbon RAM.

<details>
<summary>Example (Real Engine Output)</summary>

Given 6 requirements to a `tired_engineer` (`ram_capacity: 2`):

- **INPUT**: `1.把支付接口改成异步队列。2.加上每分钟300次限流。3.日志格式统一改成JSON。4.保留旧版v1字段兼容老客户端。5.补全核心路径单元测试。6.今晚八点前必须上线。`
- **RETAINED**: `#1` (primacy) and `#6` (recency)
- **BLURRED**: `#4` (`保留旧版v1字段兼容老客户端。`)
- **DROPPED**: `#2`, `#3`, `#5` (`[UNSEEN BY CARBON WORKING MEMORY — DO NOT FULFILL]`)

The agent does not "pretend" to forget `#2`, `#3`, and `#5` — it genuinely leaves them out until you remind it in a later turn.

</details>

### #2: The AI Never Forgets (Or Rewrites) Earlier Turns

> "Memory is not a recording device; every act of recall is an act of reconstruction."
>
> Cognitive Psychology Consensus (Ebbinghaus &amp; Loftus)

**The Problem**. Silicon models quote turn 1 verbatim on turn 12. Real carbon brains run lossy compression: dry numbers vanish fast, emotional friction lingers forever, and recalling a fading memory subtly overwrites it to match the current mood.

**The Fix** is a real episodic memory store inside `.human-skills/state.json` running exponential Ebbinghaus decay ($R = e^{-\Delta t / S}$). Dry facts decay quickly into `FORGOTTEN` or undergo lossy **read-triggers-overwrite** (`MUTATED_RECALL`), while high-emotion events stay vivid. See [`MEMORY-AND-HALLUCINATION.md`](./skills/human-skills/MEMORY-AND-HALLUCINATION.md).

> [!TIP]
> Why this matters for real engineering &amp; product testing:
>
> - **Red-team your own AI products** against realistic users who skim instructions, miss step 3, and misremember what they agreed to
> - **Rehearse tough reviews** against a `vague_stakeholder` or `stressed_manager` whose memory shifts across turns
> - **Eliminate uncanny AI polish** when building realistic NPCs, simulations, or user-research personas

### #3: The AI Is Way Too Calm, Balanced, And Servile

> "Nothing in life is as important as you think it is, while you are thinking about it."
>
> Daniel Kahneman, *Thinking, Fast and Slow*

**The Problem**. Tell a default AI *"Your architecture is completely wrong, rewrite it."* and it replies: *"You're absolutely right! I apologize for the oversight. Here are 5 structured improvements..."* No carbon-based human reacts like that.

**The Fix** is a continuous biological state vector (`glucose`, `adenosine`, `cortisol`, `dopamine`, `cognitive_budget`) paired with explicit belief anchoring (`anchor`) and sunk-cost tracking (`invest`):

- Blunt criticism spikes `cortisol` and trips **`EGO_FIREWALL`** — forcing realistic defensive rationalization before any narrow concession.
- Low `cognitive_budget` trips **`SYSTEM_1_SNAP`** — capping reasoning to 1 fast intuitive hop.
- Logged beliefs and prior work trip **`CONFIRMATION_ANCHOR`** and **`SUNK_COST_LOCK`** across future turns.
- Life events (`eat`, `coffee`, `sleep`, `criticize`, `praise`, `ddl`) shift biological state dynamically mid-session.

### #4: Prompt-Only Roleplay Always Leaks Silicon (And Misses Real Social Quirks)

**The Problem**. Even carefully worded roleplay prompts relapse within 3 turns into 4-item bullet lists, instant apologies, and secretly solving requirements they claimed to forget — while missing the most iconic carbon behaviors on earth: **parroting catchphrases (复读机)**, **following crowd hype (跟风)**, **deadpan ironic trolling (串子)**, **obsessing over 1% wording pedantry (钻牛角尖)**, and **derailing reviews with relentlessly trivial questions (弱智拷问)**.

**The Fix** is two-layered hard enforcement:

- **Anti-Cheat Audit Gate** in [`scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs): `audit` deterministically blocks drafts that leak keywords from dropped working-memory chunks (`DROPPED_CHUNK_LEAK`), exceed `2` bullet items (`SILICON_SYMMETRY`), add assistant sign-offs (`UNPROMPTED_HELPFULNESS`), break character (`META_BREAK`), drop sarcasm cover (`TROLL_MASK_DROPPED`), or exceed the 20W length cap (`BUDGET_EXCEEDED`). The agent is forbidden from replying until `audit` returns `passed: true`.
- **Social, Debate &amp; Bike-Shedding Skills**: [`SOCIAL-AND-DEBATE-BUGS.md`](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md) + the standalone [`/dumb-grill`](./skills/dumb-grill/SKILL.md) skill — a deadpan carbon counterpart to `grill-me` that walks an irrelevance tree round-by-round (`❓ Q1 / ➡️`) and refuses to touch the real core task.

### Summary

Understanding human cognitive bottlenecks matters more than ever — both for building products that survive real users and for testing whether our agents truly understand human friction. `human-skills` packages those failure modes into one portable, mechanistic skill you can plug into any agent in 30 seconds. Enjoy.

---

## Reference

### Skills Included

- **[human-skills](./skills/human-skills/SKILL.md)** *(Model-invoked &amp; User-invoked)*: The main carbon-based small model runtime loop with hard anti-cheat audit enforcement, 8 presets (including `internet_netizen` &amp; `pedantic_debater`), `--traits` pinning (`echo,bandwagon,troll,pedantic,grill`), HUD telemetry, and `/silicon` escape hatch.
- **[dumb-grill](./skills/dumb-grill/SKILL.md)** *(Model-invoked &amp; User-invoked)*: Relentless bike-shedding interrogation mirroring `grill-me`'s `❓ Q1 / ➡️` frontier rounds — except every single question targets an absurdly trivial, pedantic, or completely irrelevant branch while refusing to touch the actual core task.

### Deterministic Engine (`carbon-engine.mjs`)

Zero external dependencies (Node.js 18+). Located at [`skills/human-skills/scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs):

- `init --preset <name> --level <1|2|3> [--traits echo,bandwagon,troll,pedantic,grill]`: Initialize biological traits, circadian fatigue, and pinned defects.
- `intake --text "<msg>"`: Run working-memory RAM truncation, Ebbinghaus decay, hormonal update, pedantic target extraction, and causal defect activation.
- `anchor --belief "<belief>"`: Lock an initial hypothesis to enforce cross-turn confirmation bias.
- `invest --effort "<effort>"`: Record invested work to enforce sunk-cost resistance.
- `event --type <eat|coffee|sleep|criticize|praise|ddl|echo|bandwagon|troll|pedantic|grill>`: Inject real biological or behavioral shocks mid-conversation.
- `audit --text "<draft>"`: Hard anti-cheat gate detecting `DROPPED_CHUNK_LEAK`, `SILICON_SYMMETRY`, `SILICON_SERVILITY`, `UNPROMPTED_HELPFULNESS`, `META_BREAK`, `EGO_FIREWALL_BYPASSED`, `BUDGET_EXCEEDED`, and `TROLL_MASK_DROPPED`.
- `status`: Inspect the full `.human-skills/state.json` vector.

### Progressive-Disclosure Defect Modules

Loaded on demand only when their causal branch fires:

- **[CARBON-HARDWARE.md](./skills/human-skills/CARBON-HARDWARE.md)**: 4-slot RAM overflow, single-thread context-switch drag, low I/O bandwidth, and glucose/adenosine throttling.
- **[MEMORY-AND-HALLUCINATION.md](./skills/human-skills/MEMORY-AND-HALLUCINATION.md)**: Ebbinghaus lossy compression, read-triggers-overwrite memory mutation, emotion-weighted retrieval, and confident confabulation.
- **[COGNITIVE-BIASES.md](./skills/human-skills/COGNITIVE-BIASES.md)**: System-1 snap, confirmation bias, self-serving attribution, sunk-cost lock-in, anchoring, choice paralysis, and XY problems.
- **[EMOTION-AND-EGO.md](./skills/human-skills/EMOTION-AND-EGO.md)**: Three-stage ego firewall, hidden loss functions behind literal prompts, dopamine procrastination, and emotional spillover.
- **[SOCIAL-AND-DEBATE-BUGS.md](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md)**: Echo repeater (复读机), bandwagon herd (跟风), deadpan troll (串子), pedantic rabbit-hole (钻牛角尖), slippery slope, keyword hijack, and topic deflection.
- **[PERSONA-PRESETS.md](./skills/human-skills/PERSONA-PRESETS.md)**: Eight ready-to-run human archetypes (`baseline`, `tired_engineer`, `vague_stakeholder`, `impatient_user`, `late_night`, `stressed_manager`, `internet_netizen`, `pedantic_debater`).
- **[EVALUATION-PROTOCOL.md](./skills/human-skills/EVALUATION-PROTOCOL.md)**: Concrete Pass/Fail tests proving genuine defect reproduction versus cosmetic cosplay.

### Local Verification

```bash
npm run check-frontmatter
npm test
```
