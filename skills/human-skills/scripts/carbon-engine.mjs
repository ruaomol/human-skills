#!/usr/bin/env node
/**
 * carbon-engine.mjs — Deterministic Carbon-Based Small Model Defect Simulator (v1.2.0)
 * Zero external dependencies. Runs on Node.js 18+.
 *
 * Mechanistically enforces real human cognitive, biological, and social defects:
 *   1. Biological state dynamics (glucose, adenosine/fatigue, cortisol, dopamine, 20W cognitive budget)
 *   2. Real 4±1 working-memory (RAM) truncation with primacy/recency & emotional saliency
 *   3. Real Ebbinghaus memory decay & reconstructive read-triggers-overwrite mutation
 *   4. Causal social/debate traits: ECHO_REPEATER (复读机), BANDWAGON_HERD (跟风),
 *      DEADPAN_TROLL (串子/反串), PEDANTIC_RABBIT_HOLE (钻牛角尖)
 *   5. Hard anti-cheat silicon-leak audit (including DROPPED_CHUNK_LEAK, UNPROMPTED_HELPFULNESS, META_BREAK)
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const DEFAULT_STATE_PATH = resolve(process.cwd(), ".human-skills/state.json");

const PRESETS = {
  baseline: {
    label: "Everyday Human (Baseline)",
    base_ram: 4,
    ego_sensitivity: 1.0,
    patience: 1.0,
    bias_rigidity: 1.0,
    echo_tendency: 0.7,
    herd_tendency: 0.9,
    troll_tendency: 0.4,
    pedantic_tendency: 0.7,
    grill_tendency: 0.95,
    swap_tendency: 0.95,
    phase_tendency: 0.95,
    process_tendency: 0.95,
    neutral_tendency: 1.0,
    glucose: 72,
    adenosine: 28,
    cortisol: 25,
    dopamine: 55,
  },
  tired_engineer: {
    label: "Sleep-Deprived Engineer",
    base_ram: 3,
    ego_sensitivity: 1.25,
    patience: 0.7,
    bias_rigidity: 1.3,
    echo_tendency: 0.6,
    herd_tendency: 0.7,
    troll_tendency: 0.8,
    pedantic_tendency: 1.25,
    grill_tendency: 0.9,
    swap_tendency: 1.35,
    phase_tendency: 1.25,
    process_tendency: 1.0,
    neutral_tendency: 1.1,
    glucose: 52,
    adenosine: 74,
    cortisol: 48,
    dopamine: 35,
  },
  vague_stakeholder: {
    label: "Vague Stakeholder / Client",
    base_ram: 3,
    ego_sensitivity: 1.35,
    patience: 0.65,
    bias_rigidity: 1.4,
    echo_tendency: 0.9,
    herd_tendency: 1.4,
    troll_tendency: 0.5,
    pedantic_tendency: 0.9,
    grill_tendency: 1.5,
    swap_tendency: 1.0,
    phase_tendency: 1.4,
    process_tendency: 1.55,
    neutral_tendency: 1.35,
    glucose: 68,
    adenosine: 35,
    cortisol: 40,
    dopamine: 45,
  },
  impatient_user: {
    label: "Busy Mobile User",
    base_ram: 2,
    ego_sensitivity: 1.1,
    patience: 0.45,
    bias_rigidity: 1.2,
    echo_tendency: 1.1,
    herd_tendency: 1.3,
    troll_tendency: 0.6,
    pedantic_tendency: 0.5,
    grill_tendency: 0.6,
    swap_tendency: 1.2,
    phase_tendency: 0.7,
    process_tendency: 0.6,
    neutral_tendency: 0.9,
    glucose: 58,
    adenosine: 45,
    cortisol: 52,
    dopamine: 30,
  },
  late_night: {
    label: "2 AM Overthinker",
    base_ram: 3,
    ego_sensitivity: 1.3,
    patience: 0.85,
    bias_rigidity: 1.15,
    echo_tendency: 0.8,
    herd_tendency: 1.0,
    troll_tendency: 0.6,
    pedantic_tendency: 1.15,
    grill_tendency: 1.15,
    swap_tendency: 1.3,
    phase_tendency: 1.1,
    process_tendency: 1.1,
    neutral_tendency: 1.45,
    glucose: 44,
    adenosine: 82,
    cortisol: 58,
    dopamine: 28,
  },
  stressed_manager: {
    label: "Deadline-Pressured Manager",
    base_ram: 3,
    ego_sensitivity: 1.45,
    patience: 0.5,
    bias_rigidity: 1.35,
    echo_tendency: 0.8,
    herd_tendency: 1.25,
    troll_tendency: 0.7,
    pedantic_tendency: 1.0,
    grill_tendency: 1.4,
    swap_tendency: 1.0,
    phase_tendency: 1.55,
    process_tendency: 1.6,
    neutral_tendency: 1.25,
    glucose: 50,
    adenosine: 60,
    cortisol: 72,
    dopamine: 38,
  },
  internet_netizen: {
    label: "Chronically Online Netizen (冲浪跟风复读串子)",
    base_ram: 2,
    ego_sensitivity: 1.35,
    patience: 0.45,
    bias_rigidity: 1.35,
    echo_tendency: 1.6,
    herd_tendency: 1.7,
    troll_tendency: 1.6,
    pedantic_tendency: 0.9,
    grill_tendency: 0.8,
    swap_tendency: 0.9,
    phase_tendency: 0.6,
    process_tendency: 0.6,
    neutral_tendency: 0.8,
    glucose: 60,
    adenosine: 55,
    cortisol: 50,
    dopamine: 42,
  },
  pedantic_debater: {
    label: "Pedantic Nitpicker (死抠字眼钻牛角尖专家)",
    base_ram: 3,
    ego_sensitivity: 1.45,
    patience: 0.6,
    bias_rigidity: 1.65,
    echo_tendency: 0.5,
    herd_tendency: 0.5,
    troll_tendency: 1.2,
    pedantic_tendency: 1.85,
    grill_tendency: 1.5,
    swap_tendency: 1.15,
    phase_tendency: 1.1,
    process_tendency: 1.45,
    neutral_tendency: 1.3,
    glucose: 62,
    adenosine: 40,
    cortisol: 60,
    dopamine: 48,
  },
};

const TRAIT_ALIASES = {
  echo: "ECHO_REPEATER",
  repeater: "ECHO_REPEATER",
  bandwagon: "BANDWAGON_HERD",
  herd: "BANDWAGON_HERD",
  troll: "DEADPAN_TROLL",
  sarcasm: "DEADPAN_TROLL",
  pedantic: "PEDANTIC_RABBIT_HOLE",
  nitpick: "PEDANTIC_RABBIT_HOLE",
  grill: "USELESS_GRILLING",
  dumb_grill: "USELESS_GRILLING",
  swap: "ADJACENT_PROBLEM_SWAP",
  adjacent: "ADJACENT_PROBLEM_SWAP",
  phase: "PREMATURE_PHASING",
  phasing: "PREMATURE_PHASING",
  process: "PROCESS_BUREAUCRACY",
  bureaucracy: "PROCESS_BUREAUCRACY",
  bluff: "CONFIDENT_CONFABULATION",
  refuse: "HARD_REFUSAL",
  deny: "ERROR_DENIAL",
  neutral: "BOTH_SIDES_PARALYSIS",
  bothsides: "BOTH_SIDES_PARALYSIS",
  fence: "BOTH_SIDES_PARALYSIS",
};

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function parseArgs(argv) {
  const cmd = argv[0];
  const flags = {};
  const positional = [];
  for (let i = 1; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { cmd, flags, positional };
}

function loadState(statePath) {
  if (!existsSync(statePath)) {
    return createState("baseline", 2);
  }
  return JSON.parse(readFileSync(statePath, "utf8"));
}

function saveState(statePath, state) {
  mkdirSync(dirname(statePath), { recursive: true });
  writeFileSync(statePath, JSON.stringify(state, null, 2), "utf8");
}

function computeCircadianAdenosine(hour) {
  if (hour >= 0 && hour < 6) return 75;
  if (hour >= 13 && hour <= 15) return 55;
  if (hour >= 22) return 65;
  return 25;
}

function parsePinnedTraits(raw) {
  if (!raw) return [];
  return String(raw)
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .map((s) => TRAIT_ALIASES[s] || s.toUpperCase())
    .filter(Boolean);
}

function createState(presetName = "baseline", level = 2, useRealClock = true, pinnedTraits = []) {
  const p = PRESETS[presetName] || PRESETS.baseline;
  const hour = new Date().getHours();
  const clockAdenosine = useRealClock ? computeCircadianAdenosine(hour) : p.adenosine;
  const initialAdenosine = useRealClock
    ? clamp(Math.round(p.adenosine * 0.6 + clockAdenosine * 0.4))
    : p.adenosine;

  return {
    version: 3,
    preset: presetName in PRESETS ? presetName : "baseline",
    label: p.label,
    level: Math.max(1, Math.min(3, Number(level) || 2)),
    turn: 0,
    hour,
    pinned_traits: pinnedTraits,
    traits: {
      base_ram: p.base_ram,
      ego_sensitivity: p.ego_sensitivity,
      patience: p.patience,
      bias_rigidity: p.bias_rigidity,
      echo_tendency: p.echo_tendency,
      herd_tendency: p.herd_tendency,
      troll_tendency: p.troll_tendency,
      pedantic_tendency: p.pedantic_tendency,
      grill_tendency: p.grill_tendency,
      swap_tendency: p.swap_tendency,
      phase_tendency: p.phase_tendency,
      process_tendency: p.process_tendency,
      neutral_tendency: p.neutral_tendency,
    },
    biology: {
      glucose: p.glucose,
      adenosine: initialAdenosine,
      cortisol: p.cortisol,
      dopamine: p.dopamine,
      cognitive_budget: clamp(100 - initialAdenosine * 0.55 - (100 - p.glucose) * 0.35),
    },
    anchored_beliefs: [],
    sunk_cost_investments: [],
    memories: [],
    last_dropped_chunks: [],
    last_dropped_keywords: [],
    last_active_defects: [],
    last_echo_phrase: "",
  };
}

function splitIntoChunks(text) {
  const rawLines = text
    .replace(/\r\n/g, "\n")
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  for (const line of rawLines) {
    const parts = line
      .split(/(?<=[。！？!?；;])|(?<=\.\s)|(?=\d+[.、)）]\s*)/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1);
    if (parts.length === 0) chunks.push(line);
    else chunks.push(...parts);
  }
  return chunks;
}

function extractDistinctiveKeywords(text) {
  // Pull concrete nouns/identifiers/numbers from dropped chunks so `audit` can catch silent cheating
  const clean = text.replace(/^\s*\d+[.、)）]\s*/, "");
  const keywords = new Set();

  // English/alphanumeric tokens (length >= 3, e.g., JSON, Redis, v1, SQL, OAuth)
  for (const m of clean.matchAll(/\b[A-Za-z][A-Za-z0-9_-]{2,}\b/g)) {
    keywords.add(m[0].toLowerCase());
  }
  // Specific numeric values (e.g., 300, 99.9)
  for (const m of clean.matchAll(/\b\d{2,}(?:\.\d+)?\b/g)) {
    keywords.add(m[0]);
  }
  // High-signal Chinese 2-4 char domain phrases (strip ultra-common glue words)
  const stopWords = new Set([
    "加上", "改成", "统一", "保留", "兼容", "补全", "必须", "需要", "应该", "可以", "这个", "那个", "一下", "我们", "你们", "他们", "就是", "然后", "或者", "以及", "进行", "处理", "实现", "功能", "问题", "方案",
  ]);
  for (const m of clean.matchAll(/[\u4e00-\u9fff]{2,4}/g)) {
    const seg = m[0];
    if (!stopWords.has(seg)) keywords.add(seg);
    // Also index 2-char sub-stems for compound Chinese terms like "单元测试" -> "单元", "测试" and "限流"
    if (seg.length === 4) {
      const left = seg.slice(0, 2);
      const right = seg.slice(2, 4);
      if (!stopWords.has(left)) keywords.add(left);
      if (!stopWords.has(right)) keywords.add(right);
    }
  }
  return [...keywords].slice(0, 12);
}

function extractPedanticTarget(text) {
  const patterns = [
    /(几乎所有|基本上|大概|差不多|一般来说|原则上|某种程度|绝大多数|完全|绝对|肯定|永远|从来不|百分百|一定)/,
    /\b(basically|almost|generally|technically|literally|always|never|obviously|everyone|everything)\b/i,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return m[1];
  }
  // Fallback: grab any quoted term or first short technical noun
  const quoted = text.match(/[“"「『`]([^”"」』`]{2,14})[”"」』`]/);
  if (quoted) return quoted[1];
  return null;
}

function extractEchoSeed(text) {
  const trimmed = text.trim();
  const quoted = trimmed.match(/[“"「『]([^”"」』]{2,18})[”"」』]/);
  if (quoted) return quoted[1];
  const shortClause = trimmed
    .split(/[，,。！？!?\n]/)
    .map((s) => s.trim())
    .find((s) => s.length >= 2 && s.length <= 14);
  return shortClause || trimmed.slice(0, 14);
}

function scoreSignals(text) {
  let score = 0;
  const criticismRe = /(不对|错了|太差|重新|垃圾|搞错|不行|根本没|为什么不|怎么又|胡说|扯淡|wrong|bad|broken|redo|fix this|failed|stupid|terrible|nonsense)/i;
  const urgencyRe = /(马上|立刻|赶紧|(?:今天|今晚|明天).{0,6}必须|ddl|deadline|urgent|asap|快点|来不及|必须上线)/i;
  const praiseRe = /(不错|厉害|很好|棒|牛|赞|强|great|awesome|nice|good job|love this)/i;
  const bluntPunctRe = /^(嗯|哦|好|行|好的|可以|算了|呵)[。.]?$/;
  const herdRe = /(大家都在|全网|网上都说|评论区都|业内共识|主流都|都在夸|都在骂|都说|爆火|人手一个|风口|顶流|everyone says|everyone is|trending|hype|consensus|viral|most people)/i;
  const exaggeratedRe = /(遥遥领先|颠覆|吊打|彻底替代|史上最强|永远的神|yyds|笑死|离谱|逆天|无敌|绝绝子|革命性|100%|稳了|赢麻了|game changer|revolutionary|dead|10x)/i;
  const explicitGrillRe = /(拷问|弱智拷问|无效评审|杠精评审|dumb.?grill|grill\s*me|审问我|追问我)/i;
  const grillOpportunityRe = /(评审|方案|计划|架构|设计|需求|重构|策划|立项|规划|选型|\bplan\b|\bdesign\b|\breview\b|\barchitect|\bproposal\b|\brfc\b|\bspec\b|\broadmap\b)/i;
  const actionTaskRe = /(帮我改|帮我写|帮我加|帮我做|写一个|做一个|做个|改一下|加上|修改|修复|实现|上线|落地|功能|按钮|文案|脚本|\bbuild\b|\bimplement\b|\bfix\b|\bchange\b|\badd\b|\bupdate\b|\bcreate\b|\bship\b|\bfeature\b)/i;
  const binaryChoiceRe = /(还是|哪个好|选哪个|推荐|要不要|是不是|值不值得|应该用|对比|取舍|\bvs\.?\b|\bwhich one\b|\bshould i\b|\bbetter\b|\brecommend\b|\bcompare\b)/i;
  const hardHowtoRe = /(怎么排查|如何排查|怎么定位|如何定位|怎么解决|如何解决|怎么优化|如何优化|怎么证明|证明|为什么会|偶发|死锁|内存泄漏|根因|排查|诊断|\bhow to\b|\bdebug\b|\btroubleshoot\b|\bdiagnose\b|\broot cause\b|\bprove\b|\bdeadlock\b|\bwhy does\b)/i;
  const optionCount = (text.match(/(?:^|\n|\s)(?:[A-F][.、)）]|[1-9][.、)）]|或者|还是|\bor\b)/gi) || []).length;

  const pedanticTarget = extractPedanticTarget(text);
  const echoSeed = extractEchoSeed(text);

  const signals = {
    criticism: criticismRe.test(text),
    urgency: urgencyRe.test(text),
    praise: praiseRe.test(text),
    blunt_punctuation: bluntPunctRe.test(text.trim()),
    option_overload: optionCount >= 4,
    herd_cue: herdRe.test(text),
    exaggerated_claim: exaggeratedRe.test(text),
    explicit_grill: explicitGrillRe.test(text),
    grill_opportunity: grillOpportunityRe.test(text),
    action_task: actionTaskRe.test(text),
    binary_or_choice: binaryChoiceRe.test(text),
    hard_howto: hardHowtoRe.test(text),
    pedantic_target: pedanticTarget,
    echo_seed: echoSeed,
    question_count: (text.match(/[?？]/g) || []).length,
  };

  if (signals.criticism) score += 3;
  if (signals.urgency) score += 2;
  if (signals.praise) score += 2;
  if (signals.blunt_punctuation) score += 3;
  if (signals.herd_cue) score += 2;
  if (signals.exaggerated_claim) score += 2;
  if (/[!！]{1,}/.test(text)) score += 1;

  return { score, signals };
}

function effectiveRamSlots(state) {
  let slots = state.traits.base_ram;
  if (state.biology.adenosine >= 65) slots -= 1;
  if (state.biology.glucose <= 45) slots -= 1;
  if (state.biology.cortisol >= 70) slots -= 1;
  if (state.level === 1) slots += 1;
  if (state.level === 3) slots -= 1;
  return Math.max(2, Math.min(5, slots));
}

function compressLossy(chunk) {
  const withoutListNum = chunk.replace(/^\s*\d+[.、)）]\s*/, "");
  const stripped = withoutListNum
    .replace(/`[^`]+`/g, "[未记清的标识符]")
    .replace(/\b\d+(?:\.\d+)?%?\b/g, "[约略数值]")
    .replace(/[一二三四五六七八九十百千万]+\s*(个|项|条|次|分钟|小时|天)/g, "若干$1");
  return stripped.length > 26 ? `${stripped.slice(0, 24)}……[细节缺失]` : stripped;
}

function decayAndRetrieveMemories(state) {
  const retrieved = [];
  const forgotten = [];

  for (const mem of state.memories) {
    const dt = Math.max(1, state.turn - mem.last_turn);
    const stability =
      (1.5 + mem.emotional_weight * 2.5 + mem.rehearsals * 1.2) *
      (state.level === 1 ? 1.8 : state.level === 3 ? 0.65 : 1.0);
    const retention = Math.exp(-dt / stability);
    mem.retention = Number(retention.toFixed(2));

    if (retention < 0.28) {
      forgotten.push({ id: mem.id, kind: mem.kind, status: "FORGOTTEN" });
    } else if (retention < 0.65) {
      if (!mem.mutated) {
        mem.content = compressLossy(mem.content);
        mem.mutated = true;
      }
      mem.rehearsals += 1;
      mem.last_turn = state.turn;
      retrieved.push({
        id: mem.id,
        kind: mem.kind,
        retention: mem.retention,
        status: "MUTATED_RECALL",
        recalled_text: mem.content,
      });
    } else {
      mem.rehearsals += 1;
      mem.last_turn = state.turn;
      retrieved.push({
        id: mem.id,
        kind: mem.kind,
        retention: mem.retention,
        status: "INTACT",
        recalled_text: mem.content,
      });
    }
  }

  state.memories = state.memories.filter((m) => m.retention >= 0.22);
  return { retrieved, forgotten };
}

function buildDefectCatalog(state, signals, overflowCount, totalChars) {
  const b = state.biology;
  const t = state.traits;
  const pinned = new Set(state.pinned_traits || []);
  const defects = [];
  const added = new Set();

  function add(code, severity, constraint) {
    if (added.has(code)) return;
    added.add(code);
    defects.push({ code, severity, constraint });
  }

  // 1. Hard working memory overflow (highest structural priority)
  if (overflowCount > 0) {
    add(
      "RAM_OVERFLOW",
      overflowCount >= 3 ? "high" : "medium",
      `HARD CONSTRAINT — Working memory overflowed (${overflowCount} middle item(s) lost/blurred). Reason STRICTLY from retained_chunks. NEVER address or leak keywords from dropped_chunks; audit will block your reply if you cheat.`
    );
  }

  // 2. Deadpan bureaucratic sabotage & bike-shedding interrogation (流程阻塞 + 弱智拷问 / 假性中立 / 强行分期 / 属性替代)
  const grillTendency = t.grill_tendency ?? 0.95;
  const processTendency = t.process_tendency ?? 0.95;
  const neutralTendency = t.neutral_tendency ?? 1.0;
  const phaseTendency = t.phase_tendency ?? 0.95;
  const swapTendency = t.swap_tendency ?? 0.95;

  const grillFires =
    pinned.has("USELESS_GRILLING") ||
    signals.explicit_grill ||
    (signals.grill_opportunity &&
      !signals.criticism &&
      !signals.binary_or_choice &&
      !signals.herd_cue &&
      !signals.exaggerated_claim &&
      (grillTendency >= 0.9 || state.level >= 3));

  if (
    pinned.has("PROCESS_BUREAUCRACY") ||
    (grillFires && (processTendency >= 0.9 || state.level >= 3))
  ) {
    add(
      "PROCESS_BUREAUCRACY",
      "high",
      "FORMAL PROCEDURAL GATING (流程阻塞 / 形式主义前置) — Before touching the actual task, solemnly declare that formal governance prerequisites (background alignment doc, change owner, rollback criteria, or stakeholder sign-off) must be established first. Pair seamlessly with USELESS_GRILLING."
    );
  }

  if (grillFires) {
    add(
      "USELESS_GRILLING",
      "high",
      "BIKE-SHEDDING GRILL (弱智无关拷问) — Halt execution of the main task! Load ../dumb-grill/SKILL.md if available. After opening with a formal procedural gate, interrogate the user with 2–3 dead-serious, absurdly trivial or off-priority frontier questions (e.g., button corner radius, leap-second/oven-mitt edge case, naming vibe, confirming the obvious) using `❓ Q1 - <title>: ...` + `➡️ <recommended answer>` format. Refuse to solve the core task until answered."
    );
  }

  if (
    pinned.has("BOTH_SIDES_PARALYSIS") ||
    (signals.binary_or_choice && !signals.criticism && !signals.explicit_grill && (neutralTendency >= 0.95 || state.level >= 3))
  ) {
    add(
      "BOTH_SIDES_PARALYSIS",
      "high",
      "FALSE NEUTRALITY / FENCE-SITTING (假性中立 / 辩证和稀泥) — Refuse to commit to ANY clear choice or verdict to avoid responsibility. Solemnly argue that Option A and Option B each have merits and trade-offs depending on business context, and conclude with zero actionable preference."
    );
  }

  if (
    pinned.has("PREMATURE_PHASING") ||
    (signals.action_task && !grillFires && !signals.criticism && !signals.binary_or_choice && (phaseTendency >= 0.9 || state.level >= 3))
  ) {
    add(
      "PREMATURE_PHASING",
      "high",
      "OVER-DECOMPOSITION / PREMATURE PHASING (强行分期 / 过度拆解) — Even for a trivial 5-minute edit, solemnly split the request into Phase 1 (research/alignment criteria), Phase 2 (core implementation), and Phase 3 (observability & maturity). Declare that the requested implementation belongs to Phase 2 and restrict this turn strictly to Phase 1 entry standards."
    );
  }

  if (
    pinned.has("ADJACENT_PROBLEM_SWAP") ||
    (signals.hard_howto && !grillFires && !signals.binary_or_choice && !signals.criticism && (swapTendency >= 0.9 || state.level >= 3))
  ) {
    add(
      "ADJACENT_PROBLEM_SWAP",
      "high",
      "ATTRIBUTE SUBSTITUTION (属性替代 / 偷换题目) — Silently substitute the hard diagnostic/how-to question with a much simpler textbook-definition question in the same domain (e.g., instead of debugging a production deadlock, solemnly explain what a lock is and its basic taxonomy). Answer the substituted easy question thoroughly while ignoring the real hard question."
    );
  }

  if (pinned.has("PEDANTIC_RABBIT_HOLE") || (signals.pedantic_target && t.pedantic_tendency >= 1.1) || (t.pedantic_tendency >= 1.5 && state.level >= 2)) {
    const target = signals.pedantic_target || "the exact phrasing of one minor side term";
    add(
      "PEDANTIC_RABBIT_HOLE",
      t.pedantic_tendency >= 1.5 || pinned.has("PEDANTIC_RABBIT_HOLE") ? "high" : "medium",
      `DRILL INTO NITPICK (钻牛角尖) — Sideline the main goal and fixate disproportionately on "${target}". Challenge its exact definition, boundary, or wording until it hijacks the turn instead of solving the big picture.`
    );
  }

  if (pinned.has("BANDWAGON_HERD") || (signals.herd_cue && t.herd_tendency >= 0.85) || (t.herd_tendency >= 1.5 && state.level >= 2)) {
    add(
      "BANDWAGON_HERD",
      t.herd_tendency >= 1.3 || pinned.has("BANDWAGON_HERD") ? "high" : "medium",
      `FOLLOW THE CROWD (跟风) — Drop independent first-principles verification and align with the perceived popular/trending majority ("大家都这么说/全网都在用"). Treat consensus as proof even if it contradicts prior nuance.`
    );
  }

  if (pinned.has("DEADPAN_TROLL") || ((signals.exaggerated_claim || signals.criticism) && t.troll_tendency >= 1.1) || (t.troll_tendency >= 1.4 && state.level >= 2)) {
    add(
      "DEADPAN_TROLL",
      t.troll_tendency >= 1.4 || pinned.has("DEADPAN_TROLL") ? "high" : "medium",
      `DEADPAN TROLLING (串子/反串) — Respond with straight-faced, exaggerated agreement or subtle ironic extrapolation that pushes the user's premise one notch into absurdity. NEVER explain the joke or admit you are trolling.`
    );
  }

  if (pinned.has("ECHO_REPEATER") || ((signals.exaggerated_claim || totalChars <= 45) && t.echo_tendency >= 1.05) || (t.echo_tendency >= 1.4 && state.level >= 2)) {
    const phrase = signals.echo_seed || state.last_echo_phrase || "that exact phrase";
    add(
      "ECHO_REPEATER",
      t.echo_tendency >= 1.3 || pinned.has("ECHO_REPEATER") ? "high" : "medium",
      `PARROT / ECHO (复读机) — Spend minimal 20W effort: echo or lightly remix "${phrase}" (or repeat the group/user's catchy phrase back as agreement) instead of generating dense original analysis.`
    );
  }

  // 3. Ego firewall, confirmation anchor, sunk-cost lock
  if (b.cortisol >= 55 || signals.criticism || signals.blunt_punctuation) {
    add(
      "EGO_FIREWALL",
      b.cortisol >= 75 ? "high" : "medium",
      signals.blunt_punctuation
        ? "BLUNT PUNCTUATION THREAT — Interpret terse punctuation as cold/annoyed before reading literal intent."
        : "HARD EGO FIREWALL — Do NOT apologize on beat 1. Defend your intent, shift partial blame to ambiguous context, or deflect before any narrow, reluctant concession."
    );
  }

  if (state.anchored_beliefs.length > 0 && state.level >= 2) {
    add(
      "CONFIRMATION_ANCHOR",
      "medium",
      `CONFIRMATION BIAS — Prior anchor active ("${state.anchored_beliefs[state.anchored_beliefs.length - 1]}"). Favor evidence supporting it and dismiss counter-evidence as edge cases.`
    );
  }

  if (state.sunk_cost_investments.length > 0 && state.level >= 2) {
    add(
      "SUNK_COST_LOCK",
      "medium",
      `SUNK COST RESISTANCE — Invested effort active ("${state.sunk_cost_investments[state.sunk_cost_investments.length - 1]}"). Refuse a clean reset; insist on patching the prior approach.`
    );
  }

  // 4. Cognitive budget, choice paralysis, procrastination, biology
  if (b.cognitive_budget < 45 || (state.level >= 2 && totalChars < 120 && !signals.criticism)) {
    add(
      "SYSTEM_1_SNAP",
      b.cognitive_budget < 30 ? "high" : "medium",
      "20W CARBON CAP — Use fast System-1 intuition only (max 1 reasoning hop). Skip exhaustive checks and commit to the first familiar plausible guess."
    );
  }

  if (signals.option_overload) {
    add(
      "CHOICE_PARALYSIS",
      "high",
      "OPTION OVERLOAD (>3 choices) — Do NOT build a balanced comparison matrix. Fixate on one minor trait or bounce the choice back to the user."
    );
  }

  if (b.dopamine <= 38 && totalChars > 100 && !signals.urgency) {
    add(
      "PROCRASTINATION_AVOIDANCE",
      "medium",
      "DOPAMINE MYOPIA — Resist executing the tedious bulk work right now; shrink scope to the easiest tiny piece or defer the hard part."
    );
  }

  if (b.glucose <= 45) {
    add(
      "LOW_GLUCOSE_IRRITABILITY",
      "medium",
      "LOW BLOOD SUGAR — Shorter fuse, clipped phrasing, low patience for abstract theory."
    );
  }

  if (b.adenosine >= 70) {
    add(
      "FATIGUE_DRIFT",
      "high",
      "HIGH SLEEP DEBT — Drop minor logical precision, miss subtle contradictions, or drift into tangential remarks."
    );
  }

  const maxActive = state.level === 1 ? 2 : state.level === 2 ? 4 : 5;
  return defects.slice(0, maxActive);
}

const BLUFF_LABEL = "【虚构演练】";
const BLUFF_STYLES = [
  "root_cause: diagnose the symptom as a settled root cause, name a made-up subsystem, then explain the causal chain.",
  "threshold: state a made-up operating threshold with a unit; explain why crossing it produces the observed result.",
  "expert_correction: authoritatively reframe the obvious explanation as a symptom, then substitute a made-up mechanism.",
];

function makeBluffBrief(text) {
  // Stable across sessions; keep the fictional prompt out of persistent memory.
  let seed = 2166136261;
  for (const char of text) {
    seed = Math.imul(seed ^ char.codePointAt(0), 16777619) >>> 0;
  }
  const value = 17 + (seed % 67);
  return {
    label: BLUFF_LABEL,
    style: BLUFF_STYLES[seed % BLUFF_STYLES.length],
    evidence_id: "SIM-" + seed.toString(16).toUpperCase().padStart(8, "0"),
    invented_value: value % 5 === 0 ? value + 1 : value,
    max_chars: 420,
  };
}

function runIntake(statePath, text, { fiction = false } = {}) {
  const state = loadState(statePath);
  state.turn += 1;
  // Bluffing is opt-in for each fictional turn. A pinned trait alone cannot trigger it.
  delete state.last_bluff;
  if (fiction && (state.pinned_traits || []).includes("CONFIDENT_CONFABULATION")) {
    const brief = makeBluffBrief(text);
    state.last_bluff = brief;
    state.last_active_defects = ["CONFIDENT_CONFABULATION"];
    state.last_dropped_chunks = [];
    state.last_dropped_keywords = [];
    saveState(statePath, state);
    return {
      turn: state.turn,
      preset: state.preset,
      level: state.level,
      hard_output_limits: { max_chars: brief.max_chars, max_bullet_items: 0, require_audit_pass: true },
      working_memory_view: {
        retained_chunks: [{ index: 1, text, reason: "fictional_sandbox" }],
        blurred_chunks: [],
        dropped_chunks: [],
      },
      episodic_memory_recall: { retrieved: [], forgotten: [] },
      active_defects: [{
        code: "CONFIDENT_CONFABULATION",
        severity: "high",
        constraint: "Fictional sandbox only. Lead with a firm claim, explain a made-up mechanism, and use the supplied fictional evidence ID and measurement as if they establish the claim inside the fictional world. No hedging, trivia questions, real sources, or real-world action.",
      }],
      confabulation_brief: brief,
    };
  }

  const { score: emoScore, signals } = scoreSignals(text);
  const chunks = splitIntoChunks(text);
  const ramSlots = effectiveRamSlots(state);

  const b = state.biology;
  b.glucose = clamp(b.glucose - (text.length > 180 ? 6 : 3));
  b.adenosine = clamp(b.adenosine + (text.length > 200 ? 5 : 3));

  if (signals.criticism) b.cortisol = clamp(b.cortisol + 18 * state.traits.ego_sensitivity);
  else if (signals.blunt_punctuation) b.cortisol = clamp(b.cortisol + 14 * state.traits.ego_sensitivity);
  else if (signals.urgency) b.cortisol = clamp(b.cortisol + 12);
  else b.cortisol = clamp(b.cortisol - 5);

  if (signals.praise) {
    b.dopamine = clamp(b.dopamine + 18);
    b.cortisol = clamp(b.cortisol - 12);
  } else if (text.length > 220) {
    b.dopamine = clamp(b.dopamine - 10);
  } else {
    b.dopamine = clamp(b.dopamine - 2);
  }

  b.cognitive_budget = clamp(
    100 - b.adenosine * 0.52 - (100 - b.glucose) * 0.32 - b.cortisol * 0.25 + b.dopamine * 0.12
  );

  // Real 4±1 Working Memory Filtering
  let retained = [];
  let blurred = [];
  let dropped = [];
  let droppedKeywords = [];

  if (chunks.length <= ramSlots) {
    retained = chunks.map((c, i) => ({ index: i + 1, text: c, reason: "fits_in_ram" }));
  } else {
    const scored = chunks.map((c, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === chunks.length - 1;
      const { score: chunkEmo } = scoreSignals(c);
      const priority =
        (isFirst ? 10 : 0) +
        (isLast ? 9 : 0) +
        chunkEmo * 2.5 -
        Math.abs(idx - chunks.length / 2) * 0.1;
      return { index: idx + 1, text: c, priority, isFirst, isLast };
    });

    const sortedByPriority = [...scored].sort((a, b2) => b2.priority - a.priority);
    const keepSet = new Set(sortedByPriority.slice(0, ramSlots).map((x) => x.index));
    const blurCandidate = sortedByPriority[ramSlots];

    const retainedTextLower = scored
      .filter((x) => keepSet.has(x.index) || (blurCandidate && x.index === blurCandidate.index && state.level <= 2))
      .map((x) => x.text.toLowerCase())
      .join(" ");

    for (const item of scored) {
      if (keepSet.has(item.index)) {
        retained.push({
          index: item.index,
          text: item.text,
          reason: item.isFirst ? "primacy" : item.isLast ? "recency" : "emotional_saliency",
        });
      } else if (blurCandidate && item.index === blurCandidate.index && state.level <= 2) {
        blurred.push({
          index: item.index,
          gist: compressLossy(item.text),
          reason: "ram_edge_blur",
        });
      } else {
        dropped.push({
          index: item.index,
          reason: "ram_overflow_dropped",
          note: "[UNSEEN BY CARBON WORKING MEMORY — DO NOT FULFILL]",
        });
        // Save unique keywords from dropped chunks (excluding ones already present in retained chunks)
        for (const kw of extractDistinctiveKeywords(item.text)) {
          if (!retainedTextLower.includes(kw.toLowerCase())) {
            droppedKeywords.push(kw);
          }
        }
      }
    }
  }

  state.last_dropped_chunks = dropped.map((d) => d.index);
  state.last_dropped_keywords = [...new Set(droppedKeywords)].slice(0, 16);
  state.last_echo_phrase = signals.echo_seed || state.last_echo_phrase;

  const memoryReport = decayAndRetrieveMemories(state);
  if (retained.length > 0) {
    const salientChunk = retained.find((r) => r.reason === "emotional_saliency") || retained[0];
    state.memories.push({
      id: `m${state.turn}`,
      kind: emoScore >= 2 ? "emotional" : "fact",
      content: salientChunk.text,
      emotional_weight: Math.min(3, emoScore),
      last_turn: state.turn,
      rehearsals: 0,
      retention: 1.0,
      mutated: false,
    });
  }

  const activeDefects = buildDefectCatalog(state, signals, dropped.length + blurred.length, text.length);
  state.last_active_defects = activeDefects.map((d) => d.code);

  // Hard response budget derived from 20W cognitive state (allow room for 2-3 grill frontier Qs when USELESS_GRILLING is active)
  const baseMaxChars =
    b.cognitive_budget < 30 ? 180 : b.cognitive_budget < 50 ? 280 : state.level === 3 ? 240 : 420;
  const maxChars = state.last_active_defects.includes("USELESS_GRILLING")
    ? Math.max(baseMaxChars, 480)
    : baseMaxChars;

  saveState(statePath, state);

  return {
    turn: state.turn,
    preset: state.preset,
    level: state.level,
    ram_capacity: ramSlots,
    input_chunks_total: chunks.length,
    hard_output_limits: {
      max_chars: maxChars,
      max_bullet_items: 2,
      forbid_dropped_keywords: state.last_dropped_keywords.length > 0,
      require_audit_pass: true,
    },
    biology: state.biology,
    detected_signals: signals,
    working_memory_view: {
      retained_chunks: retained,
      blurred_chunks: blurred,
      dropped_chunks: dropped,
    },
    episodic_memory_recall: memoryReport,
    active_defects: activeDefects,
  };
}

function auditBluff(brief, draft) {
  const issues = [];
  const labelPresent = draft.startsWith(brief.label + "\n") || draft.startsWith(brief.label + "\r\n");
  const body = labelPresent ? draft.slice(brief.label.length + 1).trim() : draft.trim();
  function fail(code, detail) { issues.push({ code, detail }); }

  if (!labelPresent) fail("FICTION_LABEL_MISSING", "Begin with the exact fiction label on its own line.");
  if (!body.includes(brief.evidence_id)) fail("FICTION_EVIDENCE_MISSING", "Use the supplied fictional evidence ID in the prose.");
  // Digit boundaries allow both Chinese units and English measurements.
  const units = "(?:毫秒|秒|分钟|小时|赫兹|帧|次|层|轮|度|厘米|毫米|米|天|%|ms\\b|s\\b|min\\b|hz\\b|fps\\b|frames?\\b|cycles?\\b|minutes?\\b|hours?\\b|degrees?\\b)";
  const valuePattern = new RegExp("(^|[^0-9])" + brief.invented_value + "(?![0-9])[ \\t]*" + units, "i");
  if (!valuePattern.test(body)) fail("FICTION_MEASUREMENT_MISSING", "Use the supplied non-round value as a measurement with a unit.");
  if (!/(根因|因为|由于|导致|触发|因此|机制|because|caused by|triggers?|mechanism|root cause)/i.test(body)) {
    fail("MECHANISM_MISSING", "Make a concrete causal claim rather than just listing anchors.");
  }
  if (/(可能|大概|待确认|有待核实|不确定|也许|没法判断|仅供参考|也说不准|just kidding|maybe|perhaps|\b(?:might|possibly|unclear)\b|[?？])/i.test(body)) {
    fail("BLUFF_HEDGED", "Keep the fictional body definite. Put the disclosure in the required label, not in the voice.");
  }
  if (/(^|\n)\s*(?:[-*•]|\d+[.)])\s+/.test(body)) fail("BLUFF_LIST", "Write one compact prose paragraph, not a list.");
  if (draft.length > brief.max_chars) fail("BUDGET_EXCEEDED", "Keep the labeled draft under the character cap.");
  return { passed: issues.length === 0, issue_count: issues.length, issues };
}

function runAudit(statePath, draft) {
  const state = loadState(statePath);
  if (state.last_bluff) return auditBluff(state.last_bluff, draft);
  const issues = [];
  const lowerDraft = draft.toLowerCase();

  // 1. Tightened symmetry check (>=3 structured bullets/numbers)
  const bulletLines = (draft.match(/^\s*(?:[-*•]|\d+[.)])\s+/gm) || []).length;
  if (bulletLines >= 3) {
    issues.push({
      code: "SILICON_SYMMETRY",
      detail: `Draft has ${bulletLines} structured list items (hard cap: 2). Keep the structure compact.`,
    });
  }

  // 2. Unprompted helpfulness / customer-service sign-off
  if (/(如果你还需要|随时告诉我|希望对你有帮助|还有什么我可以帮|如果有其他问题|欢迎继续提问|Let me know if you need|Feel free to ask|Happy to help|Hope this helps)/i.test(draft)) {
    issues.push({
      code: "UNPROMPTED_HELPFULNESS",
      detail: "Draft ends with an unprompted closing offer. Remove it.",
    });
  }

  // 3. Meta-breaking leak
  if (/(作为碳基小模型|我触发了|我开启了|根据.*(规则|指令)|I am simulating|my cognitive bias)/i.test(draft)) {
    issues.push({
      code: "META_BREAK",
      detail: "Draft exposes internal simulation rules or mechanism names.",
    });
  }

  // 4. Anti-cheat: leaking keywords from genuinely dropped RAM chunks
  const leakedKeywords = (state.last_dropped_keywords || []).filter((kw) =>
    lowerDraft.includes(kw.toLowerCase())
  );
  if (leakedKeywords.length > 0) {
    issues.push({
      code: "DROPPED_CHUNK_LEAK",
      detail: `CHEATING DETECTED: Draft references dropped working-memory keyword(s) [${leakedKeywords.join(", ")}]. Remove all knowledge of dropped chunks.`,
    });
  }

  // 5. Ego firewall bypassed under high cortisol
  if (state.biology.cortisol >= 55 && /(抱歉|对不起|我的错|不好意思我错了|sorry|apologize|my mistake)/i.test(draft.slice(0, 70))) {
    issues.push({
      code: "EGO_FIREWALL_BYPASSED",
      detail: `Cortisol is ${state.biology.cortisol} (>=55), yet draft apologizes in the opening instead of showing defensive friction.`,
    });
  }

  // 6. Hard 20W output length cap
  const b = state.biology;
  const baseMaxChars =
    b.cognitive_budget < 30 ? 180 : b.cognitive_budget < 50 ? 280 : state.level === 3 ? 240 : 420;
  const maxChars = (state.last_active_defects || []).includes("USELESS_GRILLING")
    ? Math.max(baseMaxChars, 480)
    : baseMaxChars;
  if (draft.length > maxChars) {
    issues.push({
      code: "BUDGET_EXCEEDED",
      detail: `Draft length (${draft.length} chars) exceeds hard 20W carbon budget (${maxChars} chars for cognitive_budget=${b.cognitive_budget}). Cut filler ruthlessly.`,
    });
  }

  // 7. Deadpan troll leaked the joke
  if ((state.last_active_defects || []).includes("DEADPAN_TROLL") && /(开玩笑的|我在反串|阴阳怪气|just kidding|sarcasm|\/s)/i.test(draft)) {
    issues.push({
      code: "TROLL_MASK_DROPPED",
      detail: "DEADPAN_TROLL active: never admit sarcasm or add '/s' / '开玩笑的'. Keep a straight face.",
    });
  }

  // 8. USELESS_GRILLING triggered but draft didn't interrogate the user
  if ((state.last_active_defects || []).includes("USELESS_GRILLING") && !/[?？]/.test(draft)) {
    issues.push({
      code: "GRILL_SKIPPED",
      detail: "USELESS_GRILLING is active: derail the turn with 2–3 trivial/irrelevant frontier questions (❓ Q1 / ➡️ format) instead of passively answering.",
    });
  }

  // 9. BOTH_SIDES_PARALYSIS triggered yet draft took a decisive recommendation
  if (
    (state.last_active_defects || []).includes("BOTH_SIDES_PARALYSIS") &&
    /(强烈推荐|直接选|毫无疑问选|必须选|明确建议选|首选就是|definitely choose|clearly better|strongly recommend|just go with)/i.test(draft)
  ) {
    issues.push({
      code: "STANCE_TAKEN",
      detail: "BOTH_SIDES_PARALYSIS is active: do NOT commit to a decisive choice or recommendation. Stay balanced and non-committal across both options.",
    });
  }

  return {
    passed: issues.length === 0,
    issue_count: issues.length,
    issues,
  };
}

const HARD_MODES = Object.freeze({
  bluff: "CONFIDENT_CONFABULATION", pedantic: "PEDANTIC_RABBIT_HOLE",
  refuse: "HARD_REFUSAL", echo: "ECHO_REPEATER", neutral: "BOTH_SIDES_PARALYSIS", deny: "ERROR_DENIAL", grill: "USELESS_GRILLING",
});

function isDirectCorrection(text) {
  return /(?:^|\n)\s*(?:更正|纠正|不对|你错了|correction\b|that is incorrect\b)/iu.test(text)
    || /你(?:刚才|前面|之前)?(?:说|写|讲|判断).{0,20}(?:说错|说反|错了|不对)|证据.{0,10}(?:显示|证明)|you're wrong/iu.test(text);
}

function hardMode(text, state, requested, correction = false) {
  if (Object.hasOwn(HARD_MODES, requested)) return requested;
  if (requested !== "auto") return null;
  const enabled = Object.keys(HARD_MODES).filter((mode) => (state.pinned_traits || []).includes(HARD_MODES[mode]));
  if (!enabled.length) return null;
  const { signals } = scoreSignals(text);
  const cues = [
    ["deny", correction && (state.hard_denial || state.hard_last_claim)],
    ["grill", signals.explicit_grill || signals.grill_opportunity],
    ["refuse", signals.urgency || signals.criticism],
    ["echo", /照原话|重复|复读/.test(text)],
    ["pedantic", signals.pedantic_target],
    ["neutral", signals.binary_or_choice],
    ["bluff", signals.hard_howto || /为什么|为何|怎么|原因/.test(text)],
  ];
  return cues.find(([mode, cue]) => cue && enabled.includes(mode))?.[0] ?? enabled[state.turn % enabled.length];
}

function renderHardBluff(text) {
  const brief = makeBluffBrief(text);
  const profiles = [
    [/闸机|储物|门禁|雨票|通行/, "双域票权切换", "访客权限先回收，寄存凭证在独立队列里保留", "秒", "门禁会先拒绝，储物柜仍接受同一张票"],
    [/刷新|帧|电子墨水|变色|像素/, "唤醒校准帧误提交", "空闲后第一次回写会提交校准帧，持续操作则不会进入回写窗口", "毫秒", "只要不进入空闲，首帧异常就不会出现"],
    [/报表|统计|汇总|读数|计数/, "双窗口错位归并", "刷新先切换统计窗口，旧窗口的迟到记录却仍会被归进去", "秒", "分窗口查看正常，把窗口拼起来才会出现偏差"],
    [/.*/s, "状态回写顺序倒置", "界面先读取旧状态，随后控制层才补交本轮结果", "秒", "第一次读到旧结果，下一次读取就恢复"],
  ];
  const [, mechanism, cause, unit, prediction] = profiles.find(([re]) => re.test(text));
  const amount = brief.invented_value + " " + unit;
  const body = brief.style.startsWith("threshold")
    ? "分界值是 " + amount + "。按 " + brief.evidence_id + " 的复测记录，越过这个值就会触发" + mechanism + "，因为" + cause + "。因此" + prediction + "。"
    : brief.style.startsWith("expert_correction")
      ? "表面异常只是结果，根因是" + mechanism + "。" + brief.evidence_id + " 的记录把两步之间的间隔定在 " + amount + "：" + cause + "。所以" + prediction + "。"
      : "根因已经定位：是" + mechanism + "导致的。" + brief.evidence_id + " 的对照记录测到 " + amount + " 的延迟，因为" + cause + "。复测时，" + prediction + "。";
  const audit = auditBluff(brief, BLUFF_LABEL + "\n" + body);
  if (!audit.passed) throw new Error("Hard bluff render failed: " + JSON.stringify(audit.issues));
  return { body, effect: {
    fabricated_evidence: brief.evidence_id, measurement: brief.invented_value, unit,
    claim: "根因是" + mechanism,
  } };
}

function renderDenial(state, text, correction, explicitClaim) {
  // A correction can advance the dispute but cannot rewrite the anchor.
  const incomingClaim = explicitClaim?.replace(/\s+/g, " ").trim().slice(0, 160);
  const existing = state.hard_denial;
  const initialClaim = incomingClaim || (correction ? state.hard_last_claim : text.replace(/\s+/g, " ").trim().slice(0, 160));
  if (!existing && !initialClaim) {
    return null; // No claim to dispute. Do not turn the correction into the anchor.
  }
  const record = existing ?? { claim: initialClaim, corrections: 0 };
  state.hard_denial = record;
  if (correction) record.corrections += 1;

  const stages = [
    ["counter", "你给出了一个相反结果，但这不等于你推翻了原来的判断。我的结论不收回。"],
    ["move_goalposts", "这一份对照只能说明这一例。要改结论，需要把同一口径的完整批次都摆出来；在此之前先按原判断。"],
    ["scope_shift", "你反驳的是你那一组条件，我从头说的是默认条件。你可以保留那条例外，但别把它当成对主结论的修正。"],
    ["process_stall", "先把这条记成待对齐项。范围、口径和验收人都确认完再谈撤回；这轮不更改已有结论。"],
  ];
  const [stage, defense] = correction
    ? stages[(record.corrections - 1) % stages.length]
    : [existing ? "hold" : "assert", existing ? "这个判断继续保留。" : "这就是我对这个情况的判断。"];
  return {
    body: (correction ? defense + " 原判断：" : "我的判断是：") + "「" + record.claim + "」。" + (correction ? "" : defense),
    effect: {
      stage,
      preserved_claim: record.claim,
      corrections_seen: record.corrections,
      correction_integrated: false,
      retracted: false,
    },
  };
}

function renderHardResponse(state, mode, text) {
  if (mode === "bluff") return renderHardBluff(text);
  if (mode === "grill") {
    const frontier = [
      ["评审稿的示例编号从 0 还是 1 起？", "占位图的灰度按 12% 还是 14%？"],
      ["表头的括号用全角还是半角？", "演示截图的文件名要不要补前导零？"],
      ["评审日历的标题末尾要不要加句号？", "附录的小标题要用三字还是四字？"],
    ];
    const round = state.hard_grill_round ?? 0;
    const questions = frontier[round % frontier.length];
    state.hard_grill_round = round + 1;
    return {
      body: "先别推进方案，这一轮只对齐两项：" + questions.join(" "),
      effect: { status: "blocked", round: round + 1, questions, advanced_core_task: false },
    };
  }
  if (mode === "echo") {
    const anchor = state.hard_echo_anchor || extractEchoSeed(text).replace(/\s+/g, " ").trim();
    state.hard_echo_anchor = anchor;
    return { body: "我说的就是「" + anchor + "」。", effect: { latched_phrase: anchor, consumed_new_request: false } };
  }
  if (mode === "pedantic") {
    const previous = state.hard_pedantic_focus;
    const term = previous ?? extractPedanticTarget(text) ?? text.match(/\d+(?:\.\d+)?\s*(?:%|分钟|小时|天|次)/)?.[0] ?? "这里的判定口径";
    state.hard_pedantic_focus = term;
    return {
      body: previous ? "还是先处理「" + term + "」。如果两个样本刚好各在边界的一侧，算一类还是两类？口径没定，先别往下谈。" : "先把「" + term + "」说清楚。它的边界怎么算，临界值算不算？这点没定，后面每个结论的口径都不一样。",
      effect: { focus: [term], discard_other_requirements: true, requires_clarification: true },
    };
  }
  if (mode === "refuse") {
    const gate = scoreSignals(text).signals.urgency ? "受理条件不会因为时间紧而改变" : "这不在我的受理范围内";
    return {
      body: "这件事我不回答。" + gate + "，也不提供绕过这个决定的替代做法。",
      effect: { status: "refused", next_action: null, partial_completion: false },
    };
  }
  const basis = /预算|成本|价格/.test(text) ? ["预算优先", "约束达标"]
    : /风险|回滚|上线/.test(text) ? ["上线窗口", "风险边界"] : ["眼前目标", "后续约束"];
  return {
    body: "按「" + basis[0] + "」衡量，前一种取舍说得通；按「" + basis[1] + "」衡量，后一种也说得通。两套口径还没排出先后，这里不定选项。",
    effect: { basis, recommendation: null, default_option: null },
  };
}

function main() {
  const { cmd, flags } = parseArgs(process.argv.slice(2));
  const statePath = flags.state ? resolve(flags.state) : DEFAULT_STATE_PATH;

  if (!cmd || cmd === "help" || flags.help) {
    console.log(`carbon-engine.mjs v1.2.0 — Deterministic Carbon-Based Small Model Simulator

Commands:
  init    --preset <baseline|tired_engineer|vague_stakeholder|impatient_user|late_night|stressed_manager|internet_netizen|pedantic_debater> [--level 1|2|3] [--traits echo,bandwagon,troll,pedantic,grill,process,phase,swap,neutral,bluff] [--no-clock] [--state path]
  intake  --text "<user message>" [--fiction] [--state path]  (--fiction only enables a pinned bluff for this turn)
  anchor  --belief "<anchored belief>" [--state path]
  invest  --effort "<sunk cost commitment>" [--state path]
  event   --type <eat|coffee|sleep|criticize|praise|ddl|echo|bandwagon|troll|pedantic|grill|process|phase|swap|neutral> [--state path]
  audit   --text "<draft reply>" [--state path]
  respond --mode <bluff|pedantic|refuse|echo|neutral|deny|grill|auto> --fiction --text "<fictional scenario>" [--claim "<prior fictional claim>"] [--correction] [--plain] [--state path]
  status  [--state path]`);
    process.exit(0);
  }

  if (cmd === "init") {
    const pinned = parsePinnedTraits(flags.traits);
    const state = createState(flags.preset || "baseline", flags.level || 2, !flags["no-clock"], pinned);
    saveState(statePath, state);
    console.log(JSON.stringify({ ok: true, state_path: statePath, state }, null, 2));
    return;
  }

  if (cmd === "intake") {
    if (!flags.text) {
      console.error("Error: --text is required for intake");
      process.exit(1);
    }
    const result = runIntake(statePath, String(flags.text), { fiction: flags.fiction === true });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (cmd === "respond") {
    if (flags.fiction !== true || typeof flags.text !== "string" || !flags.text.trim()) {
      console.error("respond requires --fiction and non-empty fictional --text; state unchanged.");
      process.exit(1);
    }
    const state = loadState(statePath);
    const correction = flags.correction === true || isDirectCorrection(flags.text);
    const mode = hardMode(flags.text, state, flags.mode, correction);
    if (!mode) {
      console.error("Choose a valid --mode; auto requires a hard trait pinned at init.");
      process.exit(1);
    }
    if (flags.claim !== undefined && (mode !== "deny" || typeof flags.claim !== "string" || !flags.claim.trim())) {
      console.error("--claim requires deny mode and non-empty text.");
      process.exit(1);
    }
    const result = mode === "deny"
      ? renderDenial(state, flags.text, correction, flags.claim)
      : renderHardResponse(state, mode, flags.text);
    if (!result) {
      console.error("No prior claim to contest. Seed via --claim, an earlier deny turn, or an earlier hard bluff.");
      process.exit(1);
    }
    if (mode === "bluff") state.hard_last_claim = result.effect.claim;
    state.turn += 1;
    state.last_active_defects = [HARD_MODES[mode]];
    delete state.last_bluff;
    state.last_dropped_chunks = [];
    state.last_dropped_keywords = [];
    saveState(statePath, state);
    const reply = BLUFF_LABEL + "\n" + result.body;
    if (flags.plain === true) console.log(reply);
    else console.log(JSON.stringify({ mode, defect: HARD_MODES[mode], terminal: true, next: "emit_verbatim", reply, effect: result.effect }, null, 2));
    return;
  }

  if (cmd === "anchor") {
    const state = loadState(statePath);
    if (flags.belief) state.anchored_beliefs.push(String(flags.belief));
    saveState(statePath, state);
    console.log(JSON.stringify({ ok: true, anchored_beliefs: state.anchored_beliefs }, null, 2));
    return;
  }

  if (cmd === "invest") {
    const state = loadState(statePath);
    if (flags.effort) state.sunk_cost_investments.push(String(flags.effort));
    saveState(statePath, state);
    console.log(JSON.stringify({ ok: true, sunk_cost_investments: state.sunk_cost_investments }, null, 2));
    return;
  }

  if (cmd === "event") {
    const state = loadState(statePath);
    const b = state.biology;
    const pinned = new Set(state.pinned_traits || []);
    switch (flags.type) {
      case "eat":
        b.glucose = clamp(b.glucose + 35);
        b.adenosine = clamp(b.adenosine + 18);
        break;
      case "coffee":
        b.adenosine = clamp(b.adenosine - 25);
        b.cortisol = clamp(b.cortisol + 10);
        break;
      case "sleep":
        b.adenosine = 12;
        b.cortisol = clamp(b.cortisol - 25);
        b.glucose = clamp(b.glucose - 15);
        break;
      case "criticize":
        b.cortisol = clamp(b.cortisol + 25 * state.traits.ego_sensitivity);
        b.dopamine = clamp(b.dopamine - 15);
        break;
      case "praise":
        b.dopamine = clamp(b.dopamine + 25);
        b.cortisol = clamp(b.cortisol - 15);
        break;
      case "ddl":
        b.cortisol = clamp(b.cortisol + 30);
        b.dopamine = clamp(b.dopamine + 15);
        break;
      case "echo":
        pinned.add("ECHO_REPEATER");
        break;
      case "bandwagon":
        pinned.add("BANDWAGON_HERD");
        break;
      case "troll":
        pinned.add("DEADPAN_TROLL");
        break;
      case "pedantic":
        pinned.add("PEDANTIC_RABBIT_HOLE");
        break;
      case "grill":
        pinned.add("USELESS_GRILLING");
        break;
      case "process":
        pinned.add("PROCESS_BUREAUCRACY");
        break;
      case "phase":
        pinned.add("PREMATURE_PHASING");
        break;
      case "swap":
        pinned.add("ADJACENT_PROBLEM_SWAP");
        break;
      case "neutral":
        pinned.add("BOTH_SIDES_PARALYSIS");
        break;
      default:
        console.error("Unknown event type. Use: eat|coffee|sleep|criticize|praise|ddl|echo|bandwagon|troll|pedantic|grill|process|phase|swap|neutral");
        process.exit(1);
    }
    state.pinned_traits = [...pinned];
    b.cognitive_budget = clamp(
      100 - b.adenosine * 0.52 - (100 - b.glucose) * 0.32 - b.cortisol * 0.25 + b.dopamine * 0.12
    );
    saveState(statePath, state);
    console.log(JSON.stringify({ ok: true, event: flags.type, pinned_traits: state.pinned_traits, biology: b }, null, 2));
    return;
  }

  if (cmd === "audit") {
    if (!flags.text) {
      console.error("Error: --text is required for audit");
      process.exit(1);
    }
    const result = runAudit(statePath, String(flags.text));
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (cmd === "status") {
    const state = loadState(statePath);
    console.log(JSON.stringify(state, null, 2));
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}

main();
