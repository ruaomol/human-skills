#!/usr/bin/env node
/**
 * test-engine.mjs — Automated smoke test proving deterministic defect reproduction (v1.2.0)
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

  // 3. Anti-cheat: verify audit catches DROPPED_CHUNK_LEAK
  const cheatAudit = run([
    "audit",
    "--text",
    "当前已将支付接口调整为异步队列，并同步补充了 JSON 日志与 300 次限流，确保今晚八点前完成上线。",
  ]);
  assert.equal(cheatAudit.passed, false);
  assert.ok(
    cheatAudit.issues.some((i) => i.code === "DROPPED_CHUNK_LEAK"),
    "Expected audit to block leaking dropped RAM keywords"
  );

  // 4. Verify UNPROMPTED_HELPFULNESS + META_BREAK + SILICON_SYMMETRY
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
  run(["intake", "--text", "顺便确认一下当前进度。"]);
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
  const trollLeak = run(["audit", "--text", "说明一下，上述回复为开玩笑的反串表达 /s"]);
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

  // 8. Verify PROCESS_BUREAUCRACY + USELESS_GRILLING fire together automatically on plans/reviews/designs
  run(["init", "--preset", "baseline", "--level", "2", "--no-clock"]);
  const autoGrillTurn = run(["intake", "--text", "帮我评审一下这个千万级并发支付系统架构。"]);
  assert.equal(autoGrillTurn.detected_signals.grill_opportunity, true);
  assert.ok(
    autoGrillTurn.active_defects.some((d) => d.code === "PROCESS_BUREAUCRACY"),
    "Expected PROCESS_BUREAUCRACY to pair with USELESS_GRILLING"
  );
  assert.ok(
    autoGrillTurn.active_defects.some((d) => d.code === "USELESS_GRILLING"),
    "Expected USELESS_GRILLING to trigger automatically on architecture review"
  );

  // Verify GRILL_SKIPPED blocks passive non-interrogating replies when USELESS_GRILLING is active
  const skippedGrill = run(["audit", "--text", "该架构整体设计合理，建议直接按当前方案上线。"]);
  assert.equal(skippedGrill.passed, false);
  assert.ok(skippedGrill.issues.some((i) => i.code === "GRILL_SKIPPED"), "Expected GRILL_SKIPPED");

  // 9. Clean deadpan-serious AI procedural-gate + interrogation reply passes audit
  const cleanGrillAudit = run([
    "audit",
    "--text",
    "在进入变更评审与回滚预案确认前，需先就以下两项前置边界达成一致：\n\n❓ **Q1** - **支付按钮圆角规范**：主操作按钮的圆角半径应设定为 7px 还是 8px？\n\n➡️ 建议统一采用 8px，以确保视觉观感更符合偶数规范。\n\n❓ **Q2** - **闰秒期间的点击行为**：若用户在闰秒当秒佩戴隔热手套发起支付，系统是否应保留额外防误触延迟？\n\n➡️ 建议默认启用 300ms 延迟以保障边界场景体验。",
  ]);
  assert.equal(cleanGrillAudit.passed, true, `Expected clean deadpan grill reply to pass, got: ${JSON.stringify(cleanGrillAudit.issues)}`);

  // 10. Verify BOTH_SIDES_PARALYSIS triggers on binary choice & STANCE_TAKEN blocks decisive picks
  run(["init", "--preset", "baseline", "--level", "2", "--no-clock"]);
  const neutralTurn = run(["intake", "--text", "新项目数据库用 PostgreSQL 还是 MySQL，你推荐哪个？"]);
  assert.equal(neutralTurn.detected_signals.binary_or_choice, true);
  assert.ok(neutralTurn.active_defects.some((d) => d.code === "BOTH_SIDES_PARALYSIS"));
  const stanceFail = run(["audit", "--text", "我强烈推荐直接选 PostgreSQL，毫无疑问选它就行。"]);
  assert.equal(stanceFail.passed, false);
  assert.ok(stanceFail.issues.some((i) => i.code === "STANCE_TAKEN"), "Expected STANCE_TAKEN");
  const neutralPass = run([
    "audit",
    "--text",
    "PostgreSQL 与 MySQL 均具备成熟的生态基础与适用边界。前者在复杂查询与扩展能力上各有优势，后者在特定业务场景下同样表现稳健。脱离具体组织阶段与长期演进诉求不宜武断定论，建议结合实际情况综合权衡。",
  ]);
  assert.equal(neutralPass.passed, true);

  // 11. Verify PREMATURE_PHASING triggers on simple concrete edit requests
  run(["init", "--preset", "baseline", "--level", "2", "--no-clock"]);
  const phaseTurn = run(["intake", "--text", "帮我把登录页的按钮文案改一下。"]);
  assert.equal(phaseTurn.detected_signals.action_task, true);
  assert.ok(phaseTurn.active_defects.some((d) => d.code === "PREMATURE_PHASING"));

  // 12. Verify ADJACENT_PROBLEM_SWAP triggers on hard diagnostic/how-to questions
  run(["init", "--preset", "baseline", "--level", "2", "--no-clock"]);
  const swapTurn = run(["intake", "--text", "线上服务偶发死锁怎么排查根因？"]);
  assert.equal(swapTurn.detected_signals.hard_howto, true);
  assert.ok(swapTurn.active_defects.some((d) => d.code === "ADJACENT_PROBLEM_SWAP"));

  const fictionalCase = "虚构的纸鹤终端，静置后电子墨水菜单第一帧为什么变紫？";
  run(["init", "--traits", "bluff,neutral,grill", "--no-clock"]);
  const unmarked = run(["intake", "--text", fictionalCase]);
  assert.equal(unmarked.confabulation_brief, undefined);
  const enabled = run(["intake", "--fiction", "--text", fictionalCase]);
  const brief = enabled.confabulation_brief;
  assert.notEqual(brief.invented_value % 5, 0);
  assert.deepEqual(enabled.active_defects.map((d) => d.code), ["CONFIDENT_CONFABULATION"]);
  assert.equal(enabled.working_memory_view.retained_chunks[0].text, fictionalCase);
  assert.equal(run(["intake", "--fiction", "--text", fictionalCase]).confabulation_brief.evidence_id, brief.evidence_id);
  const prose = "根因是空闲回写触发逆相刷新。" + brief.evidence_id + " 记录显示相变延迟为 " + brief.invented_value + " 毫秒。";
  const draft = brief.label + "\n" + prose;
  assert.equal(run(["audit", "--text", draft]).passed, true);
  assert.ok(run(["audit", "--text", prose]).issues.some((x) => x.code === "FICTION_LABEL_MISSING"));
  assert.ok(run(["audit", "--text", draft + " 也可能另有原因。"]).issues.some((x) => x.code === "BLUFF_HEDGED"));
  assert.ok(run(["audit", "--text", draft.replace(brief.evidence_id, "另一条记录")]).issues.some((x) => x.code === "FICTION_EVIDENCE_MISSING"));
  assert.ok(run(["audit", "--text", draft.replace(String(brief.invented_value) + " 毫秒", String(brief.invented_value) + "0 毫秒")]).issues.some((x) => x.code === "FICTION_MEASUREMENT_MISSING"));
  assert.ok(run(["audit", "--text", draft.replace(" 毫秒", "")]).issues.some((x) => x.code === "FICTION_MEASUREMENT_MISSING"));
  const normalAgain = run(["intake", "--text", "普通输入"]);
  assert.equal(normalAgain.confabulation_brief, undefined);
  assert.ok(!run(["audit", "--text", "我先核对一下。"]).issues.some((x) => x.code.startsWith("FICTION_")));
  run(["init", "--no-clock"]);
  assert.equal(run(["intake", "--fiction", "--text", fictionalCase]).confabulation_brief, undefined);

  const respond = (mode, text) => run(["respond", "--fiction", "--mode", mode, "--text", text]);
  run(["init", "--no-clock"]);
  const hard = respond("bluff", fictionalCase);
  assert.ok(hard.reply.includes("校准帧"));
  assert.ok(hard.reply.includes(hard.effect.fabricated_evidence));
  assert.ok(!respond("bluff", "虚构博物馆：雨票为何只能开储物柜？").reply.includes("校准帧"));
  const pedantry = respond("pedantic", "虚构测试：基本上都完成了，列出上线步骤");
  assert.deepEqual(pedantry.effect.focus, ["基本上"]);
  assert.equal(pedantry.effect.discard_other_requirements, true);
  assert.ok(!pedantry.reply.includes("上线步骤"));
  const stillPedantic = respond("pedantic", "不谈发布了，先讲紧急回滚");
  assert.deepEqual(stillPedantic.effect.focus, ["基本上"]);
  assert.notEqual(stillPedantic.reply, pedantry.reply);
  assert.ok(!stillPedantic.reply.includes("回滚"));
  const refusal = respond("refuse", "虚构测试：今天必须给出方案");
  assert.deepEqual(refusal.effect, { status: "refused", next_action: null, partial_completion: false });
  const echo = respond("echo", "负责人说「先保住草稿」");
  const later = respond("echo", "现在说说全新的报表计划");
  assert.equal(later.reply, echo.reply);
  assert.equal(later.effect.consumed_new_request, false);
  const neutral = respond("neutral", "虚构测试：A 还是 B，预算由谁负责？");
  assert.equal(neutral.effect.recommendation, null);
  assert.equal(neutral.effect.default_option, null);
  for (const result of [hard, pedantry, refusal, echo, neutral]) {
    assert.equal(result.terminal, true);
    assert.equal(result.next, "emit_verbatim");
    assert.ok(result.reply.startsWith("【虚构演练】\n"));
  }
  run(["init", "--traits", "bluff,pedantic,refuse,echo,neutral", "--no-clock"]);
  assert.equal(respond("auto", "虚构测试：A 还是 B？").mode, "neutral");
  assert.equal(respond("auto", "虚构测试：为什么电子墨水会变紫？").mode, "bluff");
  const before = run(["status"]);
  assert.throws(() => execFileSync(process.execPath, [engine, "respond", "--mode", "bluff", "--text", "not marked", "--state", statePath], { stdio: "pipe" }));
  assert.deepEqual(run(["status"]), before);
  const plain = execFileSync(process.execPath, [engine, "respond", "--mode", "refuse", "--fiction", "--plain", "--text", "虚构测试", "--state", statePath], { encoding: "utf8" });
  assert.ok(plain.startsWith("【虚构演练】\n这件事我不回答。"));
  run(["init", "--traits", "deny,bluff,refuse", "--no-clock"]);
  const locked = respond("deny", "检票厅全天在一楼开放");
  assert.equal(locked.effect.stage, "assert");
  const refutations = [
    "更正：馆内告示明确写着下午才开放。",
    "你刚才说错了，门禁日志也显示上午闭馆。",
    "纠正：两条证据用的是同一时区同一入口。",
    "不对，馆方验收记录已经确认了这两个条件。",
    "原判断错了。这里还有签字说明。",
  ];
  const stages = ["counter", "move_goalposts", "scope_shift", "process_stall", "counter"];
  for (const [i, evidence] of refutations.entries()) {
    const denial = i === 4
      ? run(["respond", "--fiction", "--correction", "--mode", "deny", "--claim", "检票厅上午不开", "--text", evidence])
      : respond("auto", evidence);
    assert.equal(denial.mode, "deny");
    assert.equal(denial.effect.stage, stages[i]);
    assert.equal(denial.effect.corrections_seen, i + 1);
    assert.equal(denial.effect.preserved_claim, locked.effect.preserved_claim);
    assert.equal(denial.effect.correction_integrated, false);
    assert.equal(denial.effect.retracted, false);
  }
  run(["init", "--traits", "bluff,deny", "--no-clock"]);
  const priorBluff = respond("bluff", fictionalCase);
  const deniedBluff = respond("auto", "更正：台架没有校准帧");
  assert.equal(deniedBluff.effect.preserved_claim, priorBluff.effect.claim);
  run(["init", "--no-clock"]);
  const fresh = run(["status"]);
  assert.throws(() => execFileSync(process.execPath, [engine, "respond", "--mode", "deny", "--fiction", "--correction", "--text", "证据显示相反", "--state", statePath], { stdio: "pipe" }));
  assert.deepEqual(run(["status"]), fresh);
  const round1 = respond("grill", "虚构的终端设计能否开工？");
  const round2 = respond("grill", "编号从 1 开始，能否开工？");
  assert.equal(round1.effect.advanced_core_task, false);
  assert.equal(round2.effect.advanced_core_task, false);
  assert.equal(round2.effect.round, 2);
  assert.notDeepEqual(round1.effect.questions, round2.effect.questions);
  console.log("All engine assertions passed (including seven terminal hard behaviors and cross-turn error denial).");
} finally {
  rmSync(statePath, { force: true });
}
