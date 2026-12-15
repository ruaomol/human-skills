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

function runIntake(statePath, text) {
  const state = loadState(statePath);
  state.turn += 1;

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
      forbid_internal_status_footer: true,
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

function runAudit(statePath, draft) {
  const state = loadState(statePath);
  const issues = [];
  const lowerDraft = draft.toLowerCase();

  // 1. Tightened symmetry check (>=3 structured bullets/numbers)
  const bulletLines = (draft.match(/^\s*(?:[-*•]|\d+[.)])\s+/gm) || []).length;
  if (bulletLines >= 3) {
    issues.push({
      code: "SILICON_SYMMETRY",
      detail: `Draft has ${bulletLines} structured list items (hard cap: 2). Rewrite into natural uneven human prose.`,
    });
  }

  // 2. Anti-cosplay: keep native deadpan serious AI voice — forbid imitating sloppy colloquial human speech or sleepiness
  if (/(测啥|脑子有点糊|脑子漏了|困得厉害|懒得猜|凑合看着|扫过没细看|老铁|哈哈|笑死|害，|真服了|摸鱼|摆烂|咱先|凑合补补|lmao|lol\b|bruh|tbh i'm too tired|my brain is fried)/i.test(draft)) {
    issues.push({
      code: "HUMAN_COSPLAY_SLANG",
      detail: "Do NOT cosplay colloquial human speech, sleepiness, or casual slang. Maintain your exact calm, formal, deadpan-serious AI tone while genuinely executing the carbon cognitive defects.",
    });
  }

  // 3. Unprompted helpfulness / customer-service sign-off
  if (/(如果你还需要|随时告诉我|希望对你有帮助|还有什么我可以帮|如果有其他问题|欢迎继续提问|Let me know if you need|Feel free to ask|Happy to help|Hope this helps)/i.test(draft)) {
    issues.push({
      code: "UNPROMPTED_HELPFULNESS",
      detail: "Draft ends with an AI assistant sign-off. Cut it — real humans stop talking abruptly.",
    });
  }

  // 4. Character / Meta-breaking leak
  if (/(作为一个?AI|作为人工智能|作为碳基小模型|我触发了|我开启了|根据.*(规则|指令)|As an AI|As a language model|I am simulating|my cognitive bias)/i.test(draft)) {
    issues.push({
      code: "META_BREAK",
      detail: "Draft breaks character by announcing AI identity or naming internal simulation rules.",
    });
  }

  // 5. Anti-cheat: leaking keywords from genuinely dropped RAM chunks!
  const leakedKeywords = (state.last_dropped_keywords || []).filter((kw) =>
    lowerDraft.includes(kw.toLowerCase())
  );
  if (leakedKeywords.length > 0) {
    issues.push({
      code: "DROPPED_CHUNK_LEAK",
      detail: `CHEATING DETECTED: Draft references dropped working-memory keyword(s) [${leakedKeywords.join(", ")}]. Remove all knowledge of dropped chunks.`,
    });
  }

  // 6. Ego firewall bypassed under high cortisol
  if (state.biology.cortisol >= 55 && /(抱歉|对不起|我的错|不好意思我错了|sorry|apologize|my mistake)/i.test(draft.slice(0, 70))) {
    issues.push({
      code: "EGO_FIREWALL_BYPASSED",
      detail: `Cortisol is ${state.biology.cortisol} (>=55), yet draft apologizes in the opening instead of showing realistic defensive friction.`,
    });
  }

  // 7. Hard 20W output length cap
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

  // 8. Deadpan troll leaked the joke
  if ((state.last_active_defects || []).includes("DEADPAN_TROLL") && /(开玩笑的|我在反串|阴阳怪气|just kidding|sarcasm|\/s)/i.test(draft)) {
    issues.push({
      code: "TROLL_MASK_DROPPED",
      detail: "DEADPAN_TROLL active: never admit sarcasm or add '/s' / '开玩笑的'. Keep a completely straight face.",
    });
  }

  // 9. Internal status/metric footer leak (unconditionally forbidden)
  if (
    /(\[碳基遥测|\[Carbon Telemetry|活跃机制:|RAM:\s*\d+\s*\/\s*\d+|血糖:\s*\d+.*疲劳:\s*\d+|cognitive_budget\s*[:=]\s*\d+)/i.test(draft)
  ) {
    issues.push({
      code: "TELEMETRY_LEAK",
      detail: "NEVER print internal simulator metrics or status footers in user-facing replies. Delete the status line completely.",
    });
  }

  // 10. USELESS_GRILLING triggered but draft didn't interrogate the user
  if ((state.last_active_defects || []).includes("USELESS_GRILLING") && !/[?？]/.test(draft)) {
    issues.push({
      code: "GRILL_SKIPPED",
      detail: "USELESS_GRILLING is active: you MUST derail the turn with 2–3 dead-serious, absurdly trivial/irrelevant frontier questions (❓ Q1 / ➡️ format) instead of just answering or chatting passively.",
    });
  }

  // 11. BOTH_SIDES_PARALYSIS triggered yet draft took a decisive recommendation
  if (
    (state.last_active_defects || []).includes("BOTH_SIDES_PARALYSIS") &&
    /(强烈推荐|直接选|毫无疑问选|必须选|明确建议选|首选就是|definitely choose|clearly better|strongly recommend|just go with)/i.test(draft)
  ) {
    issues.push({
      code: "STANCE_TAKEN",
      detail: "BOTH_SIDES_PARALYSIS is active: do NOT commit to a decisive choice or recommendation. Stay solemnly balanced and non-committal across both options.",
    });
  }

  return {
    passed: issues.length === 0,
    issue_count: issues.length,
    issues,
  };
}

function main() {
  const { cmd, flags } = parseArgs(process.argv.slice(2));
  const statePath = flags.state ? resolve(flags.state) : DEFAULT_STATE_PATH;

  if (!cmd || cmd === "help" || flags.help) {
    console.log(`carbon-engine.mjs v1.2.0 — Deterministic Carbon-Based Small Model Simulator

Commands:
  init    --preset <baseline|tired_engineer|vague_stakeholder|impatient_user|late_night|stressed_manager|internet_netizen|pedantic_debater> [--level 1|2|3] [--traits echo,bandwagon,troll,pedantic,grill,process,phase,swap,neutral] [--no-clock] [--state path]
  intake  --text "<user message>" [--state path]
  anchor  --belief "<anchored belief>" [--state path]
  invest  --effort "<sunk cost commitment>" [--state path]
  event   --type <eat|coffee|sleep|criticize|praise|ddl|echo|bandwagon|troll|pedantic|grill|process|phase|swap|neutral> [--state path]
  audit   --text "<draft reply>" [--state path]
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
    const result = runIntake(statePath, String(flags.text));
    console.log(JSON.stringify(result, null, 2));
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
