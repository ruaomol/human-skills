<p>
  <a href="https://ruaomol.github.io/human-skills/">
    <img alt="human-skills — 面向智能 AI 的碳基技能" src="./assets/human-skills-card.png" width="369">
  </a>
</p>

# Human Skills

[English](./README.md) | **简体中文**

[![skills.sh](https://skills.sh/b/ruaomol/human-skills)](https://skills.sh/ruaomol/human-skills)
[![Human Skills 官网](https://img.shields.io/badge/官网-Human_Skills-1A1915.svg)](https://ruaomol.github.io/human-skills/)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](./LICENSE)

装上 **Human Skills**，AI 也有了人的小毛病。它会记错开会的日子，挑最简单的一步先做，或者为一个像素开一整场评审会。

> **你**　修改邀请函日期，导出 PDF，再发给参会人。<br>
> **Human**　日期改好了。<br>
> **你**　邮件呢？<br>
> **Human**　还没发，文件也没导出。我先把日期改了。

## 一封邀请函，四种反应

| 技能 | 在模拟中会发生什么 |
| --- | --- |
| [`human-skills`](./skills/human-skills/SKILL.md) | 记得下午三点、二楼，偏偏把周四记成了周五。 |
| [`human-speaking`](./skills/human-speaking/SKILL.md) | “对了，发布会挪到周四了。” 一句群消息就交代清楚。 |
| [`human-working`](./skills/human-working/SKILL.md) | 改完日期就停了，导出 PDF 和发邮件留到下次。 |
| [`dumb-grill`](./skills/dumb-grill/SKILL.md) | “标题里的‘周四’和正文里的‘星期四’要统一吗？” 还得再确认一轮。 |

四项技能可以单独用，也可以组合。比如先让 `human-skills` 决定还记得哪些细节，再通过 `--content` 把结果交给 `human-speaking`，让它组织成一句回复。

> [!IMPORTANT]
> 技能只在你明确要求虚构演练时运行。它们限制模型能看到的信息和能用的工具，保留前几轮的状态，并在显示回复前检查输出。运行或检查失败时，演练会停止。整个过程不会修改模型权重。

---

<a href="https://ruaomol.github.io/human-skills/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/human-skills-still.webp">
    <img src="./assets/human-skills-portraits.webp" alt="访问 Human Skills 官网" width="100%">
  </picture>
</a>

<p align="center">
  <a href="https://ruaomol.github.io/human-skills/"><strong>访问 Human Skills 官网 ↗</strong></a> · <a href="https://ruaomol.github.io/human-skills/chat.html">在线体验 Human 4.5</a>
</p>

## 安装

在终端运行下面的命令即可安装四项技能。内置脚本需要 Node.js 18+ 和已登录的 Codex CLI，也可以[接入其他宿主](#评估与自定义宿主)。

```sh
npx skills@latest add ruaomol/human-skills -y
```

### 一句话安装并开始演练

也可以直接把这段话发给智能体，让它完成安装并开始模拟。

```text
请运行 `npx skills@latest add ruaomol/human-skills -y` 安装全部四项技能。
然后开始一场虚构演练，用 human-skills 模拟记忆和判断，用 human-speaking
组织对话，遇到工作任务时用 human-working 模拟处理过程。
请自动选择模式，不要改动真实文件或执行真实任务。
```

### 卸载

```sh
npx skills remove human-skills human-speaking human-working dumb-grill
```

通过插件安装的用户可以在插件管理器中卸载。若要清理本地会话状态，可先在仓库根目录运行 `./scripts/uninstall-skills.sh --dry-run`，查看脚本会移除哪些安装目录和状态文件。

<details>
<summary><strong>查看各智能体的安装方式</strong></summary>

插件方式支持自动更新。[skills.sh](https://skills.sh/ruaomol/human-skills) 会将可编辑技能目录安装到本地。每个宿主仅选一种方式，避免重复注册。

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

</details>

---

## 技能原理

### `human-skills` · 记忆与判断

即使你说“忘掉日期”，模型仍能从上文找到它。演练把问题和支撑事实分开，只把问题和一小段会话状态交给模型，让它决定这轮怎么回应。

[`auto-turn.mjs`](./skills/human-skills/scripts/auto-turn.mjs) · [`carbon-engine.mjs`](./skills/human-skills/scripts/carbon-engine.mjs)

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

### `human-speaking` · 日常表达

<p>
  <a href="./skills/human-speaking/SKILL.md">
    <img alt="human-speaking — Speak Like an Actual Human" src="./assets/human-speaking-card.jpg" width="369">
  </a>
</p>

同一句“发了”，可能指已经发给设计组，也可能指已经发给所有参会人。这个技能会记住上轮用过的词，让下一句解释接得上。

[`auto-speak.mjs`](./skills/human-speaking/scripts/auto-speak.mjs) · [`speech-engine.mjs`](./skills/human-speaking/scripts/speech-engine.mjs)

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

### `human-working` · 任务进度与休息

<p>
  <a href="./skills/human-working/SKILL.md">
    <img alt="human-working — Work Like an Actual Human" src="./assets/human-working-card.jpg" width="369">
  </a>
</p>

说一句“改好了”就能结束一轮对话。至于改了什么、还剩什么，模拟器会分开记录。模型在只读环境中作答，无法修改真实文件。

[`auto-work.mjs`](./skills/human-working/scripts/auto-work.mjs) · [`work-engine.mjs`](./skills/human-working/scripts/work-engine.mjs)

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

### `dumb-grill` · 纠结细节的评审

<p>
  <a href="./skills/dumb-grill/SKILL.md">
    <img alt="dumb-grill — 贴题真·弱智评审拷问" src="./assets/dumb-grill-card.png" width="369">
  </a>
</p>

评审意见从你给的方案里取材。比如邀请函已经定稿，评审人却开始追问文件名里的“最终版”是给谁看的。

[`auto-grill.mjs`](./skills/dumb-grill/scripts/auto-grill.mjs) · [`grill-engine.mjs`](./skills/dumb-grill/scripts/grill-engine.mjs)

- **六维贴题琐碎轮换**：锚定用户当前方案的具体名词与界面细节，每轮自动轮换两个全新极低优先级维度（`pixel_cosmetics`、`punctuation_typography`、`naming_filenames`、`absurd_edge_case`、`meeting_ceremony`、`trivial_confirmation`），并在 `.dumb-grill/state.json` 持久化已问问题防重复。
- **机械「反有用」审计门禁**：硬拦截 `USEFUL_ENGINEERING_LEAK`（误问并发、安全、扩缩容或回滚等有用工程问题）、`CORE_TASK_ADVANCED`（放行或推进主方案）、`DUPLICATE_QUESTION`、`AI_SLOP_OR_FORMAT`（剔除 `❓ Q1` 模板感与 AI 腔）、`FAKE_HUMAN_CRINGE` 与 `VERBOSITY_OVERFLOW`。
- **自动对接 `human-speaking` 会议口吻**：同仓安装 `human-speaking` 时自动接力润色（正常走 `natural`，检测到用户催促跳过时切换为 `defensive` 嘴硬顶回），像真人在评审会上打断推进；亦支持 `--voice off` 独立运行。

---

## 评估与自定义宿主

每项技能都有一套 A/B 测试。用同一模型比较普通提示和技能输出。接入其他宿主时，先用 `prepare` 生成提示，在独立、无工具的上下文中运行，再用 `audit` 检查结果。

| 技能 | 对照组 vs. 实验组 | 核心可证伪检验项 | 评估规范 |
| :--- | :--- | :--- | :--- |
| **`human-skills`** | 提供真实事实 vs. `auto-turn.mjs prepare --fiction` | 证据隔离、合成记录原生脑补、跨轮次 `deny`/`pedantic`/`echo`、终端阻断、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-skills/EVALUATION-PROTOCOL.md) |
| **`human-speaking`** | 普通“说人话”提示词 vs. `auto-speak.mjs prepare` + `audit` | 零 AI 套话/分点结构/客服收尾/尬演烂梗、跨轮次语用惯性、完全独立性、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-speaking/EVALUATION-PROTOCOL.md) |
| **`human-working`** | 普通“摸鱼或拒绝”提示词 vs. `auto-work.mjs prepare` + `audit` | `UNAUTHORIZED_EXECUTION` 与 `OVERWORK_LEAK` 拦截、2 轮 `break_lock`、模式契约、独立性、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/human-working/EVALUATION-PROTOCOL.md) |
| **`dumb-grill`** | 普通“提琐碎问题”提示词 vs. `auto-grill.mjs prepare` + `audit` | `USEFUL_ENGINEERING_LEAK` 与 `CORE_TASK_ADVANCED` 拦截、贴题性、跨轮次不重复、真人润色、故障关闭 | [`EVALUATION-PROTOCOL.md`](./skills/dumb-grill/EVALUATION-PROTOCOL.md) |

> [!TIP]
> 可以先测试一个具体问题。比如把同一封邀请函交给两组评审，记录每组追问了几轮、重复了哪些问题，以及最后有没有同意发送。

---

## 参考文档

### 技能文档与运行命令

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
