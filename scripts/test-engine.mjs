#!/usr/bin/env node
/**
 * test-engine.mjs — Automated smoke test proving deterministic defect reproduction
 * Runs in CI and locally via `npm test`. Zero external dependencies.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const engine = join(root, "skills/human-skills/scripts/carbon-engine.mjs");
const statePath = join(tmpdir(), `human-skills-ci-${Date.now()}.json`);

function run(args) {
  const out = execFileSync(process.execPath, [engine, ...args, "--state", statePath], {
    encoding: "utf8",
  });
  return JSON.parse(out);
}

try {
  // 1. Initialize tired_engineer
  const init = run(["init", "--preset", "tired_engineer", "--level", "2", "--no-clock"]);
  assert.equal(init.ok, true);
  assert.equal(init.state.preset, "tired_engineer");

  // 2. Verify real 4-slot RAM overflow drops middle items on 6 requirements
  const turn1 = run([
    "intake",
    "--text",
    "1.把支付接口改成异步队列。2.加上每分钟300次限流。3.日志格式统一改成JSON。4.保留旧版v1字段兼容老客户端。5.补全核心路径单元测试。6.今晚八点前必须上线。",
  ]);
  assert.equal(turn1.input_chunks_total, 6);
  assert.ok(turn1.working_memory_view.dropped_chunks.length >= 2, "Expected middle chunks to be dropped");
  assert.ok(
    turn1.active_defects.some((d) => d.code === "RAM_OVERFLOW"),
    "Expected RAM_OVERFLOW defect to activate"
  );
  assert.equal(turn1.detected_signals.urgency, true);

  // 3. Anchor belief & sunk-cost investment, then deliver blunt criticism
  run(["anchor", "--belief", "Redis缓存击穿才是主要瓶颈"]);
  run(["invest", "--effort", "已经按缓存方案改了三个文件"]);
  run(["intake", "--text", "顺便问下，中午吃啥？"]);
  const turn3 = run(["intake", "--text", "你前面分析完全错了，根本不是缓存的问题，赶紧推倒重写。"]);

  assert.equal(turn3.detected_signals.criticism, true);
  assert.ok(turn3.biology.cortisol >= 65, "Expected cortisol spike under criticism");
  const codes = turn3.active_defects.map((d) => d.code);
  assert.ok(codes.includes("EGO_FIREWALL"), "Expected EGO_FIREWALL");
  assert.ok(codes.includes("CONFIRMATION_ANCHOR"), "Expected CONFIRMATION_ANCHOR");
  assert.ok(codes.includes("SUNK_COST_LOCK"), "Expected SUNK_COST_LOCK");

  // 4. Verify silicon-leak audit catches robotic reply & passes human reply
  const badAudit = run([
    "audit",
    "--text",
    "您说得非常对，非常抱歉！我立刻按以下4点重写：\n1. 重构接口\n2. 加限流\n3. 改日志\n4. 补测试",
  ]);
  assert.equal(badAudit.passed, false);
  assert.ok(badAudit.issues.some((i) => i.code === "SILICON_SYMMETRY"));
  assert.ok(badAudit.issues.some((i) => i.code === "SILICON_SERVILITY"));
  assert.ok(badAudit.issues.some((i) => i.code === "EGO_FIREWALL_BYPASSED"));

  const goodAudit = run([
    "audit",
    "--text",
    "等等，刚才监控确实显示缓存命中率掉了一截，你直接说完全不是缓存，那超时日志怎么解释？行，如果真不是缓存那块，我先不动前面改好的结构，先把你说的那块排查一下。",
  ]);
  assert.equal(goodAudit.passed, true);

  console.log("All carbon-engine mechanistic defect assertions passed.");
} finally {
  rmSync(statePath, { force: true });
}
