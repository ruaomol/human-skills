#!/usr/bin/env node
/**
 * auto-speak.mjs: Autonomous Isolated Human Speech Runner (v1.0.0)
 * Zero external dependencies. Runs on Node.js 18+. Completely independent of human-skills.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_STATE_PATH,
  SPEECH_MODES,
  auditSpeechDraft,
  buildSpeechPacket,
  computeCharBudget,
  createState,
  extractSignals,
  loadState,
  saveState,
  updatePragmatics,
} from "./speech-engine.mjs";

const macCodex = "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex";

function codexCall(prompt, { model } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "human-speaking-isolated-"));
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
    const cli = process.env.HUMAN_SPEAKING_CODEX || (existsSync(macCodex) ? macCodex : "codex");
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
        "set HUMAN_SKILLS_LLM_CMD for headless runs; interactive agents should use speech-engine.mjs prepare + fresh subagent + audit --commit";
      throw new Error("Isolated speech model call failed: " + String(reason).slice(0, 450));
    }
    if (events.some(({ item }) => item && /command_execution|mcp_tool_call|web_search|file_change|collab/iu.test(item.type))) {
      throw new Error("Unexpected tool access in isolated speech model call.");
    }
    const result = events
      .filter((e) => e.type === "item.completed" && e.item?.type === "agent_message")
      .at(-1)?.item.text;
    if (!result) throw new Error("Isolated speech model returned no message.");
    return result;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function buildRouterPrompt(text, signals, state) {
  return [
    "你在控制真实人类的说话反应方式。根据对方的话和当前对话惯性，自主选出这一轮最像真人的表达模式。只输出一个英文模式名，不要解释，不要作答。",
    "候选：" + SPEECH_MODES.join(", "),
    "natural=平实直接的人话；nitpick=抓住对方某个词钻牛角尖追问；lazy_short=省事一两句短回；tangent=顺嘴联想跑偏；defensive=被挑刺或被敷衍时嘴硬找补；vague_hedge=凭模糊印象随口说；echo_banter=顺嘴复读或接茬调侃。",
    "上一轮模式：" + (state.last_mode || "无"),
    "当前火气值(0-100)：" + (state.pragmatics?.defensive_heat ?? 18),
    "当前精力值(0-100)：" + (state.pragmatics?.energy ?? 74),
    "已咬住的字眼：" + (state.latched_term || "无"),
    "本轮检测到可抠字眼：" + (signals.nitpick_target || "无"),
    "本轮疑似批评/冷淡标点：" + (signals.criticism || signals.blunt_punctuation ? "是" : "否"),
    "对方原话：" + text.trim(),
  ].join("\n");
}

export function prepareSpeak({ text, content = "", mode = "natural", style = "everyday", statePath }) {
  const state = statePath && existsSync(statePath) ? loadState(statePath) : createState(style);
  const packet = buildSpeechPacket({ text, content, mode, state });
  return {
    ...packet,
    state_snapshot: {
      turn: state.turn,
      style: state.style,
      pragmatics: state.pragmatics,
      latched_term: state.latched_term,
      last_mode: state.last_mode,
    },
  };
}

export function autoSpeak({
  text,
  content = "",
  statePath = DEFAULT_STATE_PATH,
  style = "everyday",
  pinnedMode = null,
  model,
  maxAttempts = 3,
  ask = codexCall,
}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Expected non-empty user utterance (--text).");
  }
  const state = existsSync(statePath) ? loadState(statePath) : createState(style);
  const signals = extractSignals(text);

  let mode = pinnedMode ? String(pinnedMode).trim().toLowerCase() : null;
  let selectedByModel = false;
  if (!mode) {
    const routerPrompt = buildRouterPrompt(text, signals, state);
    const chosen = String(ask(routerPrompt, { model })).trim().toLowerCase();
    if (!SPEECH_MODES.includes(chosen)) {
      throw new Error(`Speech router did not select an allowed mode ("${chosen.slice(0, 40)}"); no reply was emitted.`);
    }
    mode = chosen;
    selectedByModel = true;
  } else if (!SPEECH_MODES.includes(mode)) {
    throw new Error(`Invalid pinned --mode "${mode}". Allowed: ${SPEECH_MODES.join(", ")}`);
  }

  // Work on a cloned state so failed attempts leave disk state untouched (fail-closed)
  const nextState = JSON.parse(JSON.stringify(state));
  updatePragmatics(nextState, signals, mode);
  const packet = buildSpeechPacket({ text, content, mode, state: nextState });

  let lastReport = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const retrySuffix = lastReport?.repair_hint
      ? `\n\n上一版草稿未通过去 AI 味机械审计，请彻底重写：\n${lastReport.repair_hint}\n只输出最终这一句人话正文，不要任何解释。`
      : "";
    const candidate = String(ask(packet.prompt + retrySuffix, { model })).trim();
    lastReport = auditSpeechDraft(candidate, {
      mode,
      charBudget: packet.char_budget,
      activeTarget: packet.active_target,
      activeEcho: packet.active_echo,
      signals,
    });
    if (lastReport.passed) {
      saveState(statePath, nextState);
      return {
        mode,
        turn: nextState.turn,
        terminal: true,
        next: "emit_verbatim",
        reply: candidate,
        selected_by_model: selectedByModel,
        attempts: attempt,
        char_budget: packet.char_budget,
        active_target: packet.active_target,
        pragmatics: nextState.pragmatics,
      };
    }
  }

  const issueCodes = (lastReport?.issues || []).map((i) => i.code).join(", ");
  throw new Error(`Isolated speech model failed human-speech audit after ${maxAttempts} attempt(s): ${issueCodes}`);
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--plain") {
      flags["--plain"] = true;
    } else if (["--text", "--content", "--state", "--mode", "--style", "--model", "--draft"].includes(args[i]) && i + 1 < args.length) {
      const key = args[i];
      flags[key] = args[++i];
    } else {
      throw new Error("Unknown flag or missing value: " + args[i]);
    }
  }

  if (!command || command === "help") {
    console.log(`auto-speak.mjs v1.0.0: Autonomous Isolated Human Speech Runner

Commands:
  speak   --text "<user utterance>" [--content "<core meaning>"] [--mode <mode>] [--style <style>] [--state path] [--model name] [--plain]
  prepare --text "<user utterance>" [--content "<core meaning>"] [--mode <mode>] [--style <style>] [--state path]
  audit   --text "<user utterance>" --draft "<model draft>" [--mode <mode>] [--state path]`);
    process.exit(0);
  }

  const statePath = flags["--state"] ? resolve(flags["--state"]) : DEFAULT_STATE_PATH;

  if (command === "prepare") {
    const packet = prepareSpeak({
      text: flags["--text"],
      content: flags["--content"] || "",
      mode: flags["--mode"] || "natural",
      style: flags["--style"] || "everyday",
      statePath,
    });
    console.log(JSON.stringify(packet, null, 2));
    return;
  }

  if (command === "audit") {
    const state = existsSync(statePath) ? loadState(statePath) : createState(flags["--style"] || "everyday");
    const signals = extractSignals(flags["--text"] || "");
    const mode = flags["--mode"] || state.last_mode || "natural";
    const charBudget = computeCharBudget(mode, state);
    const activeTarget = mode === "nitpick" ? (state.latched_term || signals.nitpick_target || signals.echo_phrase) : null;
    const activeEcho = mode === "echo_banter" ? (signals.echo_phrase || state.echo_phrase) : null;
    const report = auditSpeechDraft(flags["--draft"], {
      mode,
      charBudget,
      activeTarget,
      activeEcho,
      signals,
    });
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  if (command !== "speak") {
    throw new Error("Choose speak, prepare, or audit.");
  }

  const result = autoSpeak({
    text: flags["--text"],
    content: flags["--content"] || "",
    statePath,
    style: flags["--style"] || "everyday",
    pinnedMode: flags["--mode"] || null,
    model: flags["--model"],
  });
  console.log(flags["--plain"] ? result.reply : JSON.stringify(result, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
