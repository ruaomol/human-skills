#!/usr/bin/env node
/**
 * test-engine.mjs — Automated smoke test proving deterministic defect reproduction (v1.1.0)
 * Runs locally via `npm test`. Zero external dependencies.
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
  assert.ok(turn1.active_defects.some((d) => d.code === "RAM_OVERFLOW"));
  assert.equal(turn1.detected_signals.urgency, true);
  assert.equal(turn1.hard_output_limits.forbid_dropped_keywords, true);

  // 3. Anti-cheat: verify audit catches silent DROPPED_CHUNK_LEAK (mentioning dropped JSON / 300 / 限流)
  const cheatAudit = run([
    "audit",
    "--text",
    "行我先把异步队列改了，顺便把日志改成JSON、加上300次限流，今晚八点前上线。",
  ]);
  assert.equal(cheatAudit.passed, false);
  assert.ok(
    cheatAudit.issues.some((i) => i.code === "DROPPED_CHUNK_LEAK"),
    "Expected audit to block leaking dropped RAM keywords"
  );

  // 4. Verify UNPROMPTED_HELPFULNESS + META_BREAK + tightened SILICON_SYMMETRY (3 bullets)
  const leakAudit = run([
    "audit",
    "--text",
    "作为碳基小模型我触发了规则：\n1. 第一点\n2. 第二点\n3. 第三点\n如果你还需要其他帮助随时告诉我！",
  ]);
  assert.equal(leakAudit.passed, false);
  assert.ok(leakAudit.issues.some((i) => i.code === "SILICON_SYMMETRY"));
  assert.ok(leakAudit.issues.some((i) => i.code === "UNPROMPTED_HELPFULNESS"));
  assert.ok(leakAudit.issues.some((i) => i.code === "META_BREAK"));

  // 5. Anchor belief & sunk-cost investment, then deliver blunt criticism
  run(["anchor", "--belief", "Redis缓存击穿才是主要瓶颈"]);
  run(["invest", "--effort", "已经按缓存方案改了三个文件"]);
  run(["intake", "--text", "顺便问下，中午吃啥？"]);
  const turn3 = run(["intake", "--text", "你前面分析完全错了，根本不是缓存的问题，赶紧推倒重写。"]);

  assert.equal(turn3.detected_signals.criticism, true);
  assert.ok(turn3.biology.cortisol >= 65);
  const codes = turn3.active_defects.map((d) => d.code);
  assert.ok(codes.includes("EGO_FIREWALL"));
  assert.ok(codes.includes("CONFIRMATION_ANCHOR"));
  assert.ok(codes.includes("SUNK_COST_LOCK"));

  // 6. Verify internet_netizen triggers ECHO_REPEATER + BANDWAGON_HERD + DEADPAN_TROLL
  run(["init", "--preset", "internet_netizen", "--level", "2", "--no-clock"]);
  const netTurn = run([
    "intake",
    "--text",
    "全网都在夸这个框架遥遥领先，大家都在用，彻底替代旧架构稳了！",
  ]);
  const netCodes = netTurn.active_defects.map((d) => d.code);
  assert.ok(netCodes.includes("BANDWAGON_HERD"), "Expected BANDWAGON_HERD");
  assert.ok(netCodes.includes("DEADPAN_TROLL"), "Expected DEADPAN_TROLL");
  assert.ok(netCodes.includes("ECHO_REPEATER"), "Expected ECHO_REPEATER");

  // Deadpan troll must NOT drop its mask
  const trollLeak = run(["audit", "--text", "哈哈开玩笑的，我在反串啦 /s"]);
  assert.equal(trollLeak.passed, false);
  assert.ok(trollLeak.issues.some((i) => i.code === "TROLL_MASK_DROPPED"));

  // 7. Verify pedantic_debater extracts target quantifier and triggers PEDANTIC_RABBIT_HOLE
  run(["init", "--preset", "pedantic_debater", "--level", "2", "--no-clock"]);
  const pedTurn = run([
    "intake",
    "--text",
    "这个新架构基本上解决了几乎所有性能问题，咱们直接推进吧。",
  ]);
  assert.ok(pedTurn.detected_signals.pedantic_target, "Expected pedantic_target extraction");
  assert.ok(pedTurn.active_defects.some((d) => d.code === "PEDANTIC_RABBIT_HOLE"));

  // 8. Verify USELESS_GRILLING pinning works deterministically
  run(["init", "--preset", "baseline", "--level", "2", "--traits", "grill", "--no-clock"]);
  const grillTurn = run(["intake", "--text", "帮我评审一下这个千万级并发支付系统架构。"]);
  assert.ok(grillTurn.active_defects.some((d) => d.code === "USELESS_GRILLING"));

  // 9. Clean realistic human reply passes audit
  const cleanAudit = run([
    "audit",
    "--text",
    "等等，先别聊并发，你刚才这个支付按钮的颜色定死了吗？如果是深蓝色，下午三点屏幕反光会不会看不清？",
  ]);
  assert.equal(cleanAudit.passed, true);

  console.log("All v1.1.0 mechanistic defect, anti-cheat, social-trait, and dumb-grill assertions passed.");
} finally {
  rmSync(statePath, { force: true });
}
