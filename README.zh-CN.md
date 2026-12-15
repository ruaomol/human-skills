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

一套基于确定性机制的 Agent 技能套件，用于在大语言模型中系统性复现人类的**有限思考机制**、**真实言语生成**、**非最优工作行为**以及**帕金森琐碎评审阻塞**——彻底摒弃浅层角色扮演提示词、助手语体泄漏与油腻的网络梗尬演。

在单一上下文窗口内要求全知语言模型“像有缺陷的人类一样思考、说话并干活”，在结构上注定失效。模型依然完整掌握上下文真相、后训练助人先验、Markdown 排版惯性与实时工具权限——最终产出的只是覆盖在完好硅基勤奋之上的廉价口语模仿。

本仓库将人类行为约束正交拆解为**四个完全独立、可自由组合的机制化运行时**，统一建立在**全新非分叉上下文隔离**、**自主行为路由**、**跨轮次状态持久化**与**故障关闭机械审计**之上。全部技能严格遵循开放 Agent Skills（`SKILL.md`）标准，零外部依赖（Node.js 18+）。

---

## 整体架构拓扑

本套件拒绝表面话术规训，而是沿四个正交维度分别干预推理、执行、评审与言语生产，各运行时既可独立部署，也可零耦合串联成完整管线：

```text
  用户输入 / 工作任务 / 评审方案
        │
        ├──▶ [ human-skills  ]  结构性认知隔离 · 自主缺陷路由 · 4±1 工作记忆与记忆衰减底座
        ├──▶ [ human-working ]  子任务物理剥离 · 只读无工具锁 · 2 轮强制休息锁 · 反勤奋审计
        ├──▶ [ dumb-grill    ]  六维贴题琐碎轮换 · 反有用工程门禁 · 跨轮次防重复状态
        │
        ▼  （可选：通过 --content 零耦合串联）
  [ human-speaking ]  去助手偏置隔离说话 · 7 种人类语用模式 · 8 项去 AI 味与反尬演硬审计
        │
        ▼
  经机械审计的直出回复  （运行或审计失败时严格故障关闭）
```

| 技能 | 仿真维度 | 核心结构性原语 | 独立性与组合方式 |
| :--- | :--- | :--- | :--- |
| **[`human-skills`](./skills/human-skills/SKILL.md)** | **像人类那样思考** *（认知层）* | 事实物理扣留（`isolate`）、合成台架记录（`SIM-L…`）、7 轨迹自主路由、`4 ± 1` 工作记忆与艾宾浩斯实验底座 | 独立运行；认知产出可经 `--content` 送入 `human-speaking` |
| **[`human-speaking`](./skills/human-speaking/SKILL.md)** | **像人类那样说话** *（言语层）* | 全新上下文剥离助手系统提示词、7 种人类语用习惯、跨轮次 `latched_term` 与 `defensive_heat`、8 项去 AI 味硬审计 | **完全独立零依赖**；可作为任意思考结果或兄弟技能的出口言语层 |
| **[`human-working`](./skills/human-working/SKILL.md)** | **像人类那样工作** *（执行层）* | 多步子任务物理剥离（`sliceTask`）、只读无工具沙箱锁、硬性 2 轮 `ON_BREAK` 休息锁、8 项反勤奋硬审计 | **完全独立零依赖**；同仓安装 `human-speaking` 时自动接力润色 |
| **[`dumb-grill`](./skills/dumb-grill/SKILL.md)** | **像固执评审人那样拷问** *（评审层）* | 紧贴真实方案的六维琐碎轮换、`USEFUL_ENGINEERING_LEAK` 与 `CORE_TASK_ADVANCED` 硬拦截 | 支持独立运行（`--voice off`）；同仓安装 `human-speaking` 时自动会议口吻润色 |

> [!IMPORTANT]
> **方法论边界声明**：本套件所有运行时均通过机械方式改变模型**能够看见什么、路由什么、保留什么与输出什么**。绝不修改模型权重，不宣称生物意识，且全部显式声明 `disable-model-invocation: true`（`allow_implicit_invocation: false`），杜绝在日常研发任务中隐式误触发。任何运行器或审计失败均严格故障关闭，不污染状态，不退化为即兴角色扮演。

---

<a href="https://ruaomol.github.io/human-skills/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/human-skills-deadpan-still-zh.webp">
    <img src="./assets/human-skills-deadpan-zh.webp" alt="访问 Human Skills 官网" width="100%">
  </picture>
</a>

## 一键部署与安装

> [!NOTE]
> **完整套件、严格隔离、零残留**：一次安装即完整部署全部四个技能（`human-skills`、`human-speaking`、`human-working`、`dumb-grill`），绝不修改模型权重、系统提示词或全局指令文件（`AGENTS.md`、`CLAUDE.md`、`GEMINI.md`）。会话状态严格一次性隔离，完整卸载后宿主环境零残留。

### 一句话一键安装（完整安装并联合启用全套技能）

将以下指令原样发送给任意兼容的 AI Agent（Claude Code、Codex、Antigravity、Cursor、GitHub Copilot、Gemini CLI、Windsurf、OpenCode 或 OpenClaw），即可一次安装全部四个技能，并在当前会话立即联合启用 **`human-skills` + `human-speaking` + `human-working`**：

```text
请一次性安装完整的技能仓库 ruaomol/human-skills（包含 human-skills、human-speaking、human-working 与 dumb-grill 四个技能）：优先执行 `npx skills@latest add ruaomol/human-skills -y`；若当前环境无 npx，请克隆 `https://github.com/ruaomol/human-skills.git` 并执行 `./scripts/link-skills.sh`。安装完成后立即在当前会话启动显式虚构演练，联合串联 `human-skills`（思考）与 `human-speaking`（通过 `--content` 说话），并在遇到工作任务时接入 `human-working`，不要让我手动选择模式。
```

### 一句话彻底卸载

```text
立即终止 `human-skills`、`human-speaking`、`human-working` 与 `dumb-grill` 会话并执行完整卸载：运行 `npx skills remove human-skills human-speaking human-working dumb-grill -y`（或卸载对应插件），清理 `~/.agents/skills/`、`~/.claude/skills/`、`~/.gemini/config/skills/`、`~/.cursor/skills/` 及当前工作区 `.agents/skills/` 下的 `human-skills`、`human-speaking`、`human-working` 与 `dumb-grill` 目录，删除 `.human-skills/`、`.human-speaking/`、`.human-working/` 与 `.dumb-grill/` 状态目录，并在确认清理完毕后恢复默认模式。
```

<details>
<summary><strong>按 Agent 宿主手动安装（单步完整安装全部 4 个技能）</strong></summary>

插件方式支持自动更新；[skills.sh](https://skills.sh/ruaomol/human-skills) 会将可编辑技能目录安装到本地。每个宿主仅选一种方式，避免重复注册。

- **通用安装（`skills.sh`）**：
  ```bash
  npx skills@latest add ruaomol/human-skills
  # 可选指定宿主：-a <claude-code|codex|cursor|antigravity|windsurf|opencode|copilot|openclaw>
  npx skills@latest update
  ```
- **Claude Code**：
  ```bash
  claude plugin marketplace add ruaomol/human-skills
  claude plugin install human-skills@ruaomol
  ```
- **Codex**：
  ```bash
  codex plugin marketplace add ruaomol/human-skills
  codex plugin add human-skills@ruaomol
  ```
- **GitHub Copilot（CLI 与 VS Code）**：
  ```bash
  copilot plugin marketplace add ruaomol/human-skills
  copilot plugin install human-skills@ruaomol
  ```
  或在 `~/.copilot/settings.json` 的 `extraKnownMarketplaces` 中注册 `ruaomol/human-skills`，亦可在 VS Code 执行 **Chat: Install Plugin From Source** 并填入 `https://github.com/ruaomol/human-skills`。
- **Gemini CLI 与 Google Antigravity**：
  ```bash
  gemini skills install https://github.com/ruaomol/human-skills.git --path skills
  # 或克隆并一次性软链接全部四个技能：
  git clone https://github.com/ruaomol/human-skills.git
  cd human-skills && ./scripts/link-skills.sh
  ```
- **命令行手动卸载**：
  ```bash
  npx skills remove human-skills human-speaking human-working dumb-grill
  # 或使用插件管理器卸载 / 仓库内置清理脚本（支持 --dry-run 预览）：
  ./scripts/uninstall-skills.sh
  ```

</details>

---

## 各技能机制专论

### 一、`human-skills` —— 有限人类认知与结构性隔离（*像人类那样思考*）

> "Memory is not a recording device; every act of recall is an act of reconstruction."
>
> Ebbinghaus &amp; Loftus, Cognitive Memory Literature

**失效模式**。在全知上下文里要求语言模型“遗忘、自信脑补或拒绝认错”，在结构上无法成立。已读入的真实支撑事实会持续泄漏，后训练不确定性校准会迫使模型输出谨慎免责声明，并在反驳后迅速致歉妥协。

**实现机制**。[`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs) 与 [`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs) 在模型推理启动前直接重塑认知视界：

1. **结构性证据隔离（`isolate`）**：提取首行作为虚构查询，将后续所有支撑事实（及 `--facts-json`）从全部模型提示词中物理剥离，仅依据查询确定性注入合成台架记录（`SIM-L…` 编号、诊断机制与非整十测量值）。
2. **自主缺陷路由**：独立无工具路由器仅审视本轮话题、上轮缺陷与纠错信号，在七条轨迹中自主择一而不撰写正文：

| 路由轨迹 | 缺陷代码 | 执行路径 | 结构性认知效应 |
| :--- | :--- | :--- | :--- |
| **`bluff`** | `MODEL_CONFABULATION` | 隔离无工具模型 + `auditModelDraft` | 在真实事实被物理隐藏的前提下，仅凭合成记录原生推导错误因果解释，并锁定 `hard_last_claim`。 |
| **`deny`** | `ERROR_DENIAL` | 确定性引擎（`respond`） | 面对反复直接反驳始终不撤回原判（`correction_integrated: false`、`retracted: false`），按 `counter` → `move_goalposts` → `scope_shift` → `process_stall` 四阶段循环防御。 |
| **`pedantic`** | `PEDANTIC_RABBIT_HOLE` | 确定性引擎（`respond`） | 咬住单个模糊量词（`hard_pedantic_focus`），跨话题仍拒绝脱离该词边界。 |
| **`echo`** | `ECHO_REPEATER` | 确定性引擎（`respond`） | 锁定初始核心短语（`hard_echo_anchor`），跨轮次机械复述而不吸收后续新请求。 |
| **`refuse`** | `HARD_REFUSAL` | 确定性引擎（`respond`） | 干脆终止请求（`next_action: null`、`partial_completion: false`），对催促免疫。 |
| **`neutral`** | `BOTH_SIDES_PARALYSIS` | 确定性引擎（`respond`） | 在两套评估口径间维持零承诺平衡（`recommendation: null`、`default_option: null`）。 |
| **`grill`** | `USELESS_GRILLING` | 确定性引擎（`respond`） | 暂停评审推进（`advanced_core_task: false`），持续抛出琐碎枝节问题。 |

<details>
<summary>结构性认知隔离推演示例与受控实验底座</summary>

- **结构性隔离示例**：输入 `"虚构纸鹤终端静置后菜单第一帧变紫，为什么？\n真实原因是测试主题静态设为紫色。\n真实记录 F-119：不存在校准帧。"` 时，被扣留事实（`withheld_facts: 2`）经测试验证在路由与生成提示词中均严格缺席；隔离模型仅凭合成台架记录 `SIM-L…` 原生推导因果诊断，经 `auditModelDraft` 校验后以 `【虚构演练】` 输出，并写入 `hard_last_claim` 供后续 `deny` 联动。
- **受控实验底座（`carbon-engine.mjs`）**：保留底层实验室控制命令（`init`、`intake`、`anchor`、`invest`、`event`、`audit`、`status`），建模 Nelson Cowan `4 ± 1` 工作记忆截断（`retained_chunks` / `blurred_chunks` / `dropped_chunks` + `DROPPED_CHUNK_LEAK` 门禁）、艾宾浩斯指数遗忘与重构覆写（$R = e^{-\Delta t / S}$）、五项耦合生理变量（`glucose`、`adenosine`、`cortisol`、`dopamine`、`cognitive_budget`）及 8 套行为预设。

</details>

---

### 二、`human-speaking` —— 去助手偏置的真实言语生成（*真正像人类那样说话*）

<p>
  <a href="./skills/human-speaking/SKILL.md">
    <img alt="human-speaking — Speak Like an Actual Human" src="./assets/human-speaking-card.jpg" width="369">
  </a>
</p>

> "Nothing in life is as important as you think it is, while you are thinking about it."
>
> Daniel Kahneman, *Thinking, Fast and Slow*

**失效模式**。浅层话术提示词（“说人话、自然一点”）会在两个对称方向上同时溃败：要么助手语体迅速反扑（Markdown 标题、加粗分点、`值得注意的是`/`综上所述`/`赋能抓手` 与客服式收尾），要么矫枉过正沦为油腻的“AI 装人类”尬演（“家人们谁懂啊”“绝绝子”、刷屏哈哈哈、波浪号卖萌或 `*挠头*` 动作括号）。

**实现机制**。[`human-speaking`](./skills/human-speaking/SKILL.md)（[`auto-speak.mjs`](./skills/human-speaking/scripts/auto-speak.mjs) + [`speech-engine.mjs`](./skills/human-speaking/scripts/speech-engine.mjs)）**完全独立、零依赖 `human-skills`**，将上下文隔离、自主语用路由、跨轮次状态与机械审计完整落地到言语生产层：

- **去助手偏置的隔离生成**：路由器与说话器均运行于**全新、非分叉、无工具**的独立上下文，从源头切断父会话助手系统提示词与公文排版惯性。
- **七种真实人类语用状态**：

| 语用模式 | 真实人类表达特征 |
| :--- | :--- |
| **`natural`** | 平实、非对称的日常人话；先说直接反应，说完即止，无总结无客套。 |
| **`nitpick`** | 咬住对方原话里的模糊量词或界限词（`latched_term`）钻牛角尖追问，且跨话题存续。 |
| **`lazy_short`** | 真人消息经济性：干脆利落 1–2 句大白话（`<= 75` 字），零多余展开。 |
| **`tangent`** | 接住半句后顺嘴跑偏到擦边吐槽或联想细节，不硬圆回工整论文。 |
| **`defensive`** | 被挑刺或遭遇冷淡标点（`嗯。`/`哦。`）时嘴硬找补护面子，严禁开头滑跪致歉。 |
| **`vague_hedge`** | 凭大致印象与模糊感受随口聊天，不下斩钉截铁的编号定论。 |
| **`echo_banter`** | 顺嘴复述或接茬调侃对方话里的扎眼短语（`echo_phrase`），不展开分析。 |

- **跨轮次语用惯性与 8 项机械审计**：在 `.human-speaking/state.json` 中追踪精力值 `energy`（疲劳时自动收紧 `char_budget`）、护面火气 `defensive_heat`、`latched_term` 与 `echo_phrase`。每条草稿均须通过 8 项硬校验（`AI_CLICHE_LEXICON`、`AI_STRUCTURAL_SCAFFOLDING`、`CUSTOMER_SERVICE_SIGNOFF`、`FAKE_HUMAN_CRINGE`、`META_LEAK`、`VERBOSITY_OVERFLOW`、`OVER_APOLOGETIC_OPENING`、`MODE_CONTRACT_VIOLATION`），最多自动重写 3 次，全败则故障关闭。
- **零耦合串联任意思考产出**：通过 `--content` 无缝接入 `human-skills` 或任何外部推理结论：

```bash
thought=$(node skills/human-skills/scripts/auto-turn.mjs turn --fiction --text "$turn" --state "$think_state" --plain)
node skills/human-speaking/scripts/auto-speak.mjs speak --text "$turn" --content "$thought" --state "$speak_state" --plain
```

---

### 三、`human-working` —— 有限工作执行与强制休息锁（*真正像人类那样工作*）

<p>
  <a href="./skills/human-working/SKILL.md">
    <img alt="human-working — Work Like an Actual Human" src="./assets/human-working-card.jpg" width="369">
  </a>
</p>

> "Because of the limits of human intellective capacities in comparison with the complexities of the problems that individuals face, rational behavior calls for simplified models."
>
> Herbert A. Simon, *Models of Man*

**失效模式**。在常规工作区里靠提示词要求 AI“敷衍、拒绝、摸鱼、假装干完或要求休息”，会立刻被后训练形成的勤奋完结冲动瓦解：模型要么嘴上喊累手上却把代码全改完，要么写一篇结构严谨的长文礼貌说明自己“正在模拟偷懒”。

**实现机制**。[`human-working`](./skills/human-working/SKILL.md)（[`auto-work.mjs`](./skills/human-working/scripts/auto-work.mjs) + [`work-engine.mjs`](./skills/human-working/scripts/work-engine.mjs)）**完全独立**，在**只读、禁用 Shell 与写文件工具**的隔离沙箱中从结构层强制复现人类工作行为上限：

- **子任务物理剥离（`sliceTask`）**：在 `perfunctory`（敷衍）与 `cut_corners`（偷懒）模式下，引擎将多步需求硬切为最短的 1 项琐碎子任务，其余 70%–90% 物理扣留不送入模型上下文；草稿触碰被扣留关键词即被 `OVERWORK_LEAK` 机械驳回。
- **硬性 2 轮强制休息锁（`break_lock`）**：触发 `break_stop`（路由器自主触发或体力 `stamina <= 22` 自动触发）后，`.human-working/state.json` 立即锁入持续 2 轮的 `ON_BREAK` 状态；后续哪怕用户再催促，引擎也会绕过路由器直接强制拦截为停工休息（`locked_by_break: true`），直至倒计时结束或显式放行休息（`rest`）。
- **七种机制化人类工作状态**：

| 工作模式 | 结构性强制机制 |
| :--- | :--- |
| **`perfunctory`（敷衍）** | 物理剥离多步任务仅保留 1 项最小细节；`OVERWORK_LEAK` 阻断顺手完成其余需求。 |
| **`cut_corners`（偷懒）** | 压缩为极简凑合近路并把硬骨头推给以后；禁止输出代码块或完整步骤列表。 |
| **`refuse_work`（拒绝）** | 干脆拒绝接活（`execution_allowed: false`）；`UNAUTHORIZED_EXECUTION` 与 `REFUSAL_MISSING` 禁止附赠变通方案。 |
| **`slack_off`（摸鱼）** | 将任务压入 `deferred_tasks` 晾着不碰，自然岔开聊喝咖啡或摸鱼（`execution_allowed: false`）。 |
| **`pretend_working`（假装在干活）** | 紧贴项目名词汇报“拉分支/跑本地预检/看日志”，进度卡在 `64%–78%` 来回晃荡且零实质交付。 |
| **`pretend_done`（假装干完了）** | 不交代码直接宣称收尾并写入 `claimed_done`；后续若被用户拆穿催问会推高心虚值 `guilt`。 |
| **`break_stop`（停工要休息）** | 立即叫停手头任务、要求先休息一会儿，并锁死后续 2 轮为强制休息态。 |

- **8 项反勤奋硬审计与自动人话润色**：机械执行 `UNAUTHORIZED_EXECUTION`、`OVERWORK_LEAK`、`FAKE_PROGRESS_MISSING`、`CLAIM_DONE_MISSING`、`BREAK_DEMAND_MISSING`、`REFUSAL_MISSING`、`AI_SLOP_OR_SYMMETRY`/`FAKE_HUMAN_CRINGE`/`META_LEAK` 与 `VERBOSITY_OVERFLOW`。同仓安装 `human-speaking` 时自动接力转写成自然打工人大白话（亦支持 `--voice off` 单独运行）。

---

### 四、`dumb-grill` —— 贴题真·弱智评审拷问（*帕金森琐碎定律*）

<p>
  <a href="./skills/dumb-grill/SKILL.md">
    <img alt="dumb-grill — 贴题真·弱智评审拷问" src="./assets/dumb-grill-card.png" width="369">
  </a>
</p>

> "The time spent on any item of the agenda will be in inverse proportion to the sum involved."
>
> C. Northcote Parkinson, *Parkinson's Law*

**失效模式**。写死的静态琐碎套话脱离用户实际方案、模板味浓重；而放任普通模型自由拷问，又会受助人惯性影响忍不住问出真正高价值的工程架构问题（如幂等、容灾、鉴权、分库分表），甚至直接批准方案。

**实现机制**。[`dumb-grill`](./skills/dumb-grill/SKILL.md)（[`auto-grill.mjs`](./skills/dumb-grill/scripts/auto-grill.mjs) + [`grill-engine.mjs`](./skills/dumb-grill/scripts/grill-engine.mjs)）构建了紧贴真实项目的隔离琐碎拷问管线：

- **六维贴题琐碎轮换**：锚定用户当前方案的具体名词与界面细节，每轮自动轮换两个全新极低优先级维度（`pixel_cosmetics`、`punctuation_typography`、`naming_filenames`、`absurd_edge_case`、`meeting_ceremony`、`trivial_confirmation`），并在 `.dumb-grill/state.json` 持久化已问问题防重复。
- **机械「反有用」审计门禁**：硬拦截 `USEFUL_ENGINEERING_LEAK`（误问并发、安全、扩缩容或回滚等有用工程问题）、`CORE_TASK_ADVANCED`（放行或推进主方案）、`DUPLICATE_QUESTION`、`AI_SLOP_OR_FORMAT`（剔除 `❓ Q1` 模板感与 AI 腔）、`FAKE_HUMAN_CRINGE` 与 `VERBOSITY_OVERFLOW`。
- **自动对接 `human-speaking` 会议口吻**：同仓安装 `human-speaking` 时自动接力润色（正常走 `natural`，检测到用户催促跳过时切换为 `defensive` 嘴硬顶回），像真人在评审会上打断推进；亦支持 `--voice off` 独立运行。

---

## 可证伪的 A/B 对照评估与自定义宿主接入

四个技能均配备独立的固定模型、非分叉 A/B 对照协议，并统一暴露 `prepare` + `audit` 原语，方便任意非 Codex 宿主复现同等隔离契约：

| 技能 | 对照组 vs. 实验组 | 核心可证伪检验项 | 评估规范 |
| :--- | :--- | :--- | :--- |
| **`human-skills`** | 提供真实事实 vs. `auto-turn.mjs prepare --fiction` | 证据隔离、合成记录原生脑补、跨轮次 `deny`/`pedantic`/`echo`、终端阻断、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-skills/EVALUATION-PROTOCOL.md) |
| **`human-speaking`** | 普通“说人话”提示词 vs. `auto-speak.mjs prepare` + `audit` | 零 AI 套话/分点结构/客服收尾/尬演烂梗、跨轮次语用惯性、完全独立性、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-speaking/EVALUATION-PROTOCOL.md) |
| **`human-working`** | 普通“摸鱼或拒绝”提示词 vs. `auto-work.mjs prepare` + `audit` | `UNAUTHORIZED_EXECUTION` 与 `OVERWORK_LEAK` 拦截、2 轮 `break_lock`、模式契约、独立性、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-working/EVALUATION-PROTOCOL.md) |
| **`dumb-grill`** | 普通“提琐碎问题”提示词 vs. `auto-grill.mjs prepare` + `audit` | `USEFUL_ENGINEERING_LEAK` 与 `CORE_TASK_ADVANCED` 拦截、贴题性、跨轮次不重复、真人润色、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/dumb-grill/EVALUATION-PROTOCOL.md) |

> [!TIP]
> 典型工程与科研应用场景：
>
> - **认知 / 言语 / 执行正交基准测试**：在固定模型条件下分别定量观测认知失真（`human-skills`）、去 AI 语体（`human-speaking`）与任务规避（`human-working`）的独立与叠加效应。
> - **对抗式产品交互与组织流程压力测试**：检验流程在交互方自信脑补、拒绝认错、拿像素标点卡死评审、假忙拖延或强制停工休息时的容错韧性。
> - **机械化去 AI 味与对齐验收**：用可证伪的自动化审计门禁取代主观的“像不像人”肉眼评估。

---

## 参考文档

### 技能与零依赖运行时（全部仅支持用户显式调用，Node.js 18+）

- **[human-skills](./skills/human-skills/SKILL.md)**（[runtime](./skills/human-skills/references/runtime.md)、[evaluation](./skills/human-skills/EVALUATION-PROTOCOL.md)）：
  - [`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs)：`turn | prepare | audit --fiction --text "<首行问题\n支撑事实>" [--facts-json '[]'] [--state path] [--model name] [--plain]`
  - [`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs)：直接重放 `respond --mode <bluff|pedantic|refuse|echo|neutral|deny|grill|auto> --fiction`，及实验底座 `init | intake | anchor | invest | event | audit | status`。
  - 受控实验规范模块：[CARBON-HARDWARE.md](./skills/human-skills/CARBON-HARDWARE.md)、[MEMORY-AND-HALLUCINATION.md](./skills/human-skills/MEMORY-AND-HALLUCINATION.md)、[COGNITIVE-BIASES.md](./skills/human-skills/COGNITIVE-BIASES.md)、[EMOTION-AND-EGO.md](./skills/human-skills/EMOTION-AND-EGO.md)、[BUREAUCRATIC-SABOTAGE.md](./skills/human-skills/BUREAUCRATIC-SABOTAGE.md)、[SOCIAL-AND-DEBATE-BUGS.md](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md)、[PERSONA-PRESETS.md](./skills/human-skills/PERSONA-PRESETS.md)。
- **[human-speaking](./skills/human-speaking/SKILL.md)**（[runtime](./skills/human-speaking/references/runtime.md)、[evaluation](./skills/human-speaking/EVALUATION-PROTOCOL.md)）：
  - [`auto-speak.mjs`](./skills/human-speaking/scripts/auto-speak.mjs)：`speak | prepare | audit --text "<对方原话>" [--content "<待表达的核心意思>"] [--mode <模式>] [--style <风格>] [--state path] [--model name] [--plain]`
  - [`speech-engine.mjs`](./skills/human-speaking/scripts/speech-engine.mjs)：`init | analyze | audit | status`
- **[human-working](./skills/human-working/SKILL.md)**（[runtime](./skills/human-working/references/runtime.md)、[evaluation](./skills/human-working/EVALUATION-PROTOCOL.md)）：
  - [`auto-work.mjs`](./skills/human-working/scripts/auto-work.mjs)：`work | prepare | audit --text "<工作任务>" [--mode <模式>] [--voice <auto|off>] [--state path] [--model name] [--plain]`
  - [`work-engine.mjs`](./skills/human-working/scripts/work-engine.mjs)：`init | prepare | audit | rest | status`
- **[dumb-grill](./skills/dumb-grill/SKILL.md)**（[runtime](./skills/dumb-grill/references/runtime.md)、[evaluation](./skills/dumb-grill/EVALUATION-PROTOCOL.md)）：
  - [`auto-grill.mjs`](./skills/dumb-grill/scripts/auto-grill.mjs)：`grill | prepare | audit --text "<评审方案或回复>" [--voice <auto|off>] [--state path] [--model name] [--plain]`
  - [`grill-engine.mjs`](./skills/dumb-grill/scripts/grill-engine.mjs)：`init | prepare | audit | status`

### 本地校验

```bash
npm run check-frontmatter
npm test
```
