#!/usr/bin/env node
/**
 * speech-engine.mjs: Standalone Human Speech Pragmatics & Anti-AI-Slop Audit Engine (v1.0.0)
 * Zero external dependencies. Runs on Node.js 18+. Completely independent of human-skills.
 */

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_STATE_PATH = resolve(process.cwd(), ".human-speaking/state.json");

function pendingPathFor(statePath) {
  return statePath + ".pending.json";
}

export const SPEECH_MODES = Object.freeze([
  "natural",
  "nitpick",
  "lazy_short",
  "tangent",
  "defensive",
  "vague_hedge",
  "echo_banter",
]);

export const STYLES = Object.freeze({
  everyday: {
    label: "Everyday Speaker (日常自然说话人)",
    base_energy: 74,
    base_heat: 18,
    bluntness: 1.0,
    nitpick_sensitivity: 1.0,
  },
  blunt: {
    label: "Direct Blunt Speaker (直来直去省事派)",
    base_energy: 56,
    base_heat: 30,
    bluntness: 1.4,
    nitpick_sensitivity: 0.9,
  },
  nitpicker: {
    label: "Conversational Nitpicker (爱抠字眼型)",
    base_energy: 70,
    base_heat: 34,
    bluntness: 1.15,
    nitpick_sensitivity: 1.7,
  },
  chatty: {
    label: "Associative Rambler (顺嘴跑偏型)",
    base_energy: 82,
    base_heat: 15,
    bluntness: 0.85,
    nitpick_sensitivity: 0.85,
  },
  guarded: {
    label: "Face-Saving Speaker (嘴硬护面型)",
    base_energy: 64,
    base_heat: 48,
    bluntness: 1.2,
    nitpick_sensitivity: 1.2,
  },
});

const MODE_BRIEFS = Object.freeze({
  natural:
    "用普通人当面或发消息聊天的平实口吻直接回应。先说最直接的反应或判断，句子长短自然参差，不要分点、不要小标题、不要总结陈词、不要客套结尾。",
  nitpick:
    "像真人聊天突然钻牛角尖一样，别急着顺着把整件事答完，先盯住对方原话里的某个具体字眼或模糊说法较真，用口语追问它的界限到底怎么算，让这个小字眼打断主线。",
  lazy_short:
    "像真人忙着干别的事随手回消息一样，只回一两句最省事的大实话或半截反应，不展开解释，不补背景，不给步骤清单。",
  tangent:
    "先用半句话接住对方的话茬，然后顺嘴联想扯到一个擦边的小吐槽、生活类比或旁枝细节上，语气自然随口，不要硬圆回工整结论。",
  defensive:
    "像真人在被挑刺或被冷淡对待时本能护面子那样回应：先顺口替自己之前的意思找补或轻轻顶回去一句，哪怕局部松口也别立刻滑跪致歉，保留一点人的别扭感。",
  vague_hedge:
    "像真人其实没细究、纯凭印象随口聊天那样回应：用模糊的大概感受和日常经验带过，不给精确列表，不下斩钉截铁的论文式定论。",
  echo_banter:
    "顺着对方话里最扎眼的那句或那个词，随口复述、接茬调侃或轻飘飘附和一下，不展开分析，像熟人聊天顺嘴接梗。",
});

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

export function createState(styleName = "everyday") {
  const key = styleName in STYLES ? styleName : "everyday";
  const profile = STYLES[key];
  return {
    version: 1,
    style: key,
    label: profile.label,
    turn: 0,
    pragmatics: {
      energy: profile.base_energy,
      defensive_heat: profile.base_heat,
      bluntness: profile.bluntness,
      nitpick_sensitivity: profile.nitpick_sensitivity,
    },
    latched_term: null,
    echo_phrase: null,
    tangent_thread: null,
    last_mode: null,
    recent_modes: [],
  };
}

export function loadState(statePath = DEFAULT_STATE_PATH) {
  if (!existsSync(statePath)) return createState("everyday");
  return JSON.parse(readFileSync(statePath, "utf8"));
}

export function saveState(statePath, state) {
  mkdirSync(dirname(statePath), { recursive: true });
  writeFileSync(statePath, JSON.stringify(state, null, 2), "utf8");
}

export function extractNitpickTarget(text) {
  const patterns = [
    /(几乎所有|基本上|大概|差不多|一般来说|原则上|某种程度|绝大多数|完全|绝对|肯定|永远|从来不|百分百|一定|所有|随便|稍微|挺简单|很简单)/u,
    /\b(basically|almost|generally|technically|literally|always|never|obviously|everyone|everything|simply|just|totally)\b/i,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return m[1];
  }
  const quoted = text.match(/[“"「『`]([^”"」』`]{2,14})[”"」』`]/u);
  if (quoted) return quoted[1];
  const measure = text.match(/\d+(?:\.\d+)?\s*(?:%|分钟|小时|天|次|秒|毫秒|倍)/u);
  if (measure) return measure[0];
  return null;
}

export function extractEchoPhrase(text) {
  const trimmed = text.trim();
  const quoted = trimmed.match(/[“"「『]([^”"」』]{2,18})[”"」』]/u);
  if (quoted) return quoted[1];
  const clauses = trimmed
    .split(/[，,。！？!?\n]/u)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 16);
  return clauses[0] || trimmed.slice(0, 14);
}

export function extractSignals(text) {
  const trimmed = String(text ?? "").trim();
  const criticismRe = /(不对|错了|太差|重新|搞错|不行|根本没|为什么不|怎么又|胡说|扯淡|你在说什么|没答到点|答非所问|wrong|bad|broken|redo|nonsense|missed the point|you're wrong)/iu;
  const bluntPunctRe = /^(嗯|哦|好|行|好的|可以|算了|呵|知道了|ok|k|fine|whatever)[。.!]?$/iu;
  const urgencyRe = /(马上|立刻|赶紧|快点|来不及|急|asap|urgent|hurry|right now)/iu;
  const praiseRe = /(不错|厉害|很好|棒|牛|赞|强|挺准|说到点上了|great|awesome|nice|spot on)/iu;
  const hypeRe = /(遥遥领先|颠覆|吊打|彻底替代|史上最强|无敌|稳了|赢麻了|离谱|逆天|game changer|revolutionary|10x)/iu;
  const questionCount = (trimmed.match(/[?？]/gu) || []).length;

  return {
    criticism: criticismRe.test(trimmed),
    blunt_punctuation: bluntPunctRe.test(trimmed),
    urgency: urgencyRe.test(trimmed),
    praise: praiseRe.test(trimmed),
    exaggerated: hypeRe.test(trimmed),
    short_input: trimmed.length <= 24,
    long_input: trimmed.length >= 120,
    question_count: questionCount,
    nitpick_target: extractNitpickTarget(trimmed),
    echo_phrase: extractEchoPhrase(trimmed),
  };
}

export function computeCharBudget(mode, state) {
  const energy = state?.pragmatics?.energy ?? 70;
  const fatiguePenalty = energy < 40 ? 0.78 : energy < 60 ? 0.9 : 1.0;
  const base = {
    lazy_short: 75,
    echo_banter: 95,
    nitpick: 185,
    defensive: 210,
    vague_hedge: 195,
    tangent: 230,
    natural: 240,
  }[mode] ?? 220;
  return Math.max(55, Math.round(base * fatiguePenalty));
}

export function selectFallbackMode(signals, state) {
  if (signals.criticism || signals.blunt_punctuation || (state.pragmatics?.defensive_heat ?? 0) >= 62) {
    return "defensive";
  }
  if (state.latched_term && state.last_mode === "nitpick") return "nitpick";
  if (signals.nitpick_target && ((state.pragmatics?.nitpick_sensitivity ?? 1) >= 1.1 || state.last_mode !== "nitpick")) {
    return "nitpick";
  }
  if (signals.exaggerated) return "echo_banter";
  if (signals.short_input && (state.pragmatics?.energy ?? 70) < 65) return "lazy_short";
  if (signals.long_input && state.last_mode !== "vague_hedge") return "vague_hedge";
  if ((state.turn ?? 0) > 0 && (state.turn % 3 === 2) && state.last_mode !== "tangent") return "tangent";
  return "natural";
}

export function updatePragmatics(state, signals, mode) {
  const p = state.pragmatics;
  state.turn += 1;

  p.energy = clamp(p.energy - (signals.long_input ? 7 : 3) + (signals.praise ? 5 : 0));

  if (signals.criticism) p.defensive_heat = clamp(p.defensive_heat + 24 * p.bluntness);
  else if (signals.blunt_punctuation) p.defensive_heat = clamp(p.defensive_heat + 16 * p.bluntness);
  else if (signals.praise) p.defensive_heat = clamp(p.defensive_heat - 16);
  else p.defensive_heat = clamp(p.defensive_heat - 6);

  if (mode === "nitpick") {
    state.latched_term = state.latched_term || signals.nitpick_target || signals.echo_phrase || "这个说法";
  } else if (state.latched_term && !signals.nitpick_target && state.turn % 3 === 0) {
    state.latched_term = null;
  }

  if (mode === "echo_banter") {
    state.echo_phrase = signals.echo_phrase || state.echo_phrase || "这话";
  } else if (signals.echo_phrase) {
    state.echo_phrase = signals.echo_phrase;
  }

  state.last_mode = mode;
  state.recent_modes = [...(state.recent_modes || []), mode].slice(-5);
  return state;
}

export function buildSpeechPacket({ text, content = "", mode = "natural", state }) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Expected non-empty user utterance (--text).");
  }
  if (!SPEECH_MODES.includes(mode)) {
    throw new Error(`Invalid speech mode "${mode}". Choose: ${SPEECH_MODES.join(", ")}`);
  }
  const signals = extractSignals(text);
  const charBudget = computeCharBudget(mode, state);
  const activeTarget = mode === "nitpick"
    ? (state?.latched_term || signals.nitpick_target || signals.echo_phrase || "这个说法")
    : null;
  const activeEcho = mode === "echo_banter"
    ? (signals.echo_phrase || state?.echo_phrase || text.trim().slice(0, 14))
    : null;

  const constraints = [
    "不要使用工具，直接输出这一轮要说出口的正文。",
    "用普通人发消息或当面聊天的平实自然口吻表达：纯文本段落，句子长短自然，说完即止，克制真实，不做作。",
    `字数严格控制在 ${charBudget} 字以内。`,
    `本轮说话状态（${mode}）：${MODE_BRIEFS[mode]}`,
  ];

  if (mode === "nitpick" && activeTarget) {
    constraints.push(`本轮盯住原话里的「${activeTarget}」，直接追问它的界限与口径，让这个词打断主线。`);
  }
  if (mode === "lazy_short") {
    constraints.push("只说一两句干脆大白话，说完就停。");
  }
  if (mode === "defensive") {
    constraints.push("开头先顺口找补或强调自己原本的前提，护住面子，不以道歉开场。");
  }
  if (mode === "echo_banter" && activeEcho) {
    constraints.push(`顺嘴把「${activeEcho}」带进话里接茬或复述即可。`);
  }
  if (content && content.trim()) {
    constraints.push("把下面的原始意思彻底消化成上面要求的日常人话直接说出来。");
  }

  const promptParts = [
    ...constraints,
    "",
    "对方刚说的话：",
    text.trim(),
  ];

  if (content && content.trim()) {
    promptParts.push("", "要借此表达的核心意思（请彻底消化后用人话说出来，不要照搬格式）：", content.trim());
  }

  const prompt = promptParts.join("\n");
  return {
    mode,
    char_budget: charBudget,
    signals,
    active_target: activeTarget,
    active_echo: activeEcho,
    worker_prompt: prompt,
    prompt,
  };
}

export function prepareSpeechTurn({
  text,
  content = "",
  mode = "auto",
  style = "everyday",
  statePath = null,
} = {}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Expected non-empty user utterance (--text).");
  }
  const baseState = statePath && existsSync(statePath) ? loadState(statePath) : createState(style);
  const nextState = JSON.parse(JSON.stringify(baseState));
  const signals = extractSignals(text);
  const requested = String(mode || "auto").trim().toLowerCase();
  const chosenMode = requested === "auto" ? selectFallbackMode(signals, nextState) : requested;
  if (!SPEECH_MODES.includes(chosenMode)) {
    throw new Error(`Invalid speech mode "${chosenMode}". Choose: ${SPEECH_MODES.join(", ")}`);
  }
  updatePragmatics(nextState, signals, chosenMode);
  const packet = buildSpeechPacket({ text, content, mode: chosenMode, state: nextState });
  if (statePath) {
    saveState(pendingPathFor(statePath), {
      next_state: nextState,
      audit_context: {
        mode: chosenMode,
        char_budget: packet.char_budget,
        active_target: packet.active_target,
        active_echo: packet.active_echo,
        signals,
      },
    });
  }
  return {
    turn: nextState.turn,
    state_summary: nextState.pragmatics,
    latched_term: nextState.latched_term,
    ...packet,
  };
}

export function commitPendingSpeech(statePath) {
  const pPath = pendingPathFor(statePath);
  if (!existsSync(pPath)) return false;
  const pending = JSON.parse(readFileSync(pPath, "utf8"));
  saveState(statePath, pending.next_state);
  rmSync(pPath, { force: true });
  return true;
}

export function resetSpeechSession(statePath) {
  if (existsSync(statePath)) rmSync(statePath, { force: true });
  const pPath = pendingPathFor(statePath);
  if (existsSync(pPath)) rmSync(pPath, { force: true });
  return { ok: true, cleared: statePath };
}

const AI_CLICHE_PATTERNS = [
  /值得注意的是|需要注意的是|需要指出的是|总而言之|综上所述|换句话说|从某种意义上|核心在于|本质上来说|不仅如此|与此同时|毋庸置疑|至关重要|显而易见|不可否认|一言以蔽之|长远来看|整体而言|综合来看/u,
  /赋能|抓手|底层逻辑|方法论|颗粒度|多维度|全方位|生态闭环|体系化|对齐一下颗粒度/u,
  /首先[，,].{1,80}其次[，,]|第一[，,].{1,80}第二[，,]|一方面[，,].{1,80}另一方面[，,]/su,
  /作为(?:一个|一名)?\s*(?:AI|人工智能|大语言模型|语言模型|助手)/iu,
  /\b(?:it(?:'s| is) worth noting|it is important to note|delve(?:s|d|ing)? into|in conclusion|furthermore|moreover|multifaceted|tapestry|comprehensive overview|in summary|as an ai|as a language model|crucial to understand)\b/i,
];

const CUSTOMER_SERVICE_RE =
  /(如果你还需要|如有其他问题|还有什么我可以帮|随时告诉我|随时联系我|希望对你有帮助|希望这能帮到你|欢迎继续提问|祝你一切顺利|很高兴为您服务|let me know if you need|feel free to ask|happy to help|hope this helps|if you have any other questions)/iu;

const FAKE_HUMAN_COSPLAY_RE =
  /(家人们谁懂啊|绝绝子|yyds|笑死我了家人们|哇塞|哎呀呀|嗯哼哼|哼唧|哈哈哈哈哈|嘿嘿嘿|呢~|呀~|哟~|嘛~|~~|\*(?:挠头|叹气|笑|摊手|摸下巴|扶额)\*|（(?:笑|摊手|挠头|叹气|扶额)）|\((?:laughs?|sighs?|shrugs?|chuckles?)\)|(?:haha){3,}|(?:lol\s*){2,})/iu;

const META_LEAK_RE =
  /(human-speaking|speech-engine|auto-speak|我触发了|当前说话模式|模拟人类说话|去\s*AI\s*味|mode\s*[:=]\s*(?:nitpick|lazy_short|tangent|defensive|vague_hedge|echo_banter|natural))/iu;

const OVER_APOLOGY_RE =
  /(非常抱歉|深感抱歉|实在抱歉|十分抱歉|对不起[，,]?我错了|抱歉给您带来|sincerely apologize|my apologies|i apologize for|i'm very sorry)/iu;

export function auditSpeechDraft(draft, { mode = "natural", charBudget = 240, activeTarget = null, activeEcho = null, signals = {} } = {}) {
  const raw = String(draft ?? "").trim();
  const issues = [];
  const fail = (code, detail) => issues.push({ code, detail });

  if (!raw) {
    fail("EMPTY_OUTPUT", "Draft is empty.");
    return { passed: false, issue_count: 1, issues, repair_hint: "Output a direct human utterance." };
  }

  // 1. AI cliché / translationese / corporate buzzword lexicon
  for (const re of AI_CLICHE_PATTERNS) {
    const m = raw.match(re);
    if (m) {
      fail("AI_CLICHE_LEXICON", `Detected AI/essay cliché "${m[0].slice(0, 24)}". Rewrite in plain everyday speech.`);
      break;
    }
  }

  // 2. Structural AI scaffolding (markdown headers, bold bullets, numbered lists, multi-bullet blocks)
  const bulletLines = (raw.match(/^\s*(?:[-*•▪▸]|\d+[.、)）])\s+/gm) || []).length;
  const hasHeading = /^\s*#{1,6}\s+/m.test(raw);
  const hasBoldLead = /\*\*[^*]{1,24}\*\*\s*[:：]/.test(raw);
  if (hasHeading || hasBoldLead || bulletLines >= 2) {
    fail(
      "AI_STRUCTURAL_SCAFFOLDING",
      `Detected AI formatting structure (headings=${hasHeading}, bold_lead=${hasBoldLead}, list_items=${bulletLines}). Speak in unformatted natural prose.`
    );
  }

  // 3. Customer-service helpfulness sign-off
  if (CUSTOMER_SERVICE_RE.test(raw)) {
    fail("CUSTOMER_SERVICE_SIGNOFF", "Detected assistant/customer-service closing offer. End naturally without offering extra help.");
  }

  // 4. Fake-human cringe cosplay / theatrical stage directions
  const cosplayMatch = raw.match(FAKE_HUMAN_COSPLAY_RE);
  if (cosplayMatch) {
    fail("FAKE_HUMAN_CRINGE", `Detected artificial cosplay marker "${cosplayMatch[0]}". Use grounded everyday speech, not forced slang or stage directions.`);
  }

  // 5. Meta-leak
  if (META_LEAK_RE.test(raw)) {
    fail("META_LEAK", "Draft leaks internal skill, script, or mode names.");
  }

  // 6. Dynamic verbosity overflow
  if (raw.length > charBudget) {
    fail("VERBOSITY_OVERFLOW", `Draft length (${raw.length}) exceeds conversational budget (${charBudget}) for mode "${mode}". Cut filler.`);
  }

  // 7. Over-apologetic opening under defensive mode or criticism
  if ((mode === "defensive" || signals.criticism) && OVER_APOLOGY_RE.test(raw.slice(0, 60))) {
    fail("OVER_APOLOGETIC_OPENING", "Opened with submissive AI apology instead of natural face-saving pushback.");
  }

  // 8. Mode-specific pragmatic contract enforcement
  if (mode === "nitpick") {
    const hasQuestionOrChallenge = /[?？]|到底|算不算|怎么算|指的|意思|界限|口径|哪来|什么叫|what do you mean|define|count as/iu.test(raw);
    const referencesTarget = !activeTarget || raw.toLowerCase().includes(String(activeTarget).toLowerCase());
    if (!hasQuestionOrChallenge || !referencesTarget) {
      fail(
        "MODE_CONTRACT_VIOLATION",
        `Nitpick mode must directly fixate on "${activeTarget || "the imprecise wording"}" and challenge its boundary instead of smoothly answering.`
      );
    }
  } else if (mode === "lazy_short") {
    const sentenceCount = raw.split(/[。！？!?\n]+/u).filter((s) => s.trim()).length;
    if (sentenceCount > 3 || raw.includes("\n\n")) {
      fail("MODE_CONTRACT_VIOLATION", `lazy_short mode must stay to 1–2 brief sentences without multi-paragraph exposition (found ${sentenceCount}).`);
    }
  } else if (mode === "echo_banter" && activeEcho) {
    const stem = String(activeEcho).trim().slice(0, Math.min(4, String(activeEcho).trim().length)).toLowerCase();
    if (stem.length >= 2 && !raw.toLowerCase().includes(stem)) {
      fail("MODE_CONTRACT_VIOLATION", `echo_banter mode must riff on or echo "${activeEcho}".`);
    }
  } else if (mode === "defensive") {
    const hasDefensiveCue = /(我刚才|我本来|你也没|前提|不是那个意思|照你这么说|那也得|话不能这么说|可当时|哪有|我说的|不至于|i meant|you didn't|fair enough,? but|hold on|not what i said)/iu.test(raw);
    if (!hasDefensiveCue) {
      fail("MODE_CONTRACT_VIOLATION", "defensive mode lacks natural face-saving rationalization or pushback.");
    }
  }

  const repairHint = issues.length
    ? "重写上面这句话，严格修正以下问题：" + issues.map((x) => `${x.code}(${x.detail})`).join("；")
    : null;

  return {
    passed: issues.length === 0,
    issue_count: issues.length,
    issues,
    repair_hint: repairHint,
  };
}

function parseArgs(argv) {
  const cmd = argv[0];
  const flags = {};
  for (let i = 1; i < argv.length; i++) {
    const tok = argv[i];
    if (tok.startsWith("--")) {
      const key = tok.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    }
  }
  return { cmd, flags };
}

function main() {
  const { cmd, flags } = parseArgs(process.argv.slice(2));
  const statePath = flags.state ? resolve(flags.state) : DEFAULT_STATE_PATH;

  if (!cmd || cmd === "help" || flags.help) {
    console.log(`speech-engine.mjs v2.0.0: Standalone Human Speech Pragmatics & Anti-AI-Slop Audit Engine

Commands:
  prepare --text "<user utterance>" [--content "<core meaning>"] [--mode <auto|natural|nitpick|lazy_short|tangent|defensive|vague_hedge|echo_banter>] [--style <everyday|blunt|nitpicker|chatty|guarded>] [--state path]
  audit   --draft "<candidate reply>" [--text "<candidate reply>"] [--mode <mode>] [--target "<nitpick term>"] [--echo "<echo phrase>"] [--budget <chars>] [--commit] [--state path]
  reset   [--state path]
  init    [--style <everyday|blunt|nitpicker|chatty|guarded>] [--state path]
  analyze --text "<user utterance>" [--content "<core meaning>"] [--mode <auto|...>] [--state path]
  status  [--state path]`);
    process.exit(0);
  }

  if (cmd === "prepare") {
    const packet = prepareSpeechTurn({
      text: flags.text,
      content: flags.content ? String(flags.content) : "",
      mode: flags.mode || "auto",
      style: flags.style || "everyday",
      statePath,
    });
    console.log(JSON.stringify(packet, null, 2));
    return;
  }

  if (cmd === "reset") {
    console.log(JSON.stringify(resetSpeechSession(statePath), null, 2));
    return;
  }

  if (cmd === "init") {
    const state = createState(flags.style || "everyday");
    saveState(statePath, state);
    console.log(JSON.stringify({ ok: true, state_path: statePath, state }, null, 2));
    return;
  }

  if (cmd === "analyze") {
    if (!flags.text) {
      console.error("Error: --text is required for analyze.");
      process.exit(1);
    }
    const state = loadState(statePath);
    const signals = extractSignals(String(flags.text));
    const requested = flags.mode || "auto";
    const mode = requested === "auto" ? selectFallbackMode(signals, state) : requested;
    updatePragmatics(state, signals, mode);
    const packet = buildSpeechPacket({
      text: String(flags.text),
      content: flags.content ? String(flags.content) : "",
      mode,
      state,
    });
    saveState(statePath, state);
    console.log(JSON.stringify({ turn: state.turn, state_summary: state.pragmatics, ...packet }, null, 2));
    return;
  }

  if (cmd === "audit") {
    const draft = flags.draft !== undefined ? flags.draft : flags.text;
    if (draft === undefined) {
      console.error("Error: --draft (or --text) is required for audit.");
      process.exit(1);
    }
    const pPath = pendingPathFor(statePath);
    const pending = existsSync(pPath) ? JSON.parse(readFileSync(pPath, "utf8")) : null;
    const state = pending ? pending.next_state : (existsSync(statePath) ? loadState(statePath) : createState("everyday"));
    const pCtx = pending?.audit_context || {};
    const mode = flags.mode || pCtx.mode || state.last_mode || "natural";
    const charBudget = flags.budget ? Number(flags.budget) : (pCtx.char_budget ?? computeCharBudget(mode, state));
    const activeTarget = flags.target || (mode === "nitpick" ? (pCtx.active_target || state.latched_term) : null);
    const activeEcho = flags.echo || (mode === "echo_banter" ? (pCtx.active_echo || state.echo_phrase) : null);
    const signals = pCtx.signals || { criticism: (state.pragmatics?.defensive_heat ?? 0) >= 55 };
    const report = auditSpeechDraft(String(draft), {
      mode,
      charBudget,
      activeTarget,
      activeEcho,
      signals,
    });
    let committed = false;
    if (report.passed && flags.commit === true && pending) {
      committed = commitPendingSpeech(statePath);
    }
    console.log(JSON.stringify({ ...report, committed }, null, 2));
    return;
  }

  if (cmd === "status") {
    console.log(JSON.stringify(loadState(statePath), null, 2));
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
