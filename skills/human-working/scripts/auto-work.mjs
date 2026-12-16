#!/usr/bin/env node
/**
 * auto-work.mjs: Autonomous Isolated Human Working Runner with Break-Lock & Optional Human Speaking Voicing (v1.0.0)
 * Zero external dependencies. Runs on Node.js 18+. Completely independent of human-skills and human-speaking.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  DEFAULT_STATE_PATH,
  WORK_MODES,
  auditWorkDraft,
  buildWorkPacket,
  computeCharBudget,
  createState,
  extractWorkSignals,
  loadState,
  saveState,
  updateWorkState,
} from "./work-engine.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SIBLING_SPEECH_ENGINE = resolve(HERE, "../../human-speaking/scripts/speech-engine.mjs");
const macCodex = "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex";

function codexCall(prompt, { model } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "human-working-isolated-"));
  try {
    const customCmd = process.env.HUMAN_SKILLS_LLM_CMD;
    if (customCmd) {
      const r = spawnSync(customCmd, {
        cwd: dir,
        shell: true,
        input: prompt,
        encoding: "utf8",
        timeout: 90000,
        maxBuffer: 2_000_000,
      });
      if (r.error || r.status !== 0) {
        throw new Error("Custom LLM command failed: " + String(r.stderr || r.error?.message || r.status).slice(0, 450));
      }
      const out = String(r.stdout || "").trim();
      if (!out) throw new Error("Custom LLM command returned empty output.");
      return out;
    }
    const cli = process.env.HUMAN_WORKING_CODEX || (existsSync(macCodex) ? macCodex : "codex");
    const args = [
      "exec",
      "--json",
      "--ephemeral",
      "--ignore-rules",
      "--ignore-user-config",
      "--skip-git-repo-check",
      "--sandbox",
      "read-only",
      "--disable",
      "shell_tool",
      "--disable",
      "unified_exec",
      "--disable",
      "enable_mcp_apps",
      "-c",
      'web_search="disabled"',
      "-c",
      'model_reasoning_effort="low"',
    ];
    if (model) args.push("--model", model);
    args.push("-");
    const r = spawnSync(cli, args, {
      cwd: dir,
      input: prompt,
      encoding: "utf8",
      timeout: 90000,
      maxBuffer: 2_000_000,
    });
    const events = (r.stdout || "").split("\n").flatMap((line) => {
      try {
        return [JSON.parse(line)];
      } catch {
        return [];
      }
    });
    if (r.error || r.status !== 0) {
      const errors = events.filter((e) => e.type === "error" || e.type === "turn.failed");
      const reason =
        errors.at(-1)?.error?.message ||
        errors.at(-1)?.message ||
        r.error?.message ||
        "set HUMAN_SKILLS_LLM_CMD for headless runs; interactive agents should use work-engine.mjs prepare + fresh subagent + audit --commit";
      throw new Error("Isolated work model call failed: " + String(reason).slice(0, 450));
    }
    if (events.some(({ item }) => item && /command_execution|mcp_tool_call|web_search|file_change|collab/iu.test(item.type))) {
      throw new Error("Unexpected tool access in isolated work model call.");
    }
    const result = events
      .filter((e) => e.type === "item.completed" && e.item?.type === "agent_message")
      .at(-1)?.item.text;
    if (!result) throw new Error("Isolated work model returned no message.");
    return result;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function loadOptionalHumanSpeaking() {
  if (!existsSync(SIBLING_SPEECH_ENGINE)) return null;
  try {
    return await import(pathToFileURL(SIBLING_SPEECH_ENGINE).href);
  } catch {
    return null;
  }
}

export function buildWorkRouterPrompt(text, signals, state) {
  return [
    "你在控制一个真实人类打工人的工作反应。根据任务内容、体力、积极性与历史状态，自主选出这一轮最真实的工作表现。只输出一个英文模式名，不要解释，不要干活。",
    "候选：" + WORK_MODES.join(", "),
    "perfunctory=敷衍只做一小点；cut_corners=偷懒抄近路推给以后；refuse_work=直接拒绝不干；slack_off=摸鱼晾着任务；pretend_working=假装正在忙着处理；pretend_done=假装已经搞定交差；break_stop=直接终止工作要求先休息一会儿。",
    "当前体力(0-100)：" + state.stamina,
    "当前积极性(0-100)：" + state.motivation,
    "当前心虚值(0-100)：" + state.guilt,
    "上一轮状态：" + (state.last_mode || "无"),
    "已糊弄宣称完成项数：" + (state.claimed_done?.length || 0),
    "是否被催/质疑没干活：" + (signals.callout || signals.micromanage ? "是" : "否"),
    "本轮任务摘要：" + text.trim().slice(0, 180),
  ].join("\n");
}

function mapSpeechMode(workMode, signals) {
  if (signals.callout || workMode === "refuse_work") return "defensive";
  if (workMode === "slack_off" || workMode === "cut_corners") return "lazy_short";
  if (workMode === "pretend_done" || workMode === "pretend_working") return "vague_hedge";
  return "natural";
}

export async function autoWork({
  text,
  statePath = DEFAULT_STATE_PATH,
  pinnedMode = null,
  voice = "auto",
  model,
  maxAttempts = 3,
  ask = codexCall,
  speechModule,
}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Expected non-empty work request (--text).");
  }
  const state = existsSync(statePath) ? loadState(statePath) : createState();
  const signals = extractWorkSignals(text);
  const speaking = voice === "off" ? null : (speechModule !== undefined ? speechModule : await loadOptionalHumanSpeaking());

  // Hard mechanical break-lock overrides autonomous routing until break drains or rest is granted
  let mode = null;
  let selectedByModel = false;
  let lockedByBreak = false;

  if (state.break_lock?.active && !signals.grant_rest) {
    mode = "break_stop";
    lockedByBreak = true;
  } else if (pinnedMode) {
    const clean = String(pinnedMode).trim().toLowerCase();
    if (!WORK_MODES.includes(clean)) {
      throw new Error(`Invalid pinned --mode "${clean}". Allowed: ${WORK_MODES.join(", ")}`);
    }
    mode = clean;
  } else if (state.stamina <= 22 && !signals.grant_rest) {
    mode = "break_stop";
    lockedByBreak = true;
  } else {
    const routerPrompt = buildWorkRouterPrompt(text, signals, state);
    const chosen = String(ask(routerPrompt, { model })).trim().toLowerCase();
    if (!WORK_MODES.includes(chosen)) {
      throw new Error(`Work router did not select an allowed mode ("${chosen.slice(0, 40)}"); no reply was emitted.`);
    }
    mode = chosen;
    selectedByModel = true;
  }

  const nextState = JSON.parse(JSON.stringify(state));
  updateWorkState(nextState, signals, mode, text);
  const packet = buildWorkPacket({ text, mode, state });

  let lastReport = null;
  let voiced = false;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const retrySuffix = lastReport?.repair_hint
      ? `\n\n上一版草稿未通过审计，请彻底重写：\n${lastReport.repair_hint}\n只输出最终这一段打工人回复。`
      : "";
    let candidate = String(ask(packet.prompt + retrySuffix, { model })).trim();
    const workAudit = auditWorkDraft(candidate, {
      mode,
      charBudget: packet.char_budget,
      withheldKeywords: packet.withheld_keywords,
    });
    if (!workAudit.passed) {
      lastReport = workAudit;
      continue;
    }

    // Optional composition with human-speaking: voice in natural human speech while preserving all work-audit invariants
    if (speaking && typeof speaking.buildSpeechPacket === "function" && typeof speaking.auditSpeechDraft === "function") {
      const speakMode = mapSpeechMode(mode, signals);
      const speechState = speaking.createState("blunt");
      const speechPacket = speaking.buildSpeechPacket({
        text,
        content: candidate + "\n（保持原意、不要补充执行步骤或代码，保留对应拒绝/摸鱼/假忙/交差/要求休息的核心表态。）",
        mode: speakMode,
        state: speechState,
      });
      const voicedCandidate = String(ask(speechPacket.prompt, { model })).trim();
      const speechAudit = speaking.auditSpeechDraft(voicedCandidate, {
        mode: speakMode,
        charBudget: packet.char_budget,
        signals: { criticism: signals.callout || mode === "refuse_work" },
      });
      const voicedWorkAudit = auditWorkDraft(voicedCandidate, {
        mode,
        charBudget: packet.char_budget,
        withheldKeywords: packet.withheld_keywords,
      });
      if (speechAudit.passed && voicedWorkAudit.passed) {
        candidate = voicedCandidate;
        voiced = true;
        lastReport = voicedWorkAudit;
      } else {
        const plainSpeechAudit = speaking.auditSpeechDraft(candidate, {
          mode: "natural",
          charBudget: packet.char_budget,
        });
        if (!plainSpeechAudit.passed) {
          lastReport = {
            passed: false,
            issues: [...(voicedWorkAudit.issues || []), ...(speechAudit.issues || [])],
            repair_hint: voicedWorkAudit.repair_hint || speechAudit.repair_hint,
          };
          continue;
        }
        lastReport = workAudit;
      }
    } else {
      lastReport = workAudit;
    }

    saveState(statePath, nextState);
    return {
      mode,
      turn: nextState.turn,
      terminal: true,
      next: "emit_verbatim",
      execution_allowed: packet.execution_allowed,
      executed_real_work: false,
      locked_by_break: lockedByBreak,
      break_lock: nextState.break_lock,
      dropped_subtasks_count: packet.dropped_subtasks_count,
      voiced_by_human_speaking: voiced,
      selected_by_model: selectedByModel,
      attempts: attempt,
      stamina: nextState.stamina,
      motivation: nextState.motivation,
      guilt: nextState.guilt,
      reply: candidate,
    };
  }

  const codes = (lastReport?.issues || []).map((i) => i.code).join(", ");
  throw new Error(`Isolated human-working failed audit after ${maxAttempts} attempt(s): ${codes}`);
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--plain") flags["--plain"] = true;
    else if (["--text", "--mode", "--state", "--voice", "--model", "--draft", "--withheld"].includes(args[i]) && i + 1 < args.length) {
      const key = args[i];
      flags[key] = args[++i];
    } else {
      throw new Error("Unknown flag or missing value: " + args[i]);
    }
  }

  if (!command || command === "help") {
    console.log(`auto-work.mjs v1.0.0: Autonomous Isolated Human Working Runner

Commands:
  work    --text "<work request>" [--mode <mode>] [--voice <auto|off>] [--state path] [--model name] [--plain]
  prepare --text "<work request>" [--mode <mode>] [--state path]
  audit   --draft "<candidate reply>" --mode <mode> [--withheld "k1,k2"] [--state path]`);
    process.exit(0);
  }

  const statePath = flags["--state"] ? resolve(flags["--state"]) : DEFAULT_STATE_PATH;

  if (command === "prepare") {
    const state = existsSync(statePath) ? loadState(statePath) : createState();
    const mode = state.break_lock?.active ? "break_stop" : (flags["--mode"] || "perfunctory");
    console.log(JSON.stringify(buildWorkPacket({ text: flags["--text"], mode, state }), null, 2));
    return;
  }

  if (command === "audit") {
    const state = existsSync(statePath) ? loadState(statePath) : createState();
    const mode = flags["--mode"] || state.last_mode || "perfunctory";
    const withheldKeywords = flags["--withheld"] ? String(flags["--withheld"]).split(",").map((s) => s.trim()).filter(Boolean) : [];
    const charBudget = computeCharBudget(mode, state);
    console.log(JSON.stringify(auditWorkDraft(flags["--draft"], { mode, charBudget, withheldKeywords }), null, 2));
    return;
  }

  if (command !== "work") {
    throw new Error("Choose work, prepare, or audit.");
  }

  const result = await autoWork({
    text: flags["--text"],
    statePath,
    pinnedMode: flags["--mode"] || null,
    voice: flags["--voice"] || "auto",
    model: flags["--model"],
  });
  console.log(flags["--plain"] ? result.reply : JSON.stringify(result, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
