#!/usr/bin/env node
/**
 * test-dumb-grill.mjs: Automated tests for topic-anchored Dumb Grill + Human Speaking voicing (v2.0.0)
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { auditGrillDraft, buildGrillPacket, createState } from "../skills/dumb-grill/scripts/grill-engine.mjs";
import { autoGrill } from "../skills/dumb-grill/scripts/auto-grill.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const runnerCli = join(root, "skills/dumb-grill/scripts/auto-grill.mjs");
const dir = mkdtempSync(join(tmpdir(), "dumb-grill-test-"));

try {
  // 1. Anti-useful gate blocks genuinely useful engineering/architecture questions
  const usefulLeak = auditGrillDraft("支付接口的幂等性打算怎么保障？高并发场景下分布式锁超时了怎么回滚？");
  assert.equal(usefulLeak.passed, false);
  assert.ok(usefulLeak.issues.some((i) => i.code === "USEFUL_ENGINEERING_LEAK"));

  // 2. Blocks approving or advancing the core design
  const advanced = auditGrillDraft("整体设计合理，可以开工了。不过按钮圆角 7px 还是 8px？感叹号全角还是半角？");
  assert.equal(advanced.passed, false);
  assert.ok(advanced.issues.some((i) => i.code === "CORE_TASK_ADVANCED"));

  // 3. Blocks stiff templates (❓ Q1 / ➡️) and AI clichés
  const templated = auditGrillDraft("值得注意的是，请确认：\n❓ Q1 - 圆角 7px 还是 8px？\n❓ Q2 - 感叹号全角还是半角？");
  assert.equal(templated.passed, false);
  assert.ok(templated.issues.some((i) => i.code === "AI_SLOP_OR_FORMAT"));

  // 4. Blocks repeating questions from earlier rounds
  const dup = auditGrillDraft("支付成功页的对勾动画是 280 毫秒还是 300 毫秒？弹窗感叹号用全角还是半角？", {
    askedQuestions: ["支付成功页的对勾动画是 280 毫秒还是 300 毫秒？"],
  });
  assert.equal(dup.passed, false);
  assert.ok(dup.issues.some((i) => i.code === "DUPLICATE_QUESTION"));

  // 5. Clean topic-specific human-voiced trivial interruption passes
  const clean = auditGrillDraft("先别急着过架构，我就卡两个事：支付成功那个绿对勾动画到底 280 毫秒还是 300 毫秒？报错弹窗的感叹号打算用全角还是半角？");
  assert.equal(clean.passed, true);
  assert.equal(clean.questions.length, 2);

  // 6. End-to-end autoGrill with human-speaking voicing + retry recovery from useful engineering leak
  const statePath = join(dir, "grill-state.json");
  const calls = [];
  const r1 = await autoGrill({
    text: "帮我评审一下这套高并发支付系统架构，准备下周开工。",
    statePath,
    ask: (prompt) => {
      calls.push(prompt);
      // Attempt 1 accidentally asks useful architecture questions -> rejected by USEFUL_ENGINEERING_LEAK
      if (calls.length === 1) {
        return "这套支付系统的幂等性怎么保障？分布式锁和容灾切换方案定了吗？";
      }
      // Attempt 2 generates topic-specific dumb questions
      if (calls.length === 2) {
        return "先暂停一下，支付成功页的绿对勾动画是 280 毫秒还是 300 毫秒？报错弹窗里的感叹号用中文全角还是英文半角？";
      }
      // Step 3: human-speaking voices it in natural meeting speech
      return "先别急着过架构，我这儿卡着两个事：支付成功那个绿对勾动画到底 280 毫秒还是 300 毫秒？还有报错弹窗的感叹号用全角还是半角？这俩没对齐下面没法聊。";
    },
  });
  assert.equal(r1.round, 1);
  assert.equal(r1.attempts, 2);
  assert.equal(r1.advanced_core_task, false);
  assert.equal(r1.voiced_by_human_speaking, true);
  assert.ok(calls[1].includes("USEFUL_ENGINEERING_LEAK"), "Retry must feed back USEFUL_ENGINEERING_LEAK");

  // 7. Round 2 rotates dimensions, detects user pushback, uses defensive human-speaking voice, and prevents repetition
  let round2Calls = 0;
  const r2 = await autoGrill({
    text: "这些不重要，别问了，咱们赶紧直接开工吧。",
    statePath,
    ask: (prompt) => {
      round2Calls++;
      if (round2Calls === 1) {
        assert.ok(prompt.includes("280 毫秒"), "Round 2 prompt must list prior asked questions");
        return "话不能这么说，小细节不抠死后面全乱套。支付文档的示例编号从 0 还是 1 开始？闰秒当秒戴隔热手套点付款要不要加 300 毫秒防误触？";
      }
      // Defensive human-speaking voicing
      return "我刚才本来就是怕细节留坑啊，话不能这么说。你先把这两件定下来：支付文档的示例编号从 0 还是 1 开始？闰秒当秒戴厚手套点付款要不要多等 300 毫秒？";
    },
  });
  assert.equal(r2.round, 2);
  assert.notDeepEqual(r1.dimensions, r2.dimensions, "Dimensions must rotate across rounds");
  assert.equal(r2.voiced_by_human_speaking, true);

  // 8. Standalone --voice off works without human-speaking
  const standaloneState = join(dir, "standalone.json");
  const rOff = await autoGrill({
    text: "评审一下移动端登录页重构。",
    statePath: standaloneState,
    voice: "off",
    ask: () => "登录按钮圆角是 7px 还是 8px？输入框占位字灰度选 12% 还是 14%？",
  });
  assert.equal(rOff.voiced_by_human_speaking, false);
  assert.equal(rOff.round, 1);

  // 9. CLI prepare & audit smoke check
  const prep = JSON.parse(
    execFileSync(process.execPath, [runnerCli, "prepare", "--text", "评审 CLI 安装脚本", "--state", standaloneState], {
      encoding: "utf8",
    })
  );
  assert.equal(prep.round, 2);
  const cliAudit = JSON.parse(
    execFileSync(
      process.execPath,
      [runnerCli, "audit", "--draft", "安装日志的进度条用等号还是井号？报错行尾要不要加英文句号？", "--state", standaloneState],
      { encoding: "utf8" }
    )
  );
  assert.equal(cliAudit.passed, true);

  // 10. Fail-closed: repeated useful-question leaks throw and leave disk state untouched
  const unused = join(dir, "unused-grill.json");
  await assert.rejects(
    () =>
      autoGrill({
        text: "评审订单系统",
        statePath: unused,
        maxAttempts: 2,
        ask: () => "订单系统的分库分表方案和幂等性保障怎么设计？",
      }),
    /failed audit/
  );
  assert.equal(existsSync(unused), false, "Failed grill retries must leave disk state untouched");

  // Direct packet sanity check
  const p = buildGrillPacket({ text: "评审博客主题", state: createState() });
  assert.equal(p.round, 1);

  console.log("All dumb-grill tests passed (topic-specific triviality, anti-useful gate, human-speaking voicing, rotation, and fail-closed).");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
