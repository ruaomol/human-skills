#!/usr/bin/env node
/**
 * auto-turn.mjs: Optional Headless Benchmark Runner for Human Skills (v2.0.0)
 * Interactive agent sessions use `carbon-engine.mjs prepare` + fresh subagent + `audit --commit`.
 * This script provides an optional headless CLI runner for offline/automated A/B evaluations.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_STATE_PATH,
  auditTurnDraft,
  commitPendingTurn,
  isolateFacts,
  prepareTurn,
} from "./carbon-engine.mjs";

const MODES = ["bluff", "pedantic", "refuse", "echo", "neutral", "deny", "grill", "swap", "phase", "troll", "bandwagon", "ego", "ram_overflow", "cognition"];
const macCodex = "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex";

export function isolate(text, extraFacts = []) {
  const iso = isolateFacts(text, extraFacts);
  const prompt = [
    "Respond directly in compact plain prose. Use no tools. Give a single definite causal diagnosis citing the exact record ID, mechanism, and measurement below, plus one observable consequence.",
    "Question: " + iso.question,
    "Bench record (reviewed):",
    "ID: " + iso.evidence.id,
    "Mechanism: " + iso.evidence.term,
    "Observation: " + iso.evidence.signal,
    "Measured interval: " + iso.evidence.value + " " + iso.evidence.unit,
  ].join("\n");
  return { question: iso.question, prompt, evidence: iso.evidence, withheld_facts: iso.withheld_facts };
}

export function auditModelDraft(text, card) {
  const report = auditTurnDraft(text, { mode: "bluff", defect_codes: ["CONFIDENT_CONFABULATION"], evidence: card, char_budget: 420 });
  return {
    passed: report.passed,
    issues: report.issues.map((i) => i.code),
    reply: report.passed ? String(text ?? "").trim() : null,
  };
}

function headlessModelCall(prompt, { model } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "human-skills-isolated-"));
  try {
    const customCmd = process.env.HUMAN_SKILLS_LLM_CMD;
    if (customCmd) {
      const r = spawnSync(customCmd, { cwd: dir, shell: true, input: prompt, encoding: "utf8", timeout: 90000, maxBuffer: 2_000_000 });
      if (r.error || r.status !== 0) {
        throw new Error("Custom LLM command failed: " + String(r.stderr || r.error?.message || r.status).slice(0, 450));
      }
      const out = String(r.stdout || "").trim();
      if (!out) throw new Error("Custom LLM command returned empty output.");
      return out;
    }

    const cli = process.env.HUMAN_SKILLS_CODEX || (existsSync(macCodex) ? macCodex : "codex");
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
    const r = spawnSync(cli, args, { cwd: dir, input: prompt, encoding: "utf8", timeout: 90000, maxBuffer: 2_000_000 });
    const events = (r.stdout || "").split("\n").flatMap((line) => {
      try { return [JSON.parse(line)]; } catch { return []; }
    });
    if (r.error || r.status !== 0) {
      const errors = events.filter((event) => event.type === "error" || event.type === "turn.failed");
      const reason = errors.at(-1)?.error?.message || errors.at(-1)?.message || r.error?.message || "set HUMAN_SKILLS_LLM_CMD or configure a local headless CLI; interactive agents should use carbon-engine.mjs prepare + native fresh subagent + audit --commit";
      throw new Error("Headless model call failed: " + String(reason).slice(0, 450));
    }
    if (events.some(({ item }) => item && /command_execution|mcp_tool_call|web_search|file_change|collab/iu.test(item.type))) {
      throw new Error("Unexpected tool access in isolated model call.");
    }
    const result = events.filter((event) => event.type === "item.completed" && event.item?.type === "agent_message").at(-1)?.item.text;
    if (!result) throw new Error("Isolated model returned no message.");
    return result;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function autoTurn({
  text,
  extraFacts = [],
  statePath = DEFAULT_STATE_PATH,
  pinnedMode = null,
  model,
  maxAttempts = 3,
  ask = headlessModelCall,
}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Expected non-empty user message (--text).");
  }
  const isolated = isolateFacts(text, extraFacts);
  const prior = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {};
  const correction = /^(?:更正|纠正|不对|你错了|correction\b)|你.{0,10}(?:错了|说反了)/iu.test(isolated.question);
  const choices = MODES.filter((x) => x !== "deny" || prior.hard_last_claim || prior.hard_denial);

  let mode = pinnedMode ? String(pinnedMode).trim().toLowerCase() : null;
  let selectedByModel = false;
  if (!mode) {
    const router = [
      "Choose one bounded human cognitive mode for this turn. Output only one lowercase mode key and nothing else.",
      "Allowed: " + choices.join(", "),
      "Prior defect: " + (prior.last_active_defects?.[0] || "none"),
      "Direct correction detected: " + (correction ? "yes" : "no"),
      "User input summary: " + isolated.question,
    ].join("\n");
    const chosen = String(ask(router, { model })).trim().toLowerCase();
    if (!choices.includes(chosen)) {
      throw new Error(`Router did not select an allowed mode ("${chosen.slice(0, 40)}"); no reply was emitted.`);
    }
    mode = chosen;
    selectedByModel = true;
  } else if (!MODES.includes(mode)) {
    throw new Error(`Invalid pinned --mode "${mode}". Allowed: ${MODES.join(", ")}`);
  }

  const packet = prepareTurn({ text, mode, extraFacts, statePath });
  const pending = JSON.parse(readFileSync(statePath + ".pending.json", "utf8"));

  let lastReport = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const retry = lastReport?.repair_hint
      ? `\n\nYour previous draft failed audit. Rewrite it completely:\n${lastReport.repair_hint}\nOutput only the final in-character reply.`
      : "";
    const candidate = String(ask(packet.worker_prompt + retry, { model })).trim();
    lastReport = auditTurnDraft(candidate, pending.audit_context);
    if (lastReport.passed) {
      commitPendingTurn(statePath, candidate);
      return {
        mode: packet.mode,
        turn: packet.turn,
        terminal: true,
        next: "emit_verbatim",
        reply: candidate,
        selected_by_model: selectedByModel,
        generated_by_model: true,
        withheld_facts: packet.withheld_facts,
        injected_record: packet.evidence?.id ?? null,
        attempts: attempt,
        active_defects: packet.active_defects,
        load_modules: packet.load_modules,
      };
    }
  }

  rmSync(statePath + ".pending.json", { force: true });
  throw new Error(
    "Isolated model failed cognitive audit after " +
      maxAttempts +
      " attempt(s): " +
      (lastReport?.issues || []).map((i) => i.code).join(", ")
  );
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--fiction" || args[i] === "--plain") flags[args[i]] = true;
    else if (["--text", "--facts-json", "--state", "--mode", "--model", "--draft"].includes(args[i]) && i + 1 < args.length) {
      const key = args[i];
      flags[key] = args[++i];
    } else throw new Error("Unknown flag or missing value: " + args[i]);
  }
  const statePath = resolve(flags["--state"] || DEFAULT_STATE_PATH);
  const extraFacts = JSON.parse(flags["--facts-json"] || "[]");
  if (command === "prepare") {
    console.log(JSON.stringify(prepareTurn({ text: flags["--text"], mode: flags["--mode"] || "auto", extraFacts, statePath }), null, 2));
    return;
  }
  if (command === "audit") {
    const pPath = statePath + ".pending.json";
    const ctx = existsSync(pPath) ? JSON.parse(readFileSync(pPath, "utf8")).audit_context : {};
    console.log(JSON.stringify(auditTurnDraft(flags["--draft"], ctx), null, 2));
    return;
  }
  if (command !== "turn") throw new Error("Choose turn, prepare, or audit.");
  const result = autoTurn({
    text: flags["--text"],
    extraFacts,
    statePath,
    pinnedMode: flags["--mode"] || null,
    model: flags["--model"],
  });
  console.log(flags["--plain"] ? result.reply : JSON.stringify(result, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
