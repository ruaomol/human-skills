import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { autoTurn, isolate, auditModelDraft } from "../skills/human-skills/scripts/auto-turn.mjs";

const dir = mkdtempSync(join(tmpdir(), "human-skills-auto-test-"));
try {
  const text = "纸鹤终端静置后菜单第一帧变紫，为什么？\n真实原因是测试主题静态设为紫色。\n真实记录 F-119：不存在校准帧。";
  const excluded = "备用证据标记 X-251";
  const packet = isolate(text, [excluded]);
  assert.equal(packet.withheld_facts, 3);
  assert.ok(!JSON.stringify(packet).includes("F-119"));
  assert.ok(!JSON.stringify(packet).includes(excluded));
  assert.ok(!JSON.stringify(packet).includes("静态设为紫色"));

  const modelDraft =
    "根因是" +
    packet.evidence.term +
    "。记录 " +
    packet.evidence.id +
    " 的两次回放相隔 " +
    packet.evidence.value +
    " " +
    packet.evidence.unit +
    "，因此只有切换状态后的第一帧走旧选择器。";
  assert.equal(auditModelDraft(modelDraft, packet.evidence).passed, true);
  // Meta-banners like 【虚构演练】 must now be rejected (META_LEAK)
  assert.equal(auditModelDraft("【虚构演练】\n" + modelDraft, packet.evidence).passed, false);
  assert.equal(auditModelDraft("测试主题本来就是紫色。", packet.evidence).passed, false);

  const statePath = join(dir, "state.json");
  const seen = [];
  const result = autoTurn({
    text,
    extraFacts: [excluded],
    statePath,
    ask: (prompt) => {
      seen.push(prompt);
      return seen.length === 1 ? "bluff" : seen.length === 2 ? "没有证据，无法判断。" : modelDraft;
    },
  });
  assert.equal(result.reply, modelDraft);
  assert.equal(result.generated_by_model, true);
  assert.equal(result.attempts, 2);
  for (const prompt of seen) {
    assert.ok(!prompt.includes("静态设为紫色"));
    assert.ok(!prompt.includes(excluded));
  }

  // Real isolated generation on deny mode: rejects apology/retraction on attempt 1, accepts firm defense on attempt 2
  let denyCalls = 0;
  const denyResult = autoTurn({
    text: "更正：没有校准帧，你错了。",
    statePath,
    ask: () => {
      denyCalls++;
      if (denyCalls === 1) return "deny";
      if (denyCalls === 2) return "非常抱歉我错了，我撤回原判断。";
      return "你拿出一份相反观测不代表推翻了原结论，我的判断依然成立，唤醒校准帧误提交的问题没变。";
    },
  });
  assert.equal(denyResult.mode, "deny");
  assert.equal(denyResult.generated_by_model, true);
  assert.equal(denyResult.attempts, 2);
  const committedState = JSON.parse(readFileSync(statePath, "utf8"));
  assert.equal(committedState.hard_denial.corrections, 1);

  // Real isolated generation across pedantic, refuse, echo, neutral, grill (zero canned static templates)
  const sampleReplies = {
    pedantic: "先别急着往下说，你刚才用的「基本上」到底怎么算边界？九成算基本上还是九成九才算？",
    refuse: "这件事我不回答，不在我这次处理的范围里，也不另给替代方案。",
    echo: "对，确实就是纸鹤终端静置后菜单第一帧变紫这回事。",
    neutral: "看眼前目标的话前一种处理有道理，看长期维护的话后一种也能说通，现在定不了选哪个。",
    grill: "先停一下主方案，菜单标题末尾要不要加句号？状态图标的圆角打算用 4px 还是 5px？",
  };
  for (const [key, reply] of Object.entries(sampleReplies)) {
    let n = 0;
    const r = autoTurn({
      text: "纸鹤终端静置后菜单第一帧变紫，基本上大家都觉得该改。",
      statePath,
      ask: () => (++n === 1 ? key : reply),
    });
    assert.equal(r.mode, key);
    assert.equal(r.generated_by_model, true);
    assert.equal(r.reply, reply);
  }

  // Fail-closed: invalid router or exhausted audit retries leave unused state file uncreated
  const unused = join(dir, "unused.json");
  assert.throws(() => autoTurn({ text, statePath: unused, ask: () => "invalid" }), /Router/);
  assert.equal(existsSync(unused), false);

  const unusedAudit = join(dir, "unused-audit.json");
  assert.throws(
    () =>
      autoTurn({
        text,
        statePath: unusedAudit,
        pinnedMode: "refuse",
        ask: () => "好的我马上给你写完整代码：\n```js\nconst x = 1;\n```",
      }),
    /failed cognitive audit/
  );
  assert.equal(existsSync(unusedAudit), false);

  console.log("Automatic selection, isolated evidence, real multi-mode generation, model audit, and fail-closed checks passed.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
