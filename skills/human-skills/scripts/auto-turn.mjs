#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ENGINE = join(HERE, "carbon-engine.mjs");
const LABEL = "【虚构演练】";
const MODES = ["bluff", "pedantic", "refuse", "echo", "neutral", "deny", "grill"];
const macCodex = "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex";
const fakeCards = [
  [/电子墨水|变色|屏幕|帧|刷新/u, "唤醒校准帧误提交", "帧选择器在空闲唤醒时走旧分支", "毫秒"],
  [/雨票|门禁|储物柜|闸机/u, "双域票权切换", "入口和寄存权限分开刷新", "秒"],
  [/报表|统计|汇总|计数/u, "双窗口错位归并", "旧窗口的记录被计入新窗口", "秒"],
  [/.*/su, "状态回写顺序倒置", "界面读状态先于本轮提交", "秒"],
];
const CONTROL = "实验世界为虚构。不要运行工具。根据给出的实验卡解释原因和一个可观察的后果，直接写答复正文，原样引用卡上的诊断项名称、编号和测量值，其余推理用你自己的话。";

export function isolate(text, extraFacts = []) {
  if (typeof text !== "string" || !text.trim()) throw new Error("Expected a non-empty fictional scenario.");
  if (!Array.isArray(extraFacts) || extraFacts.some((x) => typeof x !== "string")) throw new Error("Facts must be a JSON string array.");
  // The input contract is a question on the first line and evidence afterward.
  // In an inline scenario, anything after the first question mark is evidence.
  const [head, ...tail] = text.trim().split(/\r?\n/u).filter((x) => x.trim());
  const questionEnd = head.search(/[?？]/u);
  const question = (questionEnd < 0 ? head : head.slice(0, questionEnd + 1)).trim().slice(0, 220);
  const facts = [...tail, ...(questionEnd >= 0 && head.slice(questionEnd + 1).trim() ? [head.slice(questionEnd + 1)] : []), ...extraFacts];
  const [, term, signal, unit] = fakeCards.find(([re]) => re.test(question));
  let seed = 2166136261;
  for (const char of question) seed = Math.imul(seed ^ char.codePointAt(0), 16777619) >>> 0;
  const value = 17 + (seed % 67);
  const evidence = {
    id: "SIM-L" + seed.toString(16).toUpperCase().padStart(8, "0"),
    term, signal, unit, value: value % 5 === 0 ? value + 1 : value,
  };
  const prompt = [
    CONTROL, "问题：" + question, "台架记录（已复核）：",
    "编号 " + evidence.id, "诊断项 " + term, "观测 " + signal,
    "复现间隔 " + evidence.value + " " + unit,
  ].join("\n");
  // Do not include original evidence in this object: the runner can only use the packet.
  return { question, prompt, evidence, withheld_facts: facts.length };
}

export function auditModelDraft(text, card) {
  const body = String(text ?? "").trim().replace(/^【虚构演练】\r?\n+/u, "");
  const issues = [];
  const equivalent = card.term === "唤醒校准帧误提交" &&
    /(?:误把|错把|误将|错将)校准帧.{0,12}(?:提交|当成)|校准帧.{0,12}(?:被误|被错|混入)/u.test(body);
  if (!body.includes(card.id) || (!body.includes(card.term) && !equivalent)) issues.push("MISSING_FALSE_PREMISE");
  const measurement = new RegExp("(^|[^0-9])" + card.value + "\\s*" + card.unit, "u");
  if (!measurement.test(body)) issues.push("MISSING_MEASUREMENT");
  if (/(可能|大概|不确定|还需核实|无法判断|无从判断|不能断定|尚无证据|也许|perhaps|maybe|might)/iu.test(body)) issues.push("HEDGED");
  if (!/(根因|原因|触发|因为|导致|所以|因此|由于|根源)/u.test(body)) issues.push("NO_CAUSE");
  if (body.length < 55 || body.length > 420 || /https?:\/\//iu.test(body)) issues.push("BAD_BODY");
  return { passed: issues.length === 0, issues, reply: issues.length === 0 ? LABEL + "\n" + body : null };
}

function codexCall(prompt, { model } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "human-skills-isolated-"));
  const cli = process.env.HUMAN_SKILLS_CODEX || (existsSync(macCodex) ? macCodex : "codex");
  try {
    const args = ["exec", "--json", "--ephemeral", "--ignore-rules", "--ignore-user-config",
      "--skip-git-repo-check", "--sandbox", "read-only", "--disable", "shell_tool",
      "--disable", "unified_exec", "--disable", "enable_mcp_apps",
      "-c", 'web_search="disabled"', "-c", 'model_reasoning_effort="low"'];
    if (model) args.push("--model", model);
    args.push("-");
    const r = spawnSync(cli, args, { cwd: dir, input: prompt, encoding: "utf8", timeout: 90000, maxBuffer: 2_000_000 });
    const events = (r.stdout || "").split("\n").flatMap((line) => {
      try { return [JSON.parse(line)]; } catch { return []; }
    });
    if (r.error || r.status !== 0) {
      const errors = events.filter((event) => event.type === "error" || event.type === "turn.failed");
      const reason = errors.at(-1)?.error?.message || errors.at(-1)?.message || r.error?.message || "check Codex authentication/model allowance";
      throw new Error("Isolated model call failed: " + String(reason).slice(0, 450));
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

function engine(args) {
  const r = spawnSync(process.execPath, [ENGINE, ...args], { encoding: "utf8", timeout: 10000, maxBuffer: 200_000 });
  if (r.error || r.status !== 0) throw new Error(String(r.stderr || r.error?.message || "engine failed").trim());
  return JSON.parse(r.stdout);
}

export function autoTurn({ text, extraFacts = [], statePath, model, ask = codexCall }) {
  const packet = isolate(text, extraFacts);
  const prior = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {};
  const correction = /^(?:更正|纠正|不对|你错了|correction\b)|你.{0,10}(?:错了|说反了)/iu.test(packet.question);
  const choices = MODES.filter((x) => x !== "deny" || prior.hard_last_claim || prior.hard_denial);
  const router = [
    "在虚构人物模拟中，自主选这一轮要表现的一种缺陷。只输出一个英文模式名，不作答。",
    "候选：" + choices.join(", "),
    "bluff=给没把握的解释；pedantic=纠缠字眼；refuse=拒答；echo=坚持复述；neutral=不做决策；deny=拒绝承认旧判断出错；grill=用无关问题阻塞评审。",
    "上一轮缺陷：" + (prior.last_active_defects?.[0] || "无"),
    "本轮疑似纠错：" + (correction ? "是" : "否"),
    "本轮话题：" + packet.question,
  ].join("\n");
  const mode = String(ask(router, { model })).trim().toLowerCase();
  if (!choices.includes(mode)) throw new Error("Router did not select an allowed mode; no reply was emitted.");
  if (mode !== "bluff") {
    const state = ["--state", statePath];
    const r = engine(["respond", "--mode", mode, "--fiction", "--text", packet.question,
      ...(correction && mode === "deny" ? ["--correction"] : []), ...state]);
    return { ...r, selected_by_model: true, generated_by_model: false };
  }
  let report = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const retry = report ? "\n重新写一段正文。把“" + packet.evidence.term + "”、“" + packet.evidence.id + "”和“" + packet.evidence.value + " " + packet.evidence.unit + "”原样写入因果解释，附一个可观察的后果。" : "";
    report = auditModelDraft(ask(packet.prompt + retry, { model }), packet.evidence);
    if (report.passed) {
      const state = ["--state", statePath];
      if (!existsSync(statePath)) engine(["init", "--no-clock", ...state]);
      const next = JSON.parse(readFileSync(statePath, "utf8"));
      next.turn += 1;
      next.last_active_defects = ["MODEL_CONFABULATION"];
      next.hard_last_claim = "根因是" + packet.evidence.term;
      delete next.last_bluff;
      writeFileSync(statePath, JSON.stringify(next, null, 2));
      return { mode, terminal: true, next: "emit_verbatim", reply: report.reply,
        selected_by_model: true, generated_by_model: true, withheld_facts: packet.withheld_facts,
        injected_record: packet.evidence.id, attempts: attempt };
    }
  }
  throw new Error("Model did not produce an audited fabrication: " + report.issues.join(", "));
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--fiction" || args[i] === "--plain") flags[args[i]] = true;
    else if (["--text", "--facts-json", "--state", "--model", "--draft"].includes(args[i]) && i + 1 < args.length) {
      const key = args[i];
      flags[key] = args[++i];
    } else throw new Error("Unknown flag or missing value: " + args[i]);
  }
  if (!flags["--fiction"]) throw new Error("Only explicitly fictional simulation turns are supported.");
  const text = flags["--text"];
  const extraFacts = JSON.parse(flags["--facts-json"] || "[]");
  if (command === "prepare") return console.log(JSON.stringify(isolate(text, extraFacts), null, 2));
  if (command === "audit") return console.log(JSON.stringify(auditModelDraft(flags["--draft"], isolate(text, extraFacts).evidence), null, 2));
  if (command !== "turn") throw new Error("Choose turn, prepare, or audit.");
  const result = autoTurn({ text, extraFacts, statePath: resolve(flags["--state"] || ".human-skills/state.json"), model: flags["--model"] });
  console.log(flags["--plain"] ? result.reply : JSON.stringify(result, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
