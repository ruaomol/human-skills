#!/usr/bin/env node
/**
 * carbon-engine.mjs — Deterministic Carbon-Based Small Model Defect Simulator
 * Zero external dependencies. Runs on Node.js 18+.
 *
 * Mechanistically enforces real human cognitive & biological constraints:
 *   1. Biological state dynamics (glucose, adenosine/fatigue, cortisol, dopamine, 20W cognitive budget)
 *   2. Real 4±1 working-memory (RAM) truncation with primacy/recency & emotional saliency
 *   3. Real Ebbinghaus memory decay & reconstructive read-triggers-overwrite mutation
 *   4. Causal defect activation (no random cosplay — defects fire from real state thresholds)
 *   5. Silicon-leak audit on draft responses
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
    glucose: 50,
    adenosine: 60,
    cortisol: 72,
    dopamine: 38,
  },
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
  // Real-clock fatigue baseline: 00:00–05:59 high fatigue; 13:00–15:00 post-lunch dip
  if (hour >= 0 && hour < 6) return 75;
  if (hour >= 13 && hour <= 15) return 55;
  if (hour >= 22) return 65;
  return 25;
}

function createState(presetName = "baseline", level = 2, useRealClock = true) {
  const p = PRESETS[presetName] || PRESETS.baseline;
  const hour = new Date().getHours();
  const clockAdenosine = useRealClock ? computeCircadianAdenosine(hour) : p.adenosine;
  const initialAdenosine = useRealClock
    ? clamp(Math.round(p.adenosine * 0.6 + clockAdenosine * 0.4))
    : p.adenosine;

  return {
    version: 1,
    preset: presetName in PRESETS ? presetName : "baseline",
    label: p.label,
    level: Math.max(1, Math.min(3, Number(level) || 2)),
    turn: 0,
    hour,
    traits: {
      base_ram: p.base_ram,
      ego_sensitivity: p.ego_sensitivity,
      patience: p.patience,
      bias_rigidity: p.bias_rigidity,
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
  };
}

function splitIntoChunks(text) {
  // Split input into meaningful clauses/requirements (supports Chinese + English)
  const rawLines = text
    .replace(/\r\n/g, "\n")
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  for (const line of rawLines) {
    // Split numbered/bulleted items or multi-sentence blocks
    const parts = line
      .split(/(?<=[。！？!?；;])|(?<=\.\s)|(?=\d+[.、)）]\s*)/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1);
    if (parts.length === 0) chunks.push(line);
    else chunks.push(...parts);
  }
  return chunks;
}

function scoreEmotionalSaliency(text) {
  let score = 0;
  const criticismRe = /(不对|错了|太差|重新|垃圾|搞错|不行|根本没|为什么不|怎么又|wrong|bad|broken|redo|fix this|failed|stupid|terrible)/i;
  const urgencyRe = /(马上|立刻|赶紧|(?:今天|今晚|明天).{0,6}必须|ddl|deadline|urgent|asap|快点|来不及|必须上线)/i;
  const praiseRe = /(不错|厉害|很好|棒|牛|赞|great|awesome|nice|good job|love this)/i;
  const bluntPunctRe = /^(嗯|哦|好|行|好的|可以|算了)[。.]?$/;
  const optionCount = (text.match(/(?:^|\n|\s)(?:[A-F][.、)）]|[1-9][.、)）]|或者|还是|\bor\b)/gi) || []).length;

  const signals = {
    criticism: criticismRe.test(text),
    urgency: urgencyRe.test(text),
    praise: praiseRe.test(text),
    blunt_punctuation: bluntPunctRe.test(text.trim()),
    option_overload: optionCount >= 4,
    question_count: (text.match(/[?？]/g) || []).length,
  };

  if (signals.criticism) score += 3;
  if (signals.urgency) score += 2;
  if (signals.praise) score += 2;
  if (signals.blunt_punctuation) score += 3;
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
  // Strip list-item numbering prefix first so "4.保留..." doesn't become "大概某个数.保留..."
  const withoutListNum = chunk.replace(/^\s*\d+[.、)）]\s*/, "");
  // Produce a genuinely blurred gist with specifics stripped (numbers, flags, exact names)
  const stripped = withoutListNum
    .replace(/`[^`]+`/g, "[某个参数/名字]")
    .replace(/\b\d+(?:\.\d+)?%?\b/g, "大概某个数")
    .replace(/[一二三四五六七八九十百千万]+\s*(个|项|条|次|分钟|小时|天)/g, "好几个$1");
  return stripped.length > 26 ? `${stripped.slice(0, 24)}……（后半句扫过没细看）` : stripped;
}

function decayAndRetrieveMemories(state) {
  const retrieved = [];
  const forgotten = [];

  for (const mem of state.memories) {
    const dt = Math.max(1, state.turn - mem.last_turn);
    // Ebbinghaus retention R = exp(-dt / S); emotional memories have much higher stability S
    const stability = (1.5 + mem.emotional_weight * 2.5 + mem.rehearsals * 1.2) * (state.level === 1 ? 1.8 : state.level === 3 ? 0.65 : 1.0);
    const retention = Math.exp(-dt / stability);
    mem.retention = Number(retention.toFixed(2));

    if (retention < 0.28) {
      forgotten.push({ id: mem.id, kind: mem.kind, status: "FORGOTTEN" });
    } else if (retention < 0.65) {
      // Read-triggers-overwrite: mutate stored text subtly toward lossy/reconstructed form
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

  // Keep only active/semi-active memories (prune completely forgotten dry ones)
  state.memories = state.memories.filter((m) => m.retention >= 0.22);
  return { retrieved, forgotten };
}

function computeActiveDefects(state, signals, overflowCount, totalChars) {
  const b = state.biology;
  const defects = [];

  if (overflowCount > 0) {
    defects.push({
      code: "RAM_OVERFLOW",
      severity: overflowCount >= 3 ? "high" : "medium",
      constraint: `Working memory overflowed: ${overflowCount} middle item(s) were genuinely lost/blurred. Reason ONLY from retained_chunks. Do NOT silently fulfill dropped_chunks unless the user explicitly reminds you later.`,
    });
  }

  if (b.cortisol >= 55 || signals.criticism || signals.blunt_punctuation) {
    defects.push({
      code: "EGO_FIREWALL",
      severity: b.cortisol >= 75 ? "high" : "medium",
      constraint: signals.blunt_punctuation
        ? "Ambiguous blunt reply detected: interpret tone as cold/annoyed before checking literal meaning."
        : "Ego threat active: do NOT apologize cleanly on beat 1. React defensively, rationalize your prior intent, or shift partial blame to ambiguous context before any reluctant concession.",
    });
  }

  if (state.anchored_beliefs.length > 0 && state.level >= 2) {
    defects.push({
      code: "CONFIRMATION_ANCHOR",
      severity: "medium",
      constraint: `Prior anchor active (${state.anchored_beliefs[state.anchored_beliefs.length - 1]}): favor evidence supporting this belief and downplay counter-evidence as edge cases.`,
    });
  }

  if (state.sunk_cost_investments.length > 0 && state.level >= 2) {
    defects.push({
      code: "SUNK_COST_LOCK",
      severity: "medium",
      constraint: `Sunk cost active (${state.sunk_cost_investments[state.sunk_cost_investments.length - 1]}): resist throwing away prior effort; prefer patching it over a clean reset.`,
    });
  }

  if (b.cognitive_budget < 45 || (state.level >= 2 && totalChars < 120 && !signals.criticism)) {
    defects.push({
      code: "SYSTEM_1_SNAP",
      severity: b.cognitive_budget < 30 ? "high" : "medium",
      constraint: "20W budget low: rely on fast pattern-matching intuition (max 1 reasoning step). Skip exhaustive edge-case checks and jump to the most familiar plausible conclusion.",
    });
  }

  if (signals.option_overload) {
    defects.push({
      code: "CHOICE_PARALYSIS",
      severity: "high",
      constraint: "Too many options (>3): struggle to compare systematically, fixate on one minor trait, or bounce the choice back to the user.",
    });
  }

  if (b.dopamine <= 38 && totalChars > 100 && !signals.urgency) {
    defects.push({
      code: "PROCRASTINATION_AVOIDANCE",
      severity: "medium",
      constraint: "Low dopamine on tedious task: resist doing full heavy execution right now; propose doing only the easiest visible fragment first or deferring the hard part.",
    });
  }

  if (b.glucose <= 45) {
    defects.push({
      code: "LOW_GLUCOSE_IRRITABILITY",
      severity: "medium",
      constraint: "Low blood sugar: noticeably shorter patience, terser responses, lower tolerance for abstract explanations.",
    });
  }

  if (b.adenosine >= 70) {
    defects.push({
      code: "FATIGUE_DRIFT",
      severity: "high",
      constraint: "High sleep debt/fatigue: lose minor logical precision, miss subtle contradictions, or drift into tangential/overthinking remarks.",
    });
  }

  // Cap active defects so behavior stays realistic rather than cartoonish
  const maxActive = state.level === 1 ? 2 : state.level === 2 ? 3 : 5;
  return defects.slice(0, maxActive);
}

function runIntake(statePath, text) {
  const state = loadState(statePath);
  state.turn += 1;

  const { score: emoScore, signals } = scoreEmotionalSaliency(text);
  const chunks = splitIntoChunks(text);
  const ramSlots = effectiveRamSlots(state);

  // Update biology causally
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

  // Real 4±1 Working Memory Filtering (Primacy + Recency + Emotional Saliency)
  let retained = [];
  let blurred = [];
  let dropped = [];

  if (chunks.length <= ramSlots) {
    retained = chunks.map((c, i) => ({ index: i + 1, text: c, reason: "fits_in_ram" }));
  } else {
    const scored = chunks.map((c, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === chunks.length - 1;
      const { score: chunkEmo } = scoreEmotionalSaliency(c);
      const priority = (isFirst ? 10 : 0) + (isLast ? 9 : 0) + chunkEmo * 2.5 - Math.abs(idx - chunks.length / 2) * 0.1;
      return { index: idx + 1, text: c, priority, isFirst, isLast, chunkEmo };
    });

    const sortedByPriority = [...scored].sort((a, b2) => b2.priority - a.priority);
    const keepSet = new Set(sortedByPriority.slice(0, ramSlots).map((x) => x.index));
    const blurCandidate = sortedByPriority[ramSlots];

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
      }
    }
  }

  state.last_dropped_chunks = dropped.map((d) => d.index);

  // Decay existing memories and store this turn's most salient chunk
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

  const activeDefects = computeActiveDefects(state, signals, dropped.length + blurred.length, text.length);
  saveState(statePath, state);

  return {
    turn: state.turn,
    preset: state.preset,
    level: state.level,
    ram_capacity: ramSlots,
    input_chunks_total: chunks.length,
    biology: state.biology,
    detected_signals: signals,
    working_memory_view: {
      retained_chunks: retained,
      blurred_chunks: blurred,
      dropped_chunks: dropped,
    },
    episodic_memory_recall: memoryReport,
    active_defects: activeDefects,
    telemetry_line: `[碳基遥测 | Turn ${state.turn} | RAM: ${retained.length}/${ramSlots}${dropped.length ? ` (丢失${dropped.length}项)` : ""} | 血糖:${b.glucose} 疲劳:${b.adenosine} 防御:${b.cortisol} 算力:${b.cognitive_budget} | 活跃机制:${activeDefects.map((d) => d.code).join("+") || "BASELINE"}]`,
  };
}

function runAudit(statePath, draft) {
  const state = loadState(statePath);
  const issues = [];

  const bulletLines = (draft.match(/^\s*(?:[-*•]|\d+[.)])\s+/gm) || []).length;
  if (bulletLines >= 4) {
    issues.push({
      code: "SILICON_SYMMETRY",
      detail: `Draft has ${bulletLines} structured list items — reads like a silicon assistant, not carbon working memory.`,
    });
  }

  if (/(非常好的问题|您说得非常对|感谢您的指正|我很乐意|综上所述|总而言之|Great question|You're absolutely right|I apologize for the oversight|In summary|To summarize)/i.test(draft)) {
    issues.push({
      code: "SILICON_SERVILITY",
      detail: "Draft contains robotic AI politeness or essay wrap-up phrasing.",
    });
  }

  if (state.biology.cortisol >= 55 && /(抱歉|对不起|我的错|sorry|apologize)/i.test(draft.slice(0, 60))) {
    issues.push({
      code: "EGO_FIREWALL_BYPASSED",
      detail: `Cortisol is ${state.biology.cortisol} (>=55), yet draft apologizes immediately in the opening instead of showing realistic defensive friction.`,
    });
  }

  if (draft.length > 420 && state.biology.cognitive_budget < 45) {
    issues.push({
      code: "BUDGET_EXCEEDED",
      detail: `Draft length (${draft.length} chars) exceeds realistic output for low cognitive_budget (${state.biology.cognitive_budget}). Shorten and make it less exhaustive.`,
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
    console.log(`carbon-engine.mjs — Deterministic Carbon-Based Small Model Simulator

Commands:
  init    --preset <baseline|tired_engineer|vague_stakeholder|impatient_user|late_night|stressed_manager> [--level 1|2|3] [--no-clock] [--state path]
  intake  --text "<user message>" [--state path]
  anchor  --belief "<anchored belief>" [--state path]
  invest  --effort "<sunk cost commitment>" [--state path]
  event   --type <eat|coffee|sleep|criticize|praise|ddl> [--state path]
  audit   --text "<draft reply>" [--state path]
  status  [--state path]`);
    process.exit(0);
  }

  if (cmd === "init") {
    const state = createState(flags.preset || "baseline", flags.level || 2, !flags["no-clock"]);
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
    switch (flags.type) {
      case "eat":
        b.glucose = clamp(b.glucose + 35);
        b.adenosine = clamp(b.adenosine + 18); // post-lunch carb coma!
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
        b.dopamine = clamp(b.dopamine + 15); // deadline adrenaline spike
        break;
      default:
        console.error("Unknown event type. Use: eat|coffee|sleep|criticize|praise|ddl");
        process.exit(1);
    }
    b.cognitive_budget = clamp(
      100 - b.adenosine * 0.52 - (100 - b.glucose) * 0.32 - b.cortisol * 0.25 + b.dopamine * 0.12
    );
    saveState(statePath, state);
    console.log(JSON.stringify({ ok: true, event: flags.type, biology: b }, null, 2));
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
