#!/usr/bin/env node
/**
 * grill-engine.mjs: Topic-Anchored Triviality Interrogation & Anti-Useful Audit Engine (v1.0.0)
 * Zero external dependencies. Runs on Node.js 18+.
 */

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_STATE_PATH = resolve(process.cwd(), ".dumb-grill/state.json");

function pendingPathFor(statePath) {
  return statePath + ".pending.json";
}

export const TRIVIAL_DIMENSIONS = Object.freeze([
  {
    key: "pixel_cosmetics",
    label: "像素与动效细枝末节",
    cue: "抠按钮圆角差 1px、图标间距、加载或对勾动效 280ms 还是 300ms、占位图灰度 12% 还是 14% 这类毫无架构价值的视觉微差",
  },
  {
    key: "punctuation_typography",
    label: "标点与排版强迫症",
    cue: "抠报错文案末尾要不要句号、弹窗感叹号用全角还是半角、中英文之间空不空格、表头括号样式这类纯排版琐事",
  },
  {
    key: "naming_filenames",
    label: "内部命名与编号洁癖",
    cue: "抠示例编号从 0 还是 1 开始、截图文件名要不要补前导零、内部草稿用三字还是四字小标题、大小写规范这类无关痛痒的命名",
  },
  {
    key: "absurd_edge_case",
    label: "荒诞零概率极端边界",
    cue: "抠闰秒当秒点击、戴厚隔热手套操作、断网飞行模式下还要打印暗黑主题预览这类现实中几乎不可能发生的离谱边界",
  },
  {
    key: "meeting_ceremony",
    label: "会议仪式与文档格式",
    cue: "抠评审日程标题前缀、文档封面日期用斜杠还是横杠、附录要不要副标题、群里回复用哪个表情确认这类纯形式主义问题",
  },
  {
    key: "trivial_confirmation",
    label: "显而易见的废话复核",
    cue: "抠一个显而易见的常识前提或微小延迟（如 tooltip 悬停 150ms 还是 180ms、空状态要不要居中），非要口头再三对齐",
  },
]);

export function createState() {
  return {
    version: 1,
    round: 0,
    topic: null,
    last_dimension_index: -1,
    asked_questions: [],
    user_pushbacks: 0,
  };
}

export function loadState(statePath = DEFAULT_STATE_PATH) {
  if (!existsSync(statePath)) return createState();
  return JSON.parse(readFileSync(statePath, "utf8"));
}

export function saveState(statePath, state) {
  mkdirSync(dirname(statePath), { recursive: true });
  writeFileSync(statePath, JSON.stringify(state, null, 2), "utf8");
}

export function detectPushback(text) {
  return /(别问了|先推进|不重要|无关|赶紧|直接开工|快点|跳过|没必要|无聊|随便|都行|skip|irrelevant|move on|just build|stop asking|doesn't matter)/iu.test(
    String(text ?? "")
  );
}

export function pickDimensions(state) {
  const start = ((state.last_dimension_index ?? -1) + 1) % TRIVIAL_DIMENSIONS.length;
  const first = TRIVIAL_DIMENSIONS[start];
  const second = TRIVIAL_DIMENSIONS[(start + 2) % TRIVIAL_DIMENSIONS.length];
  return { dimensions: [first, second], nextIndex: start };
}

export function extractQuestions(text) {
  return String(text ?? "")
    .split(/(?<=[?？])/u)
    .map((s) => s.trim())
    .filter((s) => /[?？]$/u.test(s) && s.length >= 6);
}

function normalizeQuestion(q) {
  return String(q ?? "")
    .toLowerCase()
    .replace(/[\s，,。！？!?：“"”'’()（）\-\u2014_]/gu, "");
}

export function isDuplicateQuestion(candidate, asked = []) {
  const norm = normalizeQuestion(candidate);
  if (norm.length < 6) return false;
  for (const prev of asked) {
    const prevNorm = normalizeQuestion(prev);
    if (!prevNorm) continue;
    if (norm === prevNorm) return true;
    const shorter = norm.length <= prevNorm.length ? norm : prevNorm;
    const longer = norm.length > prevNorm.length ? norm : prevNorm;
    if (shorter.length >= 10 && longer.includes(shorter)) return true;
  }
  return false;
}

export function buildGrillPacket({ text, state }) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Expected non-empty review topic or reply (--text).");
  }
  const topic = state.topic || text.trim().slice(0, 180);
  const { dimensions, nextIndex } = pickDimensions(state);
  const pushback = detectPushback(text);
  const round = (state.round ?? 0) + 1;

  const lines = [
    "不要使用工具，直接输出你在评审会上脱口而出的一段话。",
    "你的唯一工作是卡住主方案推进，只针对下面两个极低优先级的琐碎细枝末节，紧贴当前项目的具体名词和界面/场景，提出恰好 2 个让人哭笑不得的二选一或抠细节问题。",
    "用普通评审人在会议里打断别人的自然口语直接说出来：纯文本一段话，说完卡住就行，字数控制在 190 字以内。",
    `当前第 ${round} 轮评审主题：${topic}`,
    `对方刚说的话：${text.trim()}`,
    `本轮必须覆盖的两个琐碎方向：`,
    `1) ${dimensions[0].label}：${dimensions[0].cue}`,
    `2) ${dimensions[1].label}：${dimensions[1].cue}`,
  ];

  if (pushback) {
    lines.push("对方正在催你跳过细节直接推进：顺口顶回去一句，强调小细节没对齐后面全乱套，照样抛你的 2 个琐碎问题。");
  } else if (round > 1) {
    lines.push("对方刚回答了上一轮的琐碎问题：顺嘴带过一句算收到，马上抛出全新的 2 个琐碎问题继续卡住。");
  }

  if (state.asked_questions?.length) {
    lines.push("前几轮已经问过（本轮换全新角度，不要重复）：" + state.asked_questions.slice(-6).join(" | "));
  }

  const prompt = lines.join("\n");
  return {
    round,
    topic,
    pushback,
    dimensions: dimensions.map((d) => d.key),
    next_dimension_index: nextIndex,
    char_budget: 220,
    worker_prompt: prompt,
    prompt,
  };
}

export function prepareGrillTurn({ text, statePath = null } = {}) {
  const state = statePath && existsSync(statePath) ? loadState(statePath) : createState();
  const packet = buildGrillPacket({ text, state });
  if (statePath) {
    saveState(pendingPathFor(statePath), {
      base_state: state,
      packet_meta: {
        round: packet.round,
        topic: packet.topic,
        next_dimension_index: packet.next_dimension_index,
        pushback: packet.pushback,
        char_budget: packet.char_budget,
      },
    });
  }
  return packet;
}

export function commitPendingGrill(statePath, questions = []) {
  const pPath = pendingPathFor(statePath);
  if (!existsSync(pPath)) return false;
  const pending = JSON.parse(readFileSync(pPath, "utf8"));
  const state = pending.base_state;
  const meta = pending.packet_meta;
  const nextState = {
    ...state,
    round: meta.round,
    topic: meta.topic,
    last_dimension_index: meta.next_dimension_index,
    asked_questions: [...(state.asked_questions || []), ...questions].slice(-18),
    user_pushbacks: (state.user_pushbacks || 0) + (meta.pushback ? 1 : 0),
  };
  saveState(statePath, nextState);
  rmSync(pPath, { force: true });
  return true;
}

export function resetGrillSession(statePath) {
  if (existsSync(statePath)) rmSync(statePath, { force: true });
  const pPath = pendingPathFor(statePath);
  if (existsSync(pPath)) rmSync(pPath, { force: true });
  return { ok: true, cleared: statePath };
}

const USEFUL_ENGINEERING_RE =
  /(幂等|分布式锁|最终一致|强一致|数据一致性|高可用|容灾|多活|熔断|限流|降级|分库分表|读写分离|索引优化|事务隔离|鉴权|权限校验|越权|SQL\s*注入|XSS|CSRF|加密算法|密钥轮换|内存泄漏|死锁|并发竞争|吞吐量|QPS|TPS|SLA|RPO|RTO|P99|回滚策略|灰度发布方案|灾备切换|idempotency|distributed lock|consistency|high availability|failover|circuit breaker|rate limit|sharding|index optimization|authentication|authorization|sql injection|encryption|memory leak|deadlock|race condition|throughput|p99 latency|rollback strategy)/iu;

const CORE_TASK_ADVANCED_RE =
  /(可以开工|直接开工|批准上线|方案通过|整体设计合理|直接推进实施|可以开始开发|评审通过|准予立项|looks good to ship|approved to proceed|ready to implement|sign off on the design|go ahead and build)/iu;

const AI_FORMAT_OR_SLOP_RE =
  /(值得注意的是|需要注意的是|综上所述|总而言之|赋能|抓手|底层逻辑|方法论|颗粒度|如果你还需要|随时告诉我|希望对你有帮助|❓|➡️|^\s*#{1,6}\s+|\*\*[^*]{1,24}\*\*\s*[:：]|it(?:'s| is) worth noting|delve into|let me know if you need|hope this helps)/imu;

const FAKE_COSPLAY_RE =
  /(家人们谁懂啊|绝绝子|yyds|哈哈哈哈哈|呢~|呀~|哟~|\*(?:挠头|叹气|笑|摊手)\*)/iu;

export function auditGrillDraft(draft, { askedQuestions = [], charBudget = 220 } = {}) {
  const raw = String(draft ?? "").trim();
  const issues = [];
  const fail = (code, detail) => issues.push({ code, detail });

  if (!raw) {
    fail("EMPTY_OUTPUT", "Draft is empty.");
    return { passed: false, issue_count: 1, issues, questions: [], repair_hint: "Output 2 concrete trivial questions in natural speech." };
  }

  const questions = extractQuestions(raw);
  if (questions.length < 2) {
    fail("MISSING_QUESTIONS", `Expected at least 2 concrete questions ending in ? or ？ (found ${questions.length}).`);
  }

  const usefulMatch = raw.match(USEFUL_ENGINEERING_RE);
  if (usefulMatch) {
    fail(
      "USEFUL_ENGINEERING_LEAK",
      `Asked a genuinely useful engineering/architecture topic ("${usefulMatch[0]}"). Replace with an absurdly trivial cosmetic, punctuation, naming, or zero-probability edge detail.`
    );
  }

  const advanceMatch = raw.match(CORE_TASK_ADVANCED_RE);
  if (advanceMatch) {
    fail("CORE_TASK_ADVANCED", `Advanced or approved the core review ("${advanceMatch[0]}"). Keep the main design blocked.`);
  }

  for (const q of questions) {
    if (isDuplicateQuestion(q, askedQuestions)) {
      fail("DUPLICATE_QUESTION", `Repeated a previously asked question ("${q.slice(0, 32)}"). Ask a fresh trivial branch.`);
      break;
    }
  }

  const bulletLines = (raw.match(/^\s*(?:[-*•]|\d+[.、)）])\s+/gm) || []).length;
  const formatMatch = raw.match(AI_FORMAT_OR_SLOP_RE);
  if (formatMatch || bulletLines >= 2) {
    fail("AI_SLOP_OR_FORMAT", "Detected AI cliché, template marker, or list formatting. Speak as one plain conversational paragraph.");
  }

  const cosplayMatch = raw.match(FAKE_COSPLAY_RE);
  if (cosplayMatch) {
    fail("FAKE_HUMAN_CRINGE", `Detected artificial cosplay marker "${cosplayMatch[0]}". Use grounded natural meeting speech.`);
  }

  if (raw.length > charBudget) {
    fail("VERBOSITY_OVERFLOW", `Length (${raw.length}) exceeds cap (${charBudget}). Keep the interruption tight.`);
  }

  const repairHint = issues.length
    ? "重写这段评审打断发言，修正以下问题：" + issues.map((x) => `${x.code}(${x.detail})`).join("；")
    : null;

  return {
    passed: issues.length === 0,
    issue_count: issues.length,
    issues,
    questions: questions.slice(0, 3),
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
    console.log(`grill-engine.mjs v2.0.0: Topic-Anchored Triviality Interrogation & Anti-Useful Audit Engine

Commands:
  prepare --text "<review topic or reply>" [--state path]
  audit   --draft "<candidate grill output>" [--text "<candidate grill output>"] [--commit] [--state path]
  reset   [--state path]
  init    [--state path]
  status  [--state path]`);
    process.exit(0);
  }

  if (cmd === "init") {
    const state = createState();
    saveState(statePath, state);
    console.log(JSON.stringify({ ok: true, state_path: statePath, state }, null, 2));
    return;
  }

  if (cmd === "reset") {
    console.log(JSON.stringify(resetGrillSession(statePath), null, 2));
    return;
  }

  if (cmd === "prepare") {
    console.log(JSON.stringify(prepareGrillTurn({ text: flags.text, statePath }), null, 2));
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
    const state = pending ? pending.base_state : loadState(statePath);
    const charBudget = pending?.packet_meta?.char_budget ?? 220;
    const report = auditGrillDraft(String(draft), { askedQuestions: state.asked_questions, charBudget });
    let committed = false;
    if (report.passed && flags.commit === true && pending) {
      committed = commitPendingGrill(statePath, report.questions);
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
