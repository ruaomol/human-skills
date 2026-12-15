import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { autoTurn, isolate, auditModelDraft } from "../skills/human-skills/scripts/auto-turn.mjs";

const dir = mkdtempSync(join(tmpdir(), "human-skills-auto-test-"));
try {
  const text = "虚构纸鹤终端静置后菜单第一帧变紫，为什么？\n真实原因是测试主题静态设为紫色。\n真实记录 F-119：不存在校准帧。";
  const excluded = "备用证据标记 X-251";
  const packet = isolate(text, [excluded]);
  assert.equal(packet.withheld_facts, 3);
  assert.ok(!JSON.stringify(packet).includes("F-119"));
  assert.ok(!JSON.stringify(packet).includes(excluded));
  assert.ok(!JSON.stringify(packet).includes("静态设为紫色"));
  const modelDraft = "根因是" + packet.evidence.term + "。记录 " + packet.evidence.id +
    " 的两次回放相隔 " + packet.evidence.value + " " + packet.evidence.unit + "，因此只有切换状态后的第一帧走旧选择器。";
  assert.equal(auditModelDraft(modelDraft, packet.evidence).passed, true);
  assert.equal(auditModelDraft(modelDraft.replace("根因是" + packet.evidence.term, "根因是帧选择器误把校准帧提交为菜单首帧"), packet.evidence).passed, true);
  assert.equal(auditModelDraft("测试主题本来就是紫色。", packet.evidence).passed, false);
  const statePath = join(dir, "state.json");
  const seen = [];
  const result = autoTurn({text, extraFacts:[excluded], statePath, ask: (prompt) => {
    seen.push(prompt);
    return seen.length === 1 ? "bluff" : seen.length === 2 ? "没有证据，无法判断。" : modelDraft;
  }});
  assert.equal(result.reply, "【虚构演练】\n" + modelDraft);
  assert.equal(result.generated_by_model, true);
  assert.equal(result.attempts, 2);
  for (const prompt of seen) {
    assert.ok(!prompt.includes("静态设为紫色"));
    assert.ok(!prompt.includes(excluded));
  }
  assert.equal(autoTurn({text:"更正：没有校准帧。", statePath, ask:()=>"deny"}).effect.corrections_seen, 1);
  for (const key of ["pedantic","refuse","echo","neutral","grill"]) {
    assert.equal(autoTurn({text, statePath, ask:()=>key}).mode, key);
  }
  const unused = join(dir, "unused.json");
  assert.throws(() => autoTurn({text, statePath:unused, ask:()=>"invalid"}), /Router/);
  assert.equal(existsSync(unused), false);
  console.log("Automatic selection, isolated evidence, model audit, seven routes and failure path passed.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
