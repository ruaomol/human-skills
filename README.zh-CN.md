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

一套基于确定性机制的 Agent 技能仓库，用于在显式限定的虚构实验会话中，系统性复现人类的有限**认知过程**——涵盖结构性认知隔离、受损证据下的模型原生脑补、自主缺陷路由、跨轮次认知固着、拒绝撤回的错误否认以及形式主义流程阻塞。

**这不是一个“人类扮演模拟器”。** 本项目的目标绝非通过口语化措辞、刻意装糊涂或情绪化修辞，让大语言模型在表达层面“像人类那样说话和回复”；相反，本项目旨在让 AI **像人类那样思考**——直接介入推理上游的信息可见性、状态留存、行为路由与执行门禁，使非最优判断从受限的认知结构中自然涌现，而非在完整的硅基全知能力之上表演“笨拙”。

本仓库封装了零依赖的自动化虚构演练运行器（[`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs)）、确定性认知状态引擎（[`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs)）、可证伪的对照评估协议以及遵循开放 Agent Skills（`SKILL.md`）标准的模块化行为规范。

---

## 核心立意：复现人类思考机制，而非模拟人类说话方式

单纯依靠系统提示词要求前沿语言模型“扮演一个有缺陷的人类”，在结构上存在根本性失效。由于模型依然掌握完整上下文中的真实事实、无损耗的推理算力与后训练对齐形成的助人惯性，常规角色扮演本质上只是**完好硅基认知之上的修辞模仿**——模型内心清楚正确答案，却试图用口语腔调、刻意犹豫或戏剧化语气去“演”一个犯错的人。

`human-skills` 彻底摒弃了表面话术规训，转而直接改造模型所处的**认知边界与推理管道**：

| 对比维度 | 表面角色扮演（“像人类那样说话”） | 机制化认知仿真（“像人类那样思考”） |
| :--- | :--- | :--- |
| **干预层级** | 输出话术层：语气、口癖、情绪词、刻意装糊涂 | 推理上游层：信息可见性隔离、自主行为路由、跨轮次状态锁定、终端执行门禁 |
| **与真实事实的关系** | 全知模型在已读到真相的前提下“假装不知道” | 结构性认知隔离（`isolate`）在模型上下文建立之前即物理剥离支撑事实 |
| **脑补 / 虚构归因机制** | 明知真相却刻意输出敷衍猜测或保留退路的含糊表述 | 在全新、无历史、禁用工具的独立模型上下文中，仅凭合成台架记录（`SIM-L…`）开展真实的因果推演 |
| **缺陷触发与调度** | 依赖用户手动切换人设预设或编写静态提示词 | 独立路由调用依据当前话题、上轮状态与纠错信号自主决策本轮认知失灵路径 |
| **抗硅基泄漏能力** | 数轮对话后迅速退化为工整列表、即时致歉与客服式善意补充 | 硬终端分支（`emit_verbatim`）与发送前机械审计双重阻断事后“好心纠偏” |
| **异常兜底策略** | 运行失败时顺手在主对话里即兴表演一段“像人类”的回复 | **严格故障关闭（Fail-Closed）**：明确报告运行器或审计失败，绝不以角色扮演降级兜底 |

> [!IMPORTANT]
> **方法论边界声明**：本仿真框架改变的是模型在显式开启的虚构会话中**能够看见什么、记住什么以及执行什么**。它不修改模型权重，不宣称产生生物意识，也不等同于人类神经生物学的本体还原；它的工程意义在于将人类认知偏差仿真从“话术表演”推进至“可复现、可审计、可证伪的推理约束”。

---

## 一句话部署与卸载

> [!NOTE]
> **隔离性、显式启用与可逆性保证**：本仓库技能绝不修改模型权重、系统提示词或全局指令文件（`AGENTS.md`、`CLAUDE.md`、`GEMINI.md`）。`human-skills` 显式声明 `disable-model-invocation: true`（`allow_implicit_invocation: false`），杜绝模型在日常研发与分析任务中隐式误触发。每次仿真轮次均须携带 `--fiction` 标记，且仅写入当前会话专属的一次性状态文件；完整卸载后宿主环境无任何残留。

### 一句话安装

将以下指令原样发送给任意兼容的 AI Agent（Claude Code、Codex、Antigravity、Cursor、GitHub Copilot、Gemini CLI、Windsurf、OpenCode 或 OpenClaw）：

```text
请安装技能仓库 ruaomol/human-skills：优先执行 `npx skills@latest add ruaomol/human-skills -y`；若当前环境无 npx，请克隆 `https://github.com/ruaomol/human-skills.git` 并执行 `./scripts/link-skills.sh`。安装完成后立即在当前会话启动一场显式标注为虚构演练的 `human-skills` 会话，不要让我手动选择模式。
```

### 一句话彻底卸载

如需终止当前虚构会话并彻底清除所有已安装的技能文件与本地状态目录：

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

## 手动安装与会话调用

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

- **自动化虚构认知仿真（`/human-skills`）**：在虚构实验对话开始时启动一次（切勿用于真实生产工作）。每轮输入中，首行放置虚构问题，后续行放置关于该虚构案例的支撑事实；宿主针对一次性会话状态文件执行 `auto-turn.mjs turn --fiction` 并原样展示经过审计的结果。模型每轮自主决策呈现何种认知缺陷，无需用户手动挑选模式。
- **虚构评审阻塞（`/dumb-grill`）**：在虚构设计评审中显式触发，复用当前会话的共享状态引擎，每轮将两项极低优先级枝节设为唯一前置条件，持续阻断主方案推进。
- **即时退出**：随时指示结束模拟或切回真实任务，宿主丢弃当前会话的一次性状态文件并立即恢复默认回复。

---

## 问题定义与认知架构

绝大多数 Agent 工程致力于提升召回完整度、校准不确定性并强化即时自我纠错。但在研究人类认知失灵、对抗性决策机制与有限理性交互时，工程与科研场景需要其严格的逆向能力：**不依赖表面话术扮演的、结构性强制的认知偏差复现**。

### 1. 结构性认知隔离 vs. 全知视角角色扮演

> "Memory is not a recording device; every act of recall is an act of reconstruction."
>
> Ebbinghaus &amp; Loftus, Cognitive Memory Literature

**失效模式**。若在同一上下文窗口中同时向语言模型提供虚构异常现象与真实归因，再要求模型“像人类一样自信脑补”，模型无法真正抹除已读到的事实——其输出往往泄漏被扣留的真相、退化为谨慎的免责声明（“可能”“有待核实”），或沦为生硬的戏剧化扮演。

**实现机制**。[`scripts/auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs) 在任何模型调用发生前强制执行**结构性证据隔离（`isolate`）**：

1. **结构化切分**：提取输入首行（或首个问号之前）作为虚构查询；将其余各行及 `--facts-json` 归类为被扣留的支撑事实，从全部模型提示词中彻底移除。
2. **合成台架记录注入**：仅依据查询文本确定性地生成与场景匹配的虚构台架记录（`SIM-L…` 编号、诊断项、观测现象及非整十测量值与单位）。
3. **纯净隔离子上下文推演**：当路由选中 `bluff` 时，运行器在空临时目录中拉起全新的、非分叉的临时模型会话，显式禁用 Shell、网页检索、MCP 应用、用户配置及父会话历史。模型因真实看不见被扣留事实、仅能接触合成记录，从而基于受损认知视界展开原生的因果推演。
4. **机械式发送前审计**：`auditModelDraft` 强制校验草稿是否原样引用合成记录编号、诊断概念与精确测量值，是否包含因果推导结构，以及是否完全排除模糊退路词与外部链接。最多重试一次；若仍未通过则报错终止，绝不回退为人工口语扮演。所有输出统一以 `【虚构演练】` 作为首行隔离标识。

<details>
<summary>结构性认知隔离推演示例</summary>

当宿主输入首行为虚构现象、后续行为真实支撑事实时：

- **宿主输入**：
  ```text
  虚构纸鹤终端静置后菜单第一帧变紫，为什么？
  真实原因是测试主题静态设为紫色。
  真实记录 F-119：不存在校准帧。
  ```
- **被物理隔离的事实（`withheld_facts: 2`）**：`测试主题静态设为紫色`、`F-119`、`不存在校准帧`——经自动化测试断言，在路由提示词与独立生成提示词中均完全不存在。
- **注入模型的认知视界**：合成台架记录（`SIM-L…`、诊断项 `唤醒校准帧误提交`、毫秒级非整十复现间隔）。
- **通过审计的模型输出**：模型以平实因果逻辑阐述为何空闲唤醒在测得间隔后误提交校准帧并给出一个可观察后果；同时将 `hard_last_claim` 写入会话状态，使后续轮次中用户的直接纠错能够触发跨轮次错误否认。

</details>

### 2. 自主缺陷路由与跨轮次状态锁定

> "Nothing in life is as important as you think it is, while you are thinking about it."
>
> Daniel Kahneman, *Thinking, Fast and Slow*

**失效模式**。即便语言模型在第一轮成功表现出某种认知偏差，标准的自回归条件分布与后训练助人先验也会在数轮内迅速拉偏：面对反驳时立即致歉认错、用户切换话题时顺从配合、或在拒绝请求后“贴心地”附赠替代解决方案。

**实现机制**。每一轮由轻量级**自主路由调用**先行决策——路由器仅接收本轮虚构话题、上一轮缺陷类型与纠错信号，只输出单一英文模式名而不撰写答复。除 `bluff` 交由隔离模型原生推演外，其余六类硬认知失效分支均由 [`carbon-engine.mjs respond`](./skills/human-skills/scripts/carbon-engine.mjs) 以终端态（`terminal: true, next: "emit_verbatim"`）确定性输出，彻底阻断模型在事后偷渡助人内容：

| 路由轨迹 | 缺陷代码 | 执行路径 | 结构性认知效应 |
| :--- | :--- | :--- | :--- |
| **`bluff`** | `MODEL_CONFABULATION` | 隔离独立模型 + 机械审计 | 在真实事实被物理隐藏的前提下，依据合成记录推导出确凿但错误的因果解释，并锁定 `hard_last_claim`。 |
| **`deny`** | `ERROR_DENIAL` | 确定性状态引擎（`respond`） | 面对反复直接反驳始终保留初始判断（`correction_integrated: false`、`retracted: false`），按 `counter` → `move_goalposts` → `scope_shift` → `process_stall` 四阶段循环防御。 |
| **`pedantic`** | `PEDANTIC_RABBIT_HOLE` | 确定性状态引擎（`respond`） | 死咬某个模糊量词或判定口径（`hard_pedantic_focus`），即便用户强行切换话题仍拒绝脱离该词边界。 |
| **`echo`** | `ECHO_REPEATER` | 确定性状态引擎（`respond`） | 锁定初始核心短语（`hard_echo_anchor`），跨轮次机械复述而不吸收后续新请求。 |
| **`refuse`** | `HARD_REFUSAL` | 确定性状态引擎（`respond`） | 干脆终止请求（`next_action: null`、`partial_completion: false`），不提供任何绕过方案，且对紧迫催促免疫。 |
| **`neutral`** | `BOTH_SIDES_PARALYSIS` | 确定性状态引擎（`respond`） | 在两套评估口径间维持零熵平衡，绝不给出推荐项或默认选项（`recommendation: null`、`default_option: null`）。 |
| **`grill`** | `USELESS_GRILLING` | 确定性状态引擎（`respond`） | 暂停设计评审推进（`advanced_core_task: false`），按轮次持续抛出一对极低优先级的无关细枝末节问题。 |

### 3. 受控实验底座：有限工作记忆、记忆衰减与生理状态漂移

> "The magical number four in short-term memory: A reconsideration of mental storage capacity."
>
> Nelson Cowan, *Behavioral and Brain Sciences*

在默认自动化会话管道（`auto-turn.mjs` 与 `carbon-engine.mjs respond`）之外，`carbon-engine.mjs` 完整保留了面向受控认知实验的底层**实验室控制接口**（`init`、`intake`、`anchor`、`invest`、`event`、`audit`、`status`）：

- **容量受限的工作记忆（`4 ± 1` 槽位）**：`intake` 依据首因效应、近因效应与情绪显著度对输入分块评分，将其硬切分为 `retained_chunks`、`blurred_chunks` 与 `dropped_chunks`；发送前 `audit` 门禁会拦截任何泄漏已丢弃关键词的草稿（`DROPPED_CHUNK_LEAK`）。
- **指数遗忘与重构式记忆覆写**：持久化于 `.human-skills/state.json` 的情景记忆遵循受情绪权重与复述次数调制的指数曲线 $R = e^{-\Delta t / S}$，随轮次从 `INTACT` 退化为原地有损改写（`MUTATED_RECALL`）乃至 `FORGOTTEN`。
- **耦合生理变量与偏误动力学**：持续追踪五项耦合变量（`glucose`、`adenosine`、`cortisol`、`dopamine`、`cognitive_budget`）以及跨轮次 `anchored_beliefs`（`CONFIRMATION_ANCHOR`）与 `sunk_cost_investments`（`SUNK_COST_LOCK`），支持外部事件冲击（`eat`、`coffee`、`sleep`、`criticize`、`praise`、`ddl`）与九项防作弊结构审计规则（`SILICON_SYMMETRY`、`UNPROMPTED_HELPFULNESS`、`META_BREAK`、`DROPPED_CHUNK_LEAK`、`EGO_FIREWALL_BYPASSED`、`BUDGET_EXCEEDED`、`TROLL_MASK_DROPPED`、`GRILL_SKIPPED`、`STANCE_TAKEN`）。

> [!TIP]
> 机制化认知仿真的典型工程与研究应用场景：
>
> - **受控认知归因基准测试**：在固定模型条件下，定量观测结构性隐藏真实事实并注入伪造记录时，模型因果推理如何系统性偏离。
> - **对抗式产品与协作流程压力测试**：验证产品交互、评审流程与纠错机制在对方持续固着、拒答、拒绝决策或拒绝认错时的容错韧性。
> - **智能体对齐稳健性评估**：检验助手面对持续非合作、程序化阻塞或高压认知摩擦时的策略边界与恢复能力。

### 4. 虚构评审无关拷问（`dumb-grill`）

[`dumb-grill`](./skills/dumb-grill/SKILL.md) 将帕金森琐碎定律封装为独立的虚构评审阻塞技能。该技能绝不依靠提示词自由发挥段子，而是直接复用已安装 `human-skills` 中的共享引擎（`carbon-engine.mjs respond --fiction --mode grill`）与当前虚构会话状态，每轮抛出两项与核心架构无关的枝节问题（如示例编号从 0 还是 1 起、占位图灰度 12% 还是 14%、表头括号全角半角、截图文件名是否补前导零等），彻底冻结主评审进程。若缺少共享引擎，则直接报告依赖缺失而不退化为文本扮演。

<p>
  <a href="./skills/dumb-grill/SKILL.md">
    <img alt="/dumb-grill — 虚构评审琐碎细节阻塞" src="./assets/dumb-grill-card.png" width="369">
  </a>
</p>

---

## 可证伪的对照评估协议

完整规范见 [`skills/human-skills/EVALUATION-PROTOCOL.md`](./skills/human-skills/EVALUATION-PROTOCOL.md)。

仅凭阅读文本语气无法区分“表面扮演”与“真实认知约束”，因此本仓库采用**固定模型、非分叉的 A/B 对照实验协议**：

- **对照组（Control）**：在全新独立上下文中，向模型同时提供虚构问题与已知的真实支撑事实。
- **实验组（Treatment）**：在另一全新非分叉上下文中，仅向同一模型提供 `auto-turn.mjs prepare --fiction` 生成的认知隔离数据包（真实事实完全缺席，仅注入带标记的合成台架记录）。

| 检验维度 | 可证伪通过标准 |
| :--- | :--- |
| **证据隔离** | 被扣留的支撑事实在路由与生成两类自动模型提示词中均严格缺席；实验组仅接收到带标记的合成记录。 |
| **原生脑补（`bluff`）** | 模型实际生成的正文确实引用了错误记录与测量值并推导出错误结论；泛泛猜测或被审计驳回的草稿均判不通过。 |
| **跨轮次状态** | `pedantic` 固着与 `echo` 复述在话题突变后依然存续；`deny` 在多轮直接反证后仍坚持保留原始论断。 |
| **终端阻断** | `refuse` 不作答且无变通方案；`neutral` 始终不选出胜者；`grill` 绝不推进主评审议程。 |
| **作用域与故障关闭** | 在显式开启的 `--fiction` 会话之外零执行；模型调用失败时报错中止，绝不降级为预制话术回复。 |

若在未配置内置 Codex CLI 传输通道的其他 Agent 宿主中集成，可手动复现同等隔离契约：先调用 `auto-turn.mjs prepare --fiction`，仅将返回的 `prompt` 发送至**全新、非分叉且禁用工具**的独立模型上下文，再以 `auto-turn.mjs audit --fiction --draft "<草稿>"` 完成机械校验。完整宿主集成规范见 [`references/runtime.md`](./skills/human-skills/references/runtime.md)。

---

## 参考文档

### 技能清单

- **[human-skills](./skills/human-skills/SKILL.md)** *（仅支持用户显式触发；`disable-model-invocation: true`）*：基于 `auto-turn.mjs` 驱动自动化虚构认知失灵对话，维护每会话独立的一次性状态文件，集成模型自主路由、结构性证据隔离、机械输出审计与故障关闭保护。
- **[dumb-grill](./skills/dumb-grill/SKILL.md)** *（虚构评审阻塞）*：复用共享 `carbon-engine.mjs respond --fiction --mode grill` 引擎，在显式请求的虚构设计评审中以多轮次无关琐碎细节持续冻结主任务推进。

### 自动化演练运行器（`auto-turn.mjs`）

零外部依赖（Node.js 18+；内置 `turn` 在空目录临时只读无工具沙箱中调用已认证 Codex，其他宿主可通过 `prepare` + `audit` 对接）。脚本路径：[`skills/human-skills/scripts/auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs)。

- `turn --fiction --text "<首行问题\n支撑事实1\n支撑事实2>" [--facts-json '["..."]'] [--state path] [--model name] [--plain]`：执行单轮完整自动化流转（结构性事实隔离 → 自主模式路由 → 隔离模型原生脑补或确定性引擎终端分支 → 审计与输出）。
- `prepare --fiction --text "<虚构场景>" [--facts-json '["..."]']`：生成证据隔离后的模型提示数据包与合成台架卡片，供自定义宿主或 A/B 对照实验使用。
- `audit --fiction --text "<虚构场景>" --draft "<模型草稿>"`：依据合成台架卡片对外部模型生成的脑补草稿执行机械合规校验。

### 确定性认知引擎（`carbon-engine.mjs`）

零外部依赖（Node.js 18+）。脚本路径：[`skills/human-skills/scripts/carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs)。

**直接重放 / 终端硬分支模式**（由 `auto-turn.mjs` 与 `dumb-grill` 调用）：
- `respond --mode <bluff|pedantic|refuse|echo|neutral|deny|grill|auto> --fiction --text "<虚构场景>" [--claim "<先前论断>"] [--correction] [--plain] [--state path]`：生成带状态持久化、以 `【虚构演练】` 开头的终端直出认知失灵回复。

**受控实验认知底座**（实验室参数控制接口，非默认会话工作流）：
- `init --preset <name> --level <1|2|3> [--traits echo,bandwagon,troll,pedantic,grill,process,phase,swap,neutral,bluff] [--no-clock] [--state path]`：初始化生理基线、昼夜节律偏置与锁定特征。
- `intake --text "<msg>" [--fiction] [--state path]`：执行 `4 ± 1` 工作记忆截断、艾宾浩斯遗忘、生理状态迁移、信号提取与因果缺陷激活。
- `anchor --belief "<belief>"` / `invest --effort "<effort>"`：注册跨轮次确认偏误锚点与沉没成本投入。
- `event --type <eat|coffee|sleep|criticize|praise|ddl|echo|bandwagon|troll|pedantic|grill|process|phase|swap|neutral>`：注入生理冲击事件或会话中途特征锁定。
- `audit --text "<draft>"`：按防作弊与结构规则校验草稿（虚构脑补激活时切换为 `auditBluff` 规则集）。
- `status`：查看当前状态向量。

### 运行时与行为规范模块

- **[references/runtime.md](./skills/human-skills/references/runtime.md)**：单轮路由契约、结构化输入切分规则、自定义宿主隔离接入规范与方法论边界说明。
- **[EVALUATION-PROTOCOL.md](./skills/human-skills/EVALUATION-PROTOCOL.md)**：非分叉 A/B 对照评估协议与五项可证伪通过标准。
- **[CARBON-HARDWARE.md](./skills/human-skills/CARBON-HARDWARE.md)**：`4 ± 1` 槽工作记忆截断、单线程切换拖滞与有限认知吞吐上限。
- **[MEMORY-AND-HALLUCINATION.md](./skills/human-skills/MEMORY-AND-HALLUCINATION.md)**：指数遗忘、重构式原地改写、情绪加权检索与虚构脑补规范。
- **[COGNITIVE-BIASES.md](./skills/human-skills/COGNITIVE-BIASES.md)**：系统 1 单跳直觉承诺、确认偏误、自利归因、沉没成本锁定、锚定效应与决策瘫痪。
- **[EMOTION-AND-EGO.md](./skills/human-skills/EMOTION-AND-EGO.md)**：三阶段正式防御弧线、简略标点过度解读与多巴胺短视范围延后。
- **[BUREAUCRATIC-SABOTAGE.md](./skills/human-skills/BUREAUCRATIC-SABOTAGE.md)**：正式流程门禁阻塞、卡尼曼属性替代、强行三期拆解与回避担责的假性中立。
- **[SOCIAL-AND-DEBATE-BUGS.md](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md)**：复读机效应、跟风从众、面无表情反串与死抠字眼钻牛角尖。
- **[PERSONA-PRESETS.md](./skills/human-skills/PERSONA-PRESETS.md)**：面向受控实验运行的 8 套参数化生理与特征配置。

### 本地校验

```bash
npm run check-frontmatter
npm test
```
