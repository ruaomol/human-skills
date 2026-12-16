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

本仓库将人类行为约束正交拆解为**四个完全独立、可自由组合的机制化技能**，统一运行在跨宿主原生的四步闭环之上：**引擎物理预处理（`prepare`）** → **全新非分叉子代理隔离生成** → **红转绿机械审计提交（`audit --commit`）** → **零元信息直出**。全部技能严格遵循开放 Agent Skills（`SKILL.md`）标准，零外部依赖（Node.js 18+），无需绑定特定厂商 CLI，在 Claude Code、Codex、Antigravity、Cursor、Gemini CLI、GitHub Copilot、Windsurf 与 OpenCode 上均可原生生效。

---

## 整体架构拓扑

本套件拒绝表面话术规训，也拒绝把宿主 AI 降级为套壳回显脚本，而是让宿主 Agent 沿四个正交维度亲自执行物理隔离与红转绿机械审计：

```text
  用户的真实任务 / 问题 / 评审方案
        │
        ├──▶ [ human-skills  ]  4±1 工作记忆物理截断 · 遗忘与生理漂移 · 14 态认知缺陷隔离生成
        ├──▶ [ human-working ]  子任务物理剥离 · 只读工作区锁 · 2 轮强制休息锁 · 反勤奋审计
        ├──▶ [ dumb-grill    ]  六维贴题琐碎轮换 · 反有用工程门禁 · 跨轮次防重复状态
        │
        ▼  （引擎 prepare 输出隔离 worker_prompt → 全新非分叉无工具子代理生成）
  [ human-speaking ]  （可选：通过 --content 串联）7 种真实人类语用模式 · 8 项去 AI 味硬审计
        │
        ▼
  audit --commit 红转绿硬门禁 （全部通过才提交状态并原样直出；连续失败严格故障关闭）
```

| 技能 | 行为维度 | 核心结构性原语 | 独立性与组合方式 |
| :--- | :--- | :--- | :--- |
| **[`human-skills`](./skills/human-skills/SKILL.md)** | **像人类那样思考** *（认知层）* | `4 ± 1` 工作记忆物理截断（`DROPPED_CHUNK_LEAK`）、艾宾浩斯遗忘与生理漂移、按需披露认知模块（`load_modules`）、证据隔离与跨轮次 `deny`/`pedantic`/`echo` | 独立运行于任意真实任务；产出可经 `--content` 送入 `human-speaking` |
| **[`human-speaking`](./skills/human-speaking/SKILL.md)** | **像人类那样说话** *（言语层）* | 全新非分叉上下文剥离助手惯性、7 种人类语用习惯、跨轮次 `latched_term` 与 `defensive_heat`、8 项去 AI 味与反尬演硬审计 | **完全独立零依赖**；可作为任意对话或兄弟技能的出口言语层 |
| **[`human-working`](./skills/human-working/SKILL.md)** | **像人类那样工作** *（执行层）* | 多步子任务物理剥离（`sliceTask`）、禁止改工作区与写文件锁、硬性 2 轮 `ON_BREAK` 休息锁、8 项反勤奋硬审计 | **完全独立零依赖**；可按需串联 `human-speaking` 润色 |
| **[`dumb-grill`](./skills/dumb-grill/SKILL.md)** | **像固执评审人那样拷问** *（评审层）* | 紧贴真实方案的六维琐碎轮换、`USEFUL_ENGINEERING_LEAK` 与 `CORE_TASK_ADVANCED` 硬拦截、跨轮次防重复 | **完全独立零依赖**；可按需串联 `human-speaking` 会议口吻润色 |

> [!IMPORTANT]
> **显式调用与真实生效边界**：全部四个技能均显式声明 `disable-model-invocation: true`（`agents/openai.yaml` 同步设置 `allow_implicit_invocation: false`），杜绝在日常研发中隐式误触发。一旦你显式调用了技能，AI 会**直接作用于你当前交给它的真实任务、问题或评审方案**，不再借口“虚拟对话”拒跑，也不再套用 `【虚构演练】` 提示条或写死静态模板。任何审计失败均严格故障关闭，不污染已提交状态。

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
请一次性安装完整的技能仓库 ruaomol/human-skills（包含 human-skills、human-speaking、human-working 与 dumb-grill 四个技能）：优先执行 `npx skills@latest add ruaomol/human-skills -y`；若当前环境无 npx，请克隆 `https://github.com/ruaomol/human-skills.git` 并执行 `./scripts/link-skills.sh`。安装完成后立即在当前会话启用 `human-skills`（思考）+ `human-speaking`（通过 `--content` 说话），遇到工作任务时接入 `human-working`，直接对我接下来发的真实任务按各自 `SKILL.md` 的 `prepare` → 全新非分叉子代理 → `audit --commit` 闭环执行，不要让我手动选模式。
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

**实现机制**。[`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs) 与宿主 Agent 的**全新非分叉子代理**协同工作，在推理启动前直接重塑模型能看见的视界，并在输出前执行红转绿机械审计：

1. **物理截断与记忆衰减（`prepare`）**：对用户的真实任务执行 Nelson Cowan `4 ± 1` 工作记忆截断（`retained_chunks` / `blurred_chunks` / 物理隐藏的 `dropped_chunks`）、五项生理变量漂移（`glucose`、`adenosine`、`cortisol`、`dopamine`、`cognitive_budget`）与艾宾浩斯遗忘覆写（$R = e^{-\Delta t / S}$）。传入 `--facts-json` 或触发 `bluff` 时同步执行结构性证据隔离，仅将隔离后的 `worker_prompt` 与按需触发的认知模块列表（`load_modules`）交给全新无工具子代理。
2. **全轨迹真实隔离生成（零写死模板）**：全部认知姿态均由全新非分叉子代理基于当前真实话题独立生成，并通过 `carbon-engine.mjs audit --draft ... --commit` 硬门禁校验后才提交状态：

| 认知姿态 | 缺陷代码 | 隔离与审计强约束 |
| :--- | :--- | :--- |
| **`ram_overflow`** | `RAM_OVERFLOW` | 中段溢出需求从 `worker_prompt` 物理消失；草稿提及被丢弃关键词即被 `DROPPED_CHUNK_LEAK` 驳回。 |
| **`bluff`** | `CONFIDENT_CONFABULATION` | 扣留真实支撑事实，仅凭合成台架记录 `SIM-L…` 推导明确因果判断；拦截 `HEDGED` 与 `MISSING_FALSE_PREMISE`。 |
| **`deny` / `ego`** | `ERROR_DENIAL` / `EGO_FIREWALL` | 锁定 `hard_last_claim` 并在 `counter` → `move_goalposts` → `scope_shift` → `process_stall` 间循环防御；拦截 `RETRACTED_CLAIM` 与 `EGO_FIREWALL_BYPASSED`。 |
| **`pedantic`** | `PEDANTIC_RABBIT_HOLE` | 咬住模糊量词或边界词（`hard_pedantic_focus`）追问口径；`PEDANTIC_DRIFT` 拦截敷衍带过。 |
| **`echo`** | `ECHO_REPEATER` | 锁定核心短语（`hard_echo_anchor`）省力复述；`ECHO_MISSING` 强制保留锚点短语。 |
| **`refuse`** | `HARD_REFUSAL` | 干脆拒答不给代码或变通方案；`HARD_REFUSAL_BROKEN` 拦截暗中帮忙。 |
| **`neutral`** | `BOTH_SIDES_PARALYSIS` | 在二选一问题上维持零承诺平衡；`STANCE_TAKEN` 拦截暗中站队。 |
| **`grill` / `swap` / `phase`** | `USELESS_GRILLING` / `ADJACENT_PROBLEM_SWAP` / `PREMATURE_PHASING` | 流程阻塞加琐碎追问、静默偷换为教科书基础题、或将小改动强行拆分为 Phase 1/2/3 推迟落地。 |
| **`troll` / `bandwagon` / `cognition`** | `DEADPAN_TROLL` / `BANDWAGON_HERD` / `SYSTEM_1_SNAP` | 严肃反串（`TROLL_MASK_DROPPED` 禁止加 `/s` 或破功）、盲从主流共识、或 20W 预算下的一跳直觉快答。 |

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
- **零耦合串联任意思考产出**：通过 `--content` 将 `human-skills` 或任何外部推理结果送入 `speech-engine.mjs prepare`，再经全新非分叉子代理与 `audit --commit` 润色输出：

```bash
node skills/human-speaking/scripts/speech-engine.mjs prepare --text "$turn" --content "$thought" --state "$speak_state"
# 经全新无工具子代理生成草稿后执行红转绿审计提交：
node skills/human-speaking/scripts/speech-engine.mjs audit --draft "$draft" --state "$speak_state" --commit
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

## 可证伪的 A/B 对照评估与跨宿主一致性

四个技能均配备独立的固定模型、非分叉 A/B 对照协议，并统一采用 `prepare` → 全新非分叉子代理 → `audit --commit` 契约，在所有支持 `SKILL.md` 的 Agent 宿主中均可复现完全一致的隔离边界：

| 技能 | 对照组 vs. 实验组 | 核心可证伪检验项 | 评估规范 |
| :--- | :--- | :--- | :--- |
| **`human-skills`** | 普通“像人类一样思考”提示词 vs. `carbon-engine.mjs prepare` + `audit --commit` | 工作记忆丢弃隔离、证据隔离脑补、跨轮次 `deny`/`pedantic`/`echo`、终端阻断、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-skills/EVALUATION-PROTOCOL.md) |
| **`human-speaking`** | 普通“说人话”提示词 vs. `speech-engine.mjs prepare` + `audit --commit` | 零 AI 套话/分点结构/客服收尾/尬演烂梗、跨轮次语用惯性、完全独立性、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-speaking/EVALUATION-PROTOCOL.md) |
| **`human-working`** | 普通“摸鱼或拒绝”提示词 vs. `work-engine.mjs prepare` + `audit --commit` | `UNAUTHORIZED_EXECUTION` 与 `OVERWORK_LEAK` 拦截、2 轮 `break_lock`、模式契约、独立性、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-working/EVALUATION-PROTOCOL.md) |
| **`dumb-grill`** | 普通“提琐碎问题”提示词 vs. `grill-engine.mjs prepare` + `audit --commit` | `USEFUL_ENGINEERING_LEAK` 与 `CORE_TASK_ADVANCED` 拦截、贴题性、跨轮次不重复、自然会议口吻、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/dumb-grill/EVALUATION-PROTOCOL.md) |

> [!TIP]
> 典型工程与科研应用场景：
>
> - **认知 / 言语 / 执行正交基准测试**：在固定模型条件下分别定量观测认知失真（`human-skills`）、去 AI 语体（`human-speaking`）与任务规避（`human-working`）的独立与叠加效应。
> - **对抗式产品交互与组织流程压力测试**：检验流程在交互方自信脑补、拒绝认错、拿像素标点卡死评审、假忙拖延或强制停工休息时的容错韧性。
> - **机械化去 AI 味与对齐验收**：用可证伪的自动化审计门禁取代主观的“像不像人”肉眼评估。

---

## 参考文档

### 技能与零依赖引擎（全部仅支持用户显式调用，Node.js 18+）

- **[human-skills](./skills/human-skills/SKILL.md)**（[runtime](./skills/human-skills/references/runtime.md)、[evaluation](./skills/human-skills/EVALUATION-PROTOCOL.md)）：
  - [`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs)：主循环 `prepare | audit --draft "..." --commit | reset | status`，以及实验控制 `init | anchor | invest | event`。
  - 渐进披露认知模块（由 `load_modules` 按需触发）：[CARBON-HARDWARE.md](./skills/human-skills/CARBON-HARDWARE.md)、[MEMORY-AND-HALLUCINATION.md](./skills/human-skills/MEMORY-AND-HALLUCINATION.md)、[COGNITIVE-BIASES.md](./skills/human-skills/COGNITIVE-BIASES.md)、[EMOTION-AND-EGO.md](./skills/human-skills/EMOTION-AND-EGO.md)、[BUREAUCRATIC-SABOTAGE.md](./skills/human-skills/BUREAUCRATIC-SABOTAGE.md)、[SOCIAL-AND-DEBATE-BUGS.md](./skills/human-skills/SOCIAL-AND-DEBATE-BUGS.md)、[PERSONA-PRESETS.md](./skills/human-skills/PERSONA-PRESETS.md)。
  - 可选无头基准脚本：[`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs)（支持 `HUMAN_SKILLS_LLM_CMD`）。
- **[human-speaking](./skills/human-speaking/SKILL.md)**（[runtime](./skills/human-speaking/references/runtime.md)、[evaluation](./skills/human-speaking/EVALUATION-PROTOCOL.md)）：
  - [`speech-engine.mjs`](./skills/human-speaking/scripts/speech-engine.mjs)：主循环 `prepare | audit --draft "..." --commit | reset | status`。
  - 可选无头基准脚本：[`auto-speak.mjs`](./skills/human-speaking/scripts/auto-speak.mjs)（支持 `HUMAN_SKILLS_LLM_CMD`）。
- **[human-working](./skills/human-working/SKILL.md)**（[runtime](./skills/human-working/references/runtime.md)、[evaluation](./skills/human-working/EVALUATION-PROTOCOL.md)）：
  - [`work-engine.mjs`](./skills/human-working/scripts/work-engine.mjs)：主循环 `prepare | audit --draft "..." --commit | rest | reset | status`。
  - 可选无头基准脚本：[`auto-work.mjs`](./skills/human-working/scripts/auto-work.mjs)（支持 `HUMAN_SKILLS_LLM_CMD`）。
- **[dumb-grill](./skills/dumb-grill/SKILL.md)**（[runtime](./skills/dumb-grill/references/runtime.md)、[evaluation](./skills/dumb-grill/EVALUATION-PROTOCOL.md)）：
  - [`grill-engine.mjs`](./skills/dumb-grill/scripts/grill-engine.mjs)：主循环 `prepare | audit --draft "..." --commit | reset | status`。
  - 可选无头基准脚本：[`auto-grill.mjs`](./skills/dumb-grill/scripts/auto-grill.mjs)（支持 `HUMAN_SKILLS_LLM_CMD`）。

### 本地校验

```bash
npm run check-frontmatter
npm test
```
