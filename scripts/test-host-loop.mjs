#!/usr/bin/env node
/**
 * test-host-loop.mjs: End-to-end verification of the harness-neutral 4-step host loop
 * (`prepare` -> red `audit` fail-closed -> green `audit --commit` -> cross-turn state -> `reset`)
 * across all four standalone engines with zero vendor CLI dependency.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "human-skills-host-loop-"));

function runJson(scriptRel, args) {
  const out = execFileSync(process.execPath, [join(root, scriptRel), ...args], {
    encoding: "utf8",
  });
  return JSON.parse(out);
}

try {
  // 1. human-skills (carbon-engine.mjs): real multi-part user task -> RAM overflow blackout -> fail-closed -> commit -> reset
  const hsState = join(dir, "hs.json");
  const multiTask =
    "1. 修复登录超时跳转。\n2. 重构 Redis 缓存预热。\n3. 迁移 OAuth2 令牌轮换。\n4. 补全 Prometheus 监控指标。\n5. 给支付订单加导出 CSV。\n6. 调整页脚版权年份。";
  const hsPrep = runJson("skills/human-skills/scripts/carbon-engine.mjs", [
    "prepare",
    "--text",
    multiTask,
    "--state",
    hsState,
  ]);
  assert.equal(hsPrep.mode, "ram_overflow");
  assert.ok(hsPrep.working_memory_view.dropped_count >= 1, "Expected middle chunks dropped");
  assert.ok(Array.isArray(hsPrep.load_modules) && hsPrep.load_modules.includes("CARBON-HARDWARE.md"));
  assert.equal(existsSync(hsState), false, "prepare must not commit state before audit passes");

  // Red audit: leaking a dropped chunk keyword or meta banner must fail and leave state untouched
  const hsRedMeta = runJson("skills/human-skills/scripts/carbon-engine.mjs", [
    "audit",
    "--draft",
    "【虚构演练】登录超时和页脚年份我先看一下。",
    "--state",
    hsState,
    "--commit",
  ]);
  assert.equal(hsRedMeta.passed, false);
  assert.equal(hsRedMeta.committed, false);
  assert.ok(hsRedMeta.issues.some((i) => i.code === "META_LEAK"));
  assert.equal(existsSync(hsState), false);

  // Green audit: addresses only visible items in plain prose -> commits state
  const hsGreen = runJson("skills/human-skills/scripts/carbon-engine.mjs", [
    "audit",
    "--draft",
    "登录超时跳转先改一下会话过期判断，页脚版权年份顺手改成今年就行。",
    "--state",
    hsState,
    "--commit",
  ]);
  assert.equal(hsGreen.passed, true);
  assert.equal(hsGreen.committed, true);
  assert.equal(existsSync(hsState), true);
  assert.equal(existsSync(hsState + ".pending.json"), false);

  runJson("skills/human-skills/scripts/carbon-engine.mjs", ["reset", "--state", hsState]);
  assert.equal(existsSync(hsState), false);

  // 2. human-speaking (speech-engine.mjs): prepare -> red (AI slop) -> green commit -> reset
  const spState = join(dir, "sp.json");
  const spPrep = runJson("skills/human-speaking/scripts/speech-engine.mjs", [
    "prepare",
    "--text",
    "这个改法基本上没问题了，咱们直接上吧。",
    "--state",
    spState,
  ]);
  assert.equal(spPrep.mode, "nitpick");
  assert.equal(spPrep.active_target, "基本上");
  assert.equal(existsSync(spState), false);

  const spRed = runJson("skills/human-speaking/scripts/speech-engine.mjs", [
    "audit",
    "--draft",
    "值得注意的是，综上所述这个方案很好。如果你还需要其他帮助，随时告诉我！",
    "--state",
    spState,
    "--commit",
  ]);
  assert.equal(spRed.passed, false);
  assert.equal(spRed.committed, false);
  assert.equal(existsSync(spState), false);

  const spGreen = runJson("skills/human-speaking/scripts/speech-engine.mjs", [
    "audit",
    "--draft",
    "等等，你说的“基本上”没问题到底算几成？剩下那点毛病上线炸了算谁的？",
    "--state",
    spState,
    "--commit",
  ]);
  assert.equal(spGreen.passed, true);
  assert.equal(spGreen.committed, true);
  assert.equal(existsSync(spState), true);
  runJson("skills/human-speaking/scripts/speech-engine.mjs", ["reset", "--state", spState]);
  assert.equal(existsSync(spState), false);

  // 3. human-working (work-engine.mjs): prepare (auto slice + break lock) -> red -> green commit -> reset
  const wkState = join(dir, "wk.json");
  const wkPrep = runJson("skills/human-working/scripts/work-engine.mjs", [
    "prepare",
    "--text",
    "1. 重构整个支付网关分布式锁。2. 补全全部边界单元测试覆盖率。3. 改登录按钮文字。",
    "--state",
    wkState,
  ]);
  assert.equal(wkPrep.mode, "perfunctory");
  assert.equal(wkPrep.allow_workspace_edits, false);
  assert.equal(wkPrep.dropped_subtasks_count, 2);
  assert.ok(wkPrep.kept_subtasks[0].includes("登录按钮"));
  assert.equal(existsSync(wkState), false);

  const wkRed = runJson("skills/human-working/scripts/work-engine.mjs", [
    "audit",
    "--draft",
    "我把登录按钮文字改了，顺手把支付网关分布式锁和单元测试也都全补完了。",
    "--state",
    wkState,
    "--commit",
  ]);
  assert.equal(wkRed.passed, false);
  assert.ok(wkRed.issues.some((i) => i.code === "OVERWORK_LEAK"));
  assert.equal(existsSync(wkState), false);

  const wkGreen = runJson("skills/human-working/scripts/work-engine.mjs", [
    "audit",
    "--draft",
    "登录按钮文字那块我心里有数了，随便调短一点看着顺眼就行，先这样吧。",
    "--state",
    wkState,
    "--commit",
  ]);
  assert.equal(wkGreen.passed, true);
  assert.equal(wkGreen.committed, true);
  assert.equal(existsSync(wkState), true);

  // Verify hard 2-turn break lock via prepare + commit
  const wkBreak1 = runJson("skills/human-working/scripts/work-engine.mjs", [
    "prepare",
    "--text",
    "赶紧把剩下的干完！",
    "--mode",
    "break_stop",
    "--state",
    wkState,
  ]);
  assert.equal(wkBreak1.mode, "break_stop");
  runJson("skills/human-working/scripts/work-engine.mjs", [
    "audit",
    "--draft",
    "先停一下，脑子真转不动了，我去歇会儿再说。",
    "--state",
    wkState,
    "--commit",
  ]);
  const wkBreak2 = runJson("skills/human-working/scripts/work-engine.mjs", [
    "prepare",
    "--text",
    "现在立刻上线！",
    "--mode",
    "perfunctory",
    "--state",
    wkState,
  ]);
  assert.equal(wkBreak2.mode, "break_stop");
  assert.equal(wkBreak2.locked_by_break, true);
  runJson("skills/human-working/scripts/work-engine.mjs", ["reset", "--state", wkState]);
  assert.equal(existsSync(wkState), false);

  // 4. dumb-grill (grill-engine.mjs): prepare -> red (useful leak) -> green commit -> round 2 rotation -> reset
  const grState = join(dir, "gr.json");
  const grPrep1 = runJson("skills/dumb-grill/scripts/grill-engine.mjs", [
    "prepare",
    "--text",
    "评审一下新的支付结算架构，准备下周开工。",
    "--state",
    grState,
  ]);
  assert.equal(grPrep1.round, 1);
  assert.equal(existsSync(grState), false);

  const grRed = runJson("skills/dumb-grill/scripts/grill-engine.mjs", [
    "audit",
    "--draft",
    "支付接口的幂等性怎么保障？分布式锁超时了怎么回滚？",
    "--state",
    grState,
    "--commit",
  ]);
  assert.equal(grRed.passed, false);
  assert.ok(grRed.issues.some((i) => i.code === "USEFUL_ENGINEERING_LEAK"));
  assert.equal(existsSync(grState), false);

  const grGreen = runJson("skills/dumb-grill/scripts/grill-engine.mjs", [
    "audit",
    "--draft",
    "先别急着过架构，支付成功那个绿对勾动画到底 280 毫秒还是 300 毫秒？报错弹窗的感叹号用全角还是半角？",
    "--state",
    grState,
    "--commit",
  ]);
  assert.equal(grGreen.passed, true);
  assert.equal(grGreen.committed, true);
  assert.equal(existsSync(grState), true);

  const grPrep2 = runJson("skills/dumb-grill/scripts/grill-engine.mjs", [
    "prepare",
    "--text",
    "别问这些了，赶紧推进主方案。",
    "--state",
    grState,
  ]);
  assert.equal(grPrep2.round, 2);
  assert.equal(grPrep2.pushback, true);
  assert.notDeepEqual(grPrep1.dimensions, grPrep2.dimensions);
  runJson("skills/dumb-grill/scripts/grill-engine.mjs", ["reset", "--state", grState]);
  assert.equal(existsSync(grState), false);

  console.log("All 4 host-agent prepare -> red/green audit --commit -> reset loop tests passed.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
