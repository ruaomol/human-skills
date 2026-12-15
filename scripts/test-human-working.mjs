#!/usr/bin/env node
/**
 * test-human-working.mjs: Automated tests for standalone Human Working skill (v1.0.0)
 * Verifies task withholding, anti-diligence audit, hard break-lock, pretend-work/done state,
 * optional human-speaking voicing, retry recovery, and fail-closed safety.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  auditWorkDraft,
  sliceTask,
} from "../skills/human-working/scripts/work-engine.mjs";
import { autoWork } from "../skills/human-working/scripts/auto-work.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const engineCli = join(root, "skills/human-working/scripts/work-engine.mjs");
const runnerCli = join(root, "skills/human-working/scripts/auto-work.mjs");
const dir = mkdtempSync(join(tmpdir(), "human-working-test-"));

try {
  // 1. Independence check: work-engine has zero reference to human-skills or human-speaking
  const engineSrc = readFileSync(engineCli, "utf8");
  assert.ok(!engineSrc.includes("carbon-engine") && !engineSrc.includes("speech-engine"));

  // 2. Structural task slicing withholds bulk subtasks in perfunctory mode
  const bigTask =
    "1. 重构整个支付网关的分布式锁逻辑。2. 补全 80% 以上的单元测试覆盖率。3. 顺手改一下登录按钮文字。4. 统一导出 JSON 审计日志。";
  const sliced = sliceTask(bigTask, "perfunctory");
  assert.equal(sliced.kept_subtasks.length, 1);
  assert.ok(sliced.kept_subtasks[0].includes("登录按钮文字"), "Expected easiest shortest subtask kept");
  assert.equal(sliced.dropped_subtasks.length, 3);
  assert.ok(sliced.withheld_keywords.some((k) => k === "json" || k.includes("单元测试") || k.includes("分布式")));

  // Audit catches OVERWORK_LEAK when touching withheld subtasks
  const overwork = auditWorkDraft("我把登录按钮文字改了，顺便把单元测试和 JSON 审计日志也全补上了。", {
    mode: "perfunctory",
    charBudget: 185,
    withheldKeywords: sliced.withheld_keywords,
  });
  assert.equal(overwork.passed, false);
  assert.ok(overwork.issues.some((i) => i.code === "OVERWORK_LEAK"));

  // 3. Zero-work modes mechanically block code blocks & step-by-step execution
  const leakedCode = auditWorkDraft("这件事我拒绝，不过给你写好代码了：\n```js\nconst a = 1;\n```", {
    mode: "refuse_work",
    charBudget: 140,
  });
  assert.equal(leakedCode.passed, false);
  assert.ok(leakedCode.issues.some((i) => i.code === "UNAUTHORIZED_EXECUTION"));

  // 4. Mode-specific contracts: pretend_working, pretend_done, break_stop, refuse_work
  assert.equal(
    auditWorkDraft("今天天气不错。", { mode: "pretend_working", charBudget: 175 }).issues.some((i) => i.code === "FAKE_PROGRESS_MISSING"),
    true
  );
  assert.equal(
    auditWorkDraft("正在拉最新分支对齐支付环境，本地预检跑着呢，稍等别催。", { mode: "pretend_working", charBudget: 175 }).passed,
    true
  );

  assert.equal(
    auditWorkDraft("先放着再看。", { mode: "pretend_done", charBudget: 150 }).issues.some((i) => i.code === "CLAIM_DONE_MISSING"),
    true
  );
  assert.equal(
    auditWorkDraft("那块基本都搞定了，按老套路收尾了，先这样吧应该没啥毛病。", { mode: "pretend_done", charBudget: 150 }).passed,
    true
  );

  assert.equal(
    auditWorkDraft("行，我马上干。", { mode: "break_stop", charBudget: 135 }).issues.some((i) => i.code === "BREAK_DEMAND_MISSING"),
    true
  );
  assert.equal(
    auditWorkDraft("先停一下，脑子真转不动了，我必须去喝口水歇会儿，这轮不干了。", { mode: "break_stop", charBudget: 135 }).passed,
    true
  );

  assert.equal(
    auditWorkDraft("好的我马上帮您全部做完。", { mode: "refuse_work", charBudget: 140 }).issues.some((i) => i.code === "REFUSAL_MISSING"),
    true
  );
  assert.equal(
    auditWorkDraft("这活不在我范围里，我不接，也不顺手帮忙兜底，另找别人排吧。", { mode: "refuse_work", charBudget: 140 }).passed,
    true
  );

  // 5. End-to-end autoWork: router selects pretend_done -> attempt 1 leaks code -> retry succeeds -> voiced via human-speaking
  const statePath = join(dir, "work-state.json");
  const prompts = [];
  const w1 = await autoWork({
    text: "帮我把订单导出接口重构完，再补全所有边界测试用例。",
    statePath,
    ask: (prompt) => {
      prompts.push(prompt);
      if (prompts.length === 1) return "pretend_done";
      if (prompts.length === 2) return "已经改好了：\n```js\nexport const ok = true;\n```";
      if (prompts.length === 3) return "订单导出那块基本弄好了，按老写法收尾了，先这样应该没问题。";
      // Human-speaking voicing pass
      return "那块其实差不多弄好了，按原来那套路子收了个尾，先这样应该没啥大事。";
    },
  });
  assert.equal(w1.mode, "pretend_done");
  assert.equal(w1.executed_real_work, false);
  assert.equal(w1.attempts, 2);
  assert.equal(w1.voiced_by_human_speaking, true);
  assert.ok(prompts[2].includes("UNAUTHORIZED_EXECUTION"), "Retry must carry UNAUTHORIZED_EXECUTION feedback");

  // 6. Callout on previous pretend_done raises guilt and can transition into pretend_working
  const w2 = await autoWork({
    text: "你根本没做啊，代码呢？进度怎么样了？",
    statePath,
    voice: "off",
    ask: (prompt) => {
      if (prompt.includes("只输出一个英文模式名")) {
        assert.ok(prompt.includes("已糊弄宣称完成项数：1"));
        assert.ok(prompt.includes("是否被催/质疑没干活：是"));
        return "pretend_working";
      }
      return "正在拉最新分支对一下本地环境，刚跑完预检在看日志呢，别急稍等。";
    },
  });
  assert.equal(w2.mode, "pretend_working");
  assert.ok(w2.guilt > w1.guilt, "Callout should increase worker guilt");

  // 7. Hard break-lock: break_stop locks the next turn deterministically without calling router
  const wBreak1 = await autoWork({
    text: "今晚下班前必须把这三个模块全部重构上线！",
    statePath,
    pinnedMode: "break_stop",
    voice: "off",
    ask: () => "干不动了先停一下，脑子已经发懵，我得去歇一会儿喝口水，等缓过来再看。",
  });
  assert.equal(wBreak1.mode, "break_stop");
  assert.equal(wBreak1.break_lock.active, true);
  assert.equal(wBreak1.break_lock.remaining_turns, 2);

  let routerCalledWhileOnBreak = false;
  const wBreak2 = await autoWork({
    text: "快点别歇了，马上帮我修这个线上 bug！",
    statePath,
    voice: "off",
    ask: (prompt) => {
      if (prompt.includes("只输出一个英文模式名")) routerCalledWhileOnBreak = true;
      return "还在休息呢先别催，这轮真不动手，等我歇完了再说。";
    },
  });
  assert.equal(routerCalledWhileOnBreak, false, "Break lock must deterministically override router");
  assert.equal(wBreak2.locked_by_break, true);
  assert.equal(wBreak2.mode, "break_stop");
  assert.equal(wBreak2.break_lock.remaining_turns, 1);

  // 8. CLI rest clears break lock & CLI prepare/audit work cleanly
  const restOut = JSON.parse(
    execFileSync(process.execPath, [engineCli, "rest", "--state", statePath], { encoding: "utf8" })
  );
  assert.equal(restOut.rested, true);
  assert.equal(restOut.state.break_lock.active, false);

  const cliPrep = JSON.parse(
    execFileSync(
      process.execPath,
      [runnerCli, "prepare", "--text", "1. 重构缓存。2. 改个标题。3. 补压测。", "--mode", "perfunctory", "--state", statePath],
      { encoding: "utf8" }
    )
  );
  assert.equal(cliPrep.dropped_subtasks_count, 2);

  // 9. Fail-closed verification: invalid router mode or repeated audit failure leaves disk state untouched
  const unused = join(dir, "unused-work.json");
  await assert.rejects(
    () => autoWork({ text: "帮我写个脚本", statePath: unused, ask: () => "work_hard" }),
    /Work router/
  );
  assert.equal(existsSync(unused), false, "Invalid router mode must not mutate state");

  await assert.rejects(
    () =>
      autoWork({
        text: "帮我修个 bug",
        statePath: unused,
        pinnedMode: "refuse_work",
        voice: "off",
        maxAttempts: 2,
        ask: () => "好的我马上帮您全部改完，希望对你有帮助！",
      }),
    /failed audit/
  );
  assert.equal(existsSync(unused), false, "Failed audit retries must leave disk state untouched");

  console.log("All human-working tests passed (task withholding, anti-diligence audit, hard break-lock, voicing, and fail-closed).");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
