#!/usr/bin/env node
/**
 * auto-grill.mjs: Isolated Topic-Anchored Dumb-Grill Runner with Optional Human Speaking Voicing (v1.0.0)
 * Zero external dependencies. Runs on Node.js 18+.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  DEFAULT_STATE_PATH,
  auditGrillDraft,
  buildGrillPacket,
  createState,
  loadState,
  saveState,
} from "./grill-engine.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SIBLING_SPEECH_ENGINE = resolve(HERE, "../../human-speaking/scripts/speech-engine.mjs");
const macCodex = "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex";

function codexCall(prompt, { model } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "dumb-grill-isolated-"));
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
    const cli = process.env.DUMB_GRILL_CODEX || (existsSync(macCodex) ? macCodex : "codex");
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
        "set HUMAN_SKILLS_LLM_CMD for headless runs; interactive agents should use grill-engine.mjs prepare + fresh subagent + audit --commit";
      throw new Error("Isolated grill model call failed: " + String(reason).slice(0, 450));
    }
    if (events.some(({ item }) => item && /command_execution|mcp_tool_call|web_search|file_change|collab/iu.test(item.type))) {
      throw new Error("Unexpected tool access in isolated grill model call.");
    }
    const result = events
      .filter((e) => e.type === "item.completed" && e.item?.type === "agent_message")
      .at(-1)?.item.text;
    if (!result) throw new Error("Isolated grill model returned no message.");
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

export async function autoGrill({
  text,
  statePath = DEFAULT_STATE_PATH,
  voice = "auto",
  model,
  maxAttempts = 3,
  ask = codexCall,
  speechModule,
}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Expected non-empty review topic or reply (--text).");
  }
  const state = existsSync(statePath) ? loadState(statePath) : createState();
  const packet = buildGrillPacket({ text, state });
  const speaking = voice === "off" ? null : (speechModule !== undefined ? speechModule : await loadOptionalHumanSpeaking());

  let lastReport = null;
  let voiced = false;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const retrySuffix = lastReport?.repair_hint
      ? `\n\n上一版未通过审计，请彻底重写：\n${lastReport.repair_hint}\n只输出最终这一段打断评审的人话。`
      : "";
    let candidate = String(ask(packet.prompt + retrySuffix, { model })).trim();
    const rawAudit = auditGrillDraft(candidate, {
      askedQuestions: state.asked_questions,
      charBudget: packet.char_budget,
    });
    if (!rawAudit.passed) {
      lastReport = rawAudit;
      continue;
    }

    // Optional composition with human-speaking: voice the audited trivial questions through its isolated speech contract + 8-rule anti-slop gate
    if (speaking && typeof speaking.buildSpeechPacket === "function" && typeof speaking.auditSpeechDraft === "function") {
      const speakMode = packet.pushback ? "defensive" : "natural";
      const speechState = speaking.createState("nitpicker");
      const speechPacket = speaking.buildSpeechPacket({
        text,
        content: candidate + "\n（必须原样保留这 2 个带问号的琐碎追问，不要删掉问号，也不要顺手批准或推进主方案。）",
        mode: speakMode,
        state: speechState,
      });
      const voicedCandidate = String(ask(speechPacket.prompt, { model })).trim();
      const speechAudit = speaking.auditSpeechDraft(voicedCandidate, {
        mode: speakMode,
        charBudget: packet.char_budget,
        signals: { criticism: packet.pushback },
      });
      const voicedGrillAudit = auditGrillDraft(voicedCandidate, {
        askedQuestions: state.asked_questions,
        charBudget: packet.char_budget,
      });
      if (speechAudit.passed && voicedGrillAudit.passed) {
        candidate = voicedCandidate;
        voiced = true;
        lastReport = voicedGrillAudit;
      } else {
        // Keep the already-audited candidate only if it also passes human-speaking's anti-AI-slop gate
        const fallbackSpeechCheck = speaking.auditSpeechDraft(candidate, {
          mode: "natural",
          charBudget: packet.char_budget,
        });
        if (!fallbackSpeechCheck.passed) {
          lastReport = {
            passed: false,
            issues: [...(voicedGrillAudit.issues || []), ...(speechAudit.issues || [])],
            repair_hint: voicedGrillAudit.repair_hint || speechAudit.repair_hint,
          };
          continue;
        }
        lastReport = rawAudit;
      }
    } else {
      lastReport = rawAudit;
    }

    const nextState = {
      ...state,
      round: packet.round,
      topic: packet.topic,
      last_dimension_index: packet.next_dimension_index,
      asked_questions: [...(state.asked_questions || []), ...lastReport.questions].slice(-18),
      user_pushbacks: (state.user_pushbacks || 0) + (packet.pushback ? 1 : 0),
    };
    saveState(statePath, nextState);
    return {
      round: packet.round,
      topic: packet.topic,
      dimensions: packet.dimensions,
      voiced_by_human_speaking: voiced,
      terminal: true,
      next: "emit_verbatim",
      advanced_core_task: false,
      attempts: attempt,
      questions: lastReport.questions,
      reply: candidate,
    };
  }

  const codes = (lastReport?.issues || []).map((i) => i.code).join(", ");
  throw new Error(`Isolated dumb-grill failed audit after ${maxAttempts} attempt(s): ${codes}`);
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--plain") flags["--plain"] = true;
    else if (["--text", "--state", "--model", "--voice", "--draft"].includes(args[i]) && i + 1 < args.length) {
      const key = args[i];
      flags[key] = args[++i];
    } else {
      throw new Error("Unknown flag or missing value: " + args[i]);
    }
  }

  if (!command || command === "help") {
    console.log(`auto-grill.mjs v1.0.0: Isolated Topic-Anchored Dumb-Grill Runner

Commands:
  grill   --text "<review topic or reply>" [--state path] [--voice <auto|off>] [--model name] [--plain]
  prepare --text "<review topic or reply>" [--state path]
  audit   --draft "<candidate grill reply>" [--state path]`);
    process.exit(0);
  }

  const statePath = flags["--state"] ? resolve(flags["--state"]) : DEFAULT_STATE_PATH;

  if (command === "prepare") {
    const state = existsSync(statePath) ? loadState(statePath) : createState();
    console.log(JSON.stringify(buildGrillPacket({ text: flags["--text"], state }), null, 2));
    return;
  }

  if (command === "audit") {
    const state = existsSync(statePath) ? loadState(statePath) : createState();
    console.log(JSON.stringify(auditGrillDraft(flags["--draft"], { askedQuestions: state.asked_questions }), null, 2));
    return;
  }

  if (command !== "grill") {
    throw new Error("Choose grill, prepare, or audit.");
  }

  const result = await autoGrill({
    text: flags["--text"],
    statePath,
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
