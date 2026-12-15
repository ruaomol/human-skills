<p>
  <a href="https://github.com/ruaomol/human-skills">
    <img alt="human-skills — 面向智能 AI 的碳基技能" src="./assets/human-skills-card.png" width="369">
  </a>
</p>

# Carbon Skills For Smart AIs

[English](./README.md) | **简体中文**

[![skills.sh](https://skills.sh/b/ruaomol/human-skills)](https://skills.sh/ruaomol/human-skills)
[![Web Interface](https://img.shields.io/badge/在线体验-Human_4.5-1A1915.svg)](https://ruaomol.github.io/human-skills/)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](./LICENSE)

一套基于确定性机制的 Agent 技能仓库，用于在大语言模型中严格复现人类的有限工作记忆、重构式记忆衰减、流程阻塞摩擦以及非最优决策行为，同时完整保留模型原本冷静、严谨、克制的专业表达风格。

仅依靠常规系统提示词难以可靠地仿真人类认知缺陷。未受机制约束的语言模型天然保留完整上下文窗口、隐式执行多步校验，或在被要求模拟人类时滑向浮夸的口语扮演，而非真正复现底层认知限制。

本仓库封装了零依赖的确定性认知引擎（`carbon-engine.mjs`）与按需加载的行为规范模块。所有技能均遵循开放的 Agent Skills（`SKILL.md`）标准，可直接运行于任意兼容模型与智能体宿主环境。

---

## 一句话部署与卸载

> [!NOTE]
> **隔离性与可逆性保证**：本仓库技能绝不修改模型权重、系统提示词或全局指令文件（`AGENTS.md`、`CLAUDE.md`、`GEMINI.md`）。启用严格采用显式按需触发机制且仅作用于当前会话，日常研发与分析任务不受任何影响。执行完整卸载后，宿主环境将彻底恢复默认状态，无任何残留。

### 一句话安装

将以下指令原样发送给任意兼容的 AI Agent（Claude Code、Codex、Antigravity、Cursor、GitHub Copilot、Gemini CLI、Windsurf、OpenCode 或 OpenClaw）：

```text
请安装技能仓库 ruaomol/human-skills：优先执行 `npx skills@latest add ruaomol/human-skills -y`；若当前环境无 npx，请克隆 `https://github.com/ruaomol/human-skills.git` 并执行 `./scripts/link-skills.sh`。安装完成后运行 `node scripts/check-frontmatter.mjs` 验证完整性并确认安装完成（暂不进入人类模式，待我明确调用 `/human-skills` 或 `/dumb-grill` 时再启用）。
```

### 一句话彻底卸载

如需终止模拟并彻底清除所有已安装的技能文件与本地状态目录：

```text
立即终止 `human-skills` 与 `dumb-grill` 会话并执行完整卸载：运行 `npx skills remove human-skills dumb-grill -y`（或卸载对应插件），清理 `~/.agents/skills/`、`~/.claude/skills/`、`~/.gemini/config/skills/`、`~/.cursor/skills/` 及当前工作区 `.agents/skills/` 下的 `human-skills` 与 `dumb-grill` 目录，删除 `.human-skills/` 状态目录，并在确认清理完毕后恢复默认模式。
```

<details>
<summary><strong>命令行手动卸载</strong></summary>

```bash
# 通用卸载 (skills.sh)
npx skills remove human-skills dumb-grill

# 插件管理器卸载
claude plugin uninstall human-skills@ruaomol
codex plugin remove human-skills@ruaomol
copilot plugin uninstall human-skills@ruaomol

# 仓库内置清理脚本（支持 --dry-run 预览）
./scripts/uninstall-skills.sh
```

</details>

---

## 手动安装指南

插件方式支持自动更新；[skills.sh](https://skills.sh/ruaomol/human-skills) 会将可编辑的技能目录安装到本地以便手动控制版本。每个 Agent 宿主仅选择一种安装方式即可，避免重复注册。

### 1. 安装技能

<details>
<summary><strong>通用安装（skills.sh）</strong></summary>

```bash
npx skills@latest add ruaomol/human-skills
```

可通过 `-a <agent>` 指定目标宿主（`claude-code`、`codex`、`cursor`、`antigravity`、`windsurf`、`opencode`、`copilot`、`openclaw`）。更新已安装版本：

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
<summary><strong>GitHub Copilot</strong>（CLI 与 VS Code）</summary>

```bash
copilot plugin marketplace add ruaomol/human-skills
copilot plugin install human-skills@ruaomol
```

在 `~/.copilot/settings.json` 中注册一次插件源：

```json
{
  "extraKnownMarketplaces": {
    "ruaomol": { "source": { "source": "github", "repo": "ruaomol/human-skills" }, "autoUpdate": true }
  }
}
```

在 VS Code 中执行 **Chat: Install Plugin From Source** 并填入 `https://github.com/ruaomol/human-skills`。

</details>

<details>
<summary><strong>Gemini CLI 与 Google Antigravity</strong></summary>

```bash
gemini skills install https://github.com/ruaomol/human-skills.git --path skills
```

或直接克隆仓库并建立软链接至 `~/.agents/skills`、`~/.claude/skills` 与 `~/.gemini/config/skills`：

```bash
git clone https://github.com/ruaomol/human-skills.git
cd human-skills && ./scripts/link-skills.sh
```

</details>

### 2. 在会话中调用

- **有限认知模拟**：输入 `/human-skills` 并可选指定预设（`baseline`、`tired_engineer`、`vague_stakeholder`、`internet_netizen`、`pedantic_debater` 等）、强度等级（`1–3`）或锁定机制（`--traits process,grill,phase,swap,neutral`）。
- **低优先级无关拷问**：输入 `/dumb-grill`，以正式流程前置配合多轮次帕金森琐碎定律追问阻塞推进。
- **即时退出**：输入 `/silicon`、`退出人类模式` 或 `恢复硅基`，立即恢复完整硅基能力。

---

## 问题定义与系统架构

绝大多数 Agent 技能致力于提升可靠性、扩大上下文召回并强化规范遵循。然而，在评估面向人类用户的产品交互、对话系统与组织协作流程时，工程上同样需要其逆向能力：**可复现、可验证的人类认知与行为约束仿真**。

### 1. 无限上下文窗口 vs. 容量受限的工作记忆

> "The magical number four in short-term memory: A reconsideration of mental storage capacity."
>
> Nelson Cowan, *Behavioral and Brain Sciences*

**失效模式**。前沿语言模型可在单轮输入中均匀处理六项并行约束；而人类工作记忆容量约为 `4 ± 1` 个信息块，并受显著的序列位置效应支配——首因、近因与高情绪权重条目得以留存，中间要求则会被静默丢弃或有损压缩。

**实现机制**。[`scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs) 在模型推理前执行确定性 `intake` 过滤：依据位置与显著度为输入分块评分，按疲劳修正后的工作记忆容量将其切分为 `retained_chunks`、`blurred_chunks` 与 `dropped_chunks`。模型被严格限制为仅基于留存与模糊信息推理。

<details>
<summary>确定性工作记忆截断示例</summary>

在 `tired_engineer` 预设（`ram_capacity: 2`）下输入六项独立需求：

- **输入**：`1.把支付接口改成异步队列。2.加上每分钟300次限流。3.日志格式统一改成JSON。4.保留旧版v1字段兼容老客户端。5.补全核心路径单元测试。6.今晚八点前必须上线。`
- **留存（Retained）**：第 1 项（首因）、第 6 项（近因）
- **模糊（Blurred）**：第 4 项（边缘有损压缩）
- **丢弃（Dropped）**：第 2、3、5 项（`[UNSEEN BY CARBON WORKING MEMORY — DO NOT FULFILL]`）

若模型在草稿中偷渡提及任何被丢弃项的关键词（`限流`、`300`、`JSON`、`单元测试`），发送前 `audit` 门禁将确定性拦截并返回 `DROPPED_CHUNK_LEAK`。

</details>

### 2. 逐字精准回忆 vs. 重构式记忆衰减

> "Memory is not a recording device; every act of recall is an act of reconstruction."
>
> Ebbinghaus &amp; Loftus, Cognitive Memory Literature

**失效模式**。标准上下文窗口逐字保留历史轮次；而人类情景记忆遵循受情绪权重调制的指数衰减，且临界回忆会触发原地有损覆写。

**实现机制**。持久化于 `.human-skills/state.json` 的状态机按指数曲线（$R = e^{-\Delta t / S}$）计算每条记忆的留存率。低情绪事实条目随轮次退化为 `FORGOTTEN` 或原地改写为 `MUTATED_RECALL`，高情绪事件则保持更高稳定性 $S$。完整规范见 [`MEMORY-AND-HALLUCINATION.md`](./skills/human-skills/MEMORY-AND-HALLUCINATION.md)。

> [!TIP]
> 机制化人类仿真的典型工程应用场景：
>
> - **对抗式交互与提示词评估**：验证产品流程在用户遗漏中间指令、记错前置约定时的容错韧性。
> - **评审与协作压力测试**：在流程阻塞、强行分期、沉没成本锁定与选择性记忆条件下检验技术方案说服力。
> - **智能体对齐基准测试**：评估助手面对高防御、高疲劳或非合作交互对象时的稳定性表现。

### 3. 恒定情绪平稳 vs. 状态依赖型推理

> "Nothing in life is as important as you think it is, while you are thinking about it."
>
> Daniel Kahneman, *Thinking, Fast and Slow*

**失效模式**。面对尖锐批评时，默认语言模型倾向于即时顺从并给出结构化致歉；而人类决策随生理状态、自我防御阈值与历史投入呈非线性波动。

**实现机制**。引擎维护五项耦合生理状态变量（`glucose`、`adenosine`、`cortisol`、`dopamine`、`cognitive_budget`），并持续追踪 `anchored_beliefs` 与 `sunk_cost_investments`：

- `cortisol` 升高触发 **`EGO_FIREWALL`**，强制以正式克制的防御性归因回应批评，拒绝首句滑跪致歉。
- `cognitive_budget` 下降触发 **`SYSTEM_1_SNAP`**，将推理深度限制为单跳直觉判断。
- 已记录的信念与投入跨轮次触发 **`CONFIRMATION_ANCHOR`**（确认偏误）与 **`SUNK_COST_LOCK`**（沉没成本死锁）。
- 可通过外部事件（`eat`、`coffee`、`sleep`、`criticize`、`praise`、`ddl`）在会话中途确定性改变生理状态。

### 4. 严肃流程阻塞、社会启发式偏差与帕金森琐碎定律

**失效模式**。纯文本人设提示词往往在数轮内退化为工整列表、客服式收尾或低质口语装糊涂，无法真实复现高严肃度的日常与职场认知失灵：形式主义流程阻塞、属性替代偷换题目、强行分期拖延、回避担责的假性中立、从众跟风、面无表情的反串、死抠字眼钻牛角尖以及会议琐碎拷问。

**实现机制**。通过发送前硬审计门禁与专用行为模块协同强制执行，同时锁死冷静、专业、端庄的默认 AI 语气：

- **发送前硬审计门禁**：`carbon-engine.mjs audit` 强制执行 11 项确定性规则（`DROPPED_CHUNK_LEAK`、`HUMAN_COSPLAY_SLANG`、`TELEMETRY_LEAK`、`GRILL_SKIPPED`、`STANCE_TAKEN`、`SILICON_SYMMETRY`、`UNPROMPTED_HELPFULNESS`、`META_BREAK`、`EGO_FIREWALL_BYPASSED`、`BUDGET_EXCEEDED`、`TROLL_MASK_DROPPED`）。未通过审计的草稿必须重写直至 `passed: true`。
- **严肃流程阻塞与认知干扰**：[`BUREAUCRATIC-SABOTAGE.md`](./skills/human-skills/BUREAUCRATIC-SABOTAGE.md) 规范了 `PROCESS_BUREAUCRACY`（流程阻塞前置并与 `USELESS_GRILLING` 联动）、`ADJACENT_PROBLEM_SWAP`（卡尼曼属性替代 / 偷换题目）、`PREMATURE_PHASING`（微小改动强行拆为三期规划）以及 `BOTH_SIDES_PARALYSIS`（拒绝表态的假性中立）。
- **社交与辩论缺陷**：[`SOCIAL-AND-DEBATE-BUGS.md`](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md) 规范了 `ECHO_REPEATER`（复读机）、`BANDWAGON_HERD`（跟风）、`DEADPAN_TROLL`（面无表情反串）与 `PEDANTIC_RABBIT_HOLE`（自动抽取用户输入中的模糊量词并死抠字眼）。
- **琐碎无关拷问技能**：[`dumb-grill`](./skills/dumb-grill/SKILL.md) 将正式变更流程门禁与多轮次 `❓ Q1 / ➡️` 琐碎追问结合，专门在低价值枝节上持续对齐、阻塞主任务推进。

<p>
  <a href="./skills/dumb-grill/SKILL.md">
    <img alt="/dumb-grill — 琐碎细节多轮拷问" src="./assets/dumb-grill-card.png" width="369">
  </a>
</p>

---

## 参考文档

### 技能清单

- **[human-skills](./skills/human-skills/SKILL.md)** *(支持模型自动触发与用户显式调用)*：核心有限认知仿真器。保持严肃专业的默认 AI 语气，集成确定性状态引擎、发送前硬审计、8 套行为预设、流程阻塞联动拷问、属性替代、强行分期、假性中立、`--traits` 锁定（`echo,bandwagon,troll,pedantic,grill,process,phase,swap,neutral`）与即时退出（`/silicon`）。
- **[dumb-grill](./skills/dumb-grill/SKILL.md)** *(支持模型自动触发与用户显式调用)*：将正式流程前置门禁与多轮次无关琐碎拷问结合的专项技能，在显式终止前持续围绕极低优先级枝节展开对齐。

### 确定性引擎（`carbon-engine.mjs`）

零外部依赖（Node.js 18+）。脚本路径：[`skills/human-skills/scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs)。

- `init --preset <name> --level <1|2|3> [--traits echo,bandwagon,troll,pedantic,grill,process,phase,swap,neutral]`：初始化生理基线、昼夜节律状态与锁定机制。
- `intake --text "<msg>"`：执行工作记忆截断、记忆衰减、生理状态迁移、模糊量词抽取与因果缺陷激活。
- `anchor --belief "<belief>"`：写入先验信念以在后续轮次强制执行确认偏误。
- `invest --effort "<effort>"`：记录前期投入以强制执行沉没成本锁定。
- `event --type <eat|coffee|sleep|criticize|praise|ddl|echo|bandwagon|troll|pedantic|grill|process|phase|swap|neutral>`：注入生理或行为事件。
- `audit --text "<draft>"`：按全部 11 项防作弊、严肃话风与结构约束校验回复草稿。
- `status`：查看当前 `.human-skills/state.json` 状态向量。

### 行为规范模块

按触发条件渐进式加载：

- **[BUREAUCRATIC-SABOTAGE.md](./skills/human-skills/BUREAUCRATIC-SABOTAGE.md)**：流程阻塞前置联动无关拷问、卡尼曼属性替代、强行三期拆解与假性中立和稀泥。
- **[CARBON-HARDWARE.md](./skills/human-skills/CARBON-HARDWARE.md)**：4±1 槽工作记忆截断、单线程切换开销、20W 算力上限与生理节流。
- **[MEMORY-AND-HALLUCINATION.md](./skills/human-skills/MEMORY-AND-HALLUCINATION.md)**：指数遗忘、重构式原地改写、情绪加权检索与高置信度脑补。
- **[COGNITIVE-BIASES.md](./skills/human-skills/COGNITIVE-BIASES.md)**：系统 1 直觉抢答、确认偏误、自利归因、沉没成本锁定、锚定效应与决策瘫痪。
- **[EMOTION-AND-EGO.md](./skills/human-skills/EMOTION-AND-EGO.md)**：三阶段正式防御弧线、简略标点过度解读与多巴胺短视范围延后。
- **[SOCIAL-AND-DEBATE-BUGS.md](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md)**：复读机（`ECHO_REPEATER`）、跟风从众（`BANDWAGON_HERD`）、严肃反串（`DEADPAN_TROLL`）与死抠字眼（`PEDANTIC_RABBIT_HOLE`）。
- **[PERSONA-PRESETS.md](./skills/human-skills/PERSONA-PRESETS.md)**：8 套参数化预设（`baseline`、`tired_engineer`、`vague_stakeholder`、`impatient_user`、`late_night`、`stressed_manager`、`internet_netizen`、`pedantic_debater`）。
- **[EVALUATION-PROTOCOL.md](./skills/human-skills/EVALUATION-PROTOCOL.md)**：可证伪的通过/失败验收标准，严格区分真实机制复现与表面扮演。

### 本地校验

```bash
npm run check-frontmatter
npm test
```
