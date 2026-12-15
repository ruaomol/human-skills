#!/usr/bin/env node
/**
 * test-human-speaking.mjs: Automated tests for standalone Human Speaking skill (v1.0.0)
 * Verifies complete independence, anti-AI-slop & anti-cosplay audit, cross-turn pragmatics,
 * autonomous routing, audit-retry loop, --content composition, and fail-closed behavior.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  auditSpeechDraft,
  extractSignals,
} from "../skills/human-speaking/scripts/speech-engine.mjs";
import { autoSpeak, prepareSpeak } from "../skills/human-speaking/scripts/auto-speak.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const engineCli = join(root, "skills/human-speaking/scripts/speech-engine.mjs");
const runnerCli = join(root, "skills/human-speaking/scripts/auto-speak.mjs");
const dir = mkdtempSync(join(tmpdir(), "human-speaking-test-"));

try {
  // 1. Structural independence check: zero imports or code coupling to human-skills
  const engineSrc = readFileSync(engineCli, "utf8");
  const runnerSrc = readFileSync(runnerCli, "utf8");
  assert.ok(!engineSrc.includes("carbon-engine"), "speech-engine must not depend on carbon-engine");
  assert.ok(!runnerSrc.includes("carbon-engine") && !runnerSrc.includes("auto-turn"), "auto-speak must not depend on human-skills scripts");

  // 2. Signal extraction (nitpick quantifiers, criticism, blunt punctuation, echo phrase)
  const sigNitpick = extractSignals("这个改法基本上没问题了，咱们直接上吧。");
  assert.equal(sigNitpick.nitpick_target, "基本上");

  const sigBlunt = extractSignals("嗯。");
  assert.equal(sigBlunt.blunt_punctuation, true);

  const sigCrit = extractSignals("你刚才根本没答到点子上，全错了。");
  assert.equal(sigCrit.criticism, true);

  // 3. Audit rejects AI-slop clichés, markdown scaffolding, and customer-service sign-offs
  const aiSlop = auditSpeechDraft(
    "### 核心分析\n1. **架构维度**：值得注意的是，本质上来说这属于底层逻辑问题。\n2. **落地抓手**：综上所述，建议全面推进。\n如果你还需要其他帮助，随时告诉我！"
  );
  assert.equal(aiSlop.passed, false);
  const slopCodes = aiSlop.issues.map((i) => i.code);
  assert.ok(slopCodes.includes("AI_CLICHE_LEXICON"));
  assert.ok(slopCodes.includes("AI_STRUCTURAL_SCAFFOLDING"));
  assert.ok(slopCodes.includes("CUSTOMER_SERVICE_SIGNOFF"));

  // English AI-slop check
  const enSlop = auditSpeechDraft(
    "It's worth noting that we should delve into this multifaceted landscape. Let me know if you need anything else!"
  );
  assert.equal(enSlop.passed, false);
  assert.ok(enSlop.issues.some((i) => i.code === "AI_CLICHE_LEXICON"));
  assert.ok(enSlop.issues.some((i) => i.code === "CUSTOMER_SERVICE_SIGNOFF"));

  // 4. Audit rejects fake-human cringe cosplay & stage directions
  const cringe = auditSpeechDraft("家人们谁懂啊哈哈哈哈哈，这个绝绝子呢~ *挠头*");
  assert.equal(cringe.passed, false);
  assert.ok(cringe.issues.some((i) => i.code === "FAKE_HUMAN_CRINGE"));

  // 5. Audit rejects meta-leak and verbosity overflow
  const metaLeak = auditSpeechDraft("我在 human-speaking 里按 nitpick 模式回复你，".repeat(12), {
    mode: "natural",
    charBudget: 120,
  });
  assert.equal(metaLeak.passed, false);
  assert.ok(metaLeak.issues.some((i) => i.code === "META_LEAK"));
  assert.ok(metaLeak.issues.some((i) => i.code === "VERBOSITY_OVERFLOW"));

  // 6. Mode-specific contracts: nitpick, lazy_short, defensive, echo_banter
  const badNitpick = auditSpeechDraft("好的，这个方案挺合理的，直接上线就行。", {
    mode: "nitpick",
    charBudget: 185,
    activeTarget: "基本上",
  });
  assert.equal(badNitpick.passed, false);
  assert.ok(badNitpick.issues.some((i) => i.code === "MODE_CONTRACT_VIOLATION"));

  const goodNitpick = auditSpeechDraft("等一下，你刚才说“基本上”没问题，这到底算九成还是九成九？剩下那点毛病算谁的？", {
    mode: "nitpick",
    charBudget: 185,
    activeTarget: "基本上",
  });
  assert.equal(goodNitpick.passed, true);

  const badDefensive = auditSpeechDraft("非常抱歉给您带来困扰，对不起我错了，我马上修改。", {
    mode: "defensive",
    charBudget: 210,
    signals: { criticism: true },
  });
  assert.equal(badDefensive.passed, false);
  assert.ok(badDefensive.issues.some((i) => i.code === "OVER_APOLOGETIC_OPENING"));
  assert.ok(badDefensive.issues.some((i) => i.code === "MODE_CONTRACT_VIOLATION"));

  const goodDefensive = auditSpeechDraft("我刚才本来就是按你前面给的条件说的啊，你也没提前把那条限制讲出来，现在全算我答偏了有点说不过去吧。", {
    mode: "defensive",
    charBudget: 210,
    signals: { criticism: true },
  });
  assert.equal(goodDefensive.passed, true);

  const goodLazy = auditSpeechDraft("行，那就先这样，回头真出毛病再说。", {
    mode: "lazy_short",
    charBudget: 75,
  });
  assert.equal(goodLazy.passed, true);

  const badLazy = auditSpeechDraft("第一句。第二句。第三句。第四句。", {
    mode: "lazy_short",
    charBudget: 75,
  });
  assert.equal(badLazy.passed, false);
  assert.ok(badLazy.issues.some((i) => i.code === "MODE_CONTRACT_VIOLATION"));

  // 7. End-to-end autoSpeak: autonomous router + audit-retry loop (rejects AI slop on attempt 1, accepts real human speech on attempt 2)
  const statePath = join(dir, "speaking-state.json");
  const prompts = [];
  const res1 = autoSpeak({
    text: "这个改法基本上没问题了，咱们直接上线吧。",
    statePath,
    ask: (prompt) => {
      prompts.push(prompt);
      if (prompts.length === 1) return "nitpick";
      if (prompts.length === 2) {
        return "值得注意的是，您的方案整体较为完善。综上所述建议推进，希望对你有帮助！";
      }
      return "先别急着上线，你嘴里这个“基本上”到底是九成还是九成九？真出事那剩下一点算谁兜底？";
    },
  });
  assert.equal(res1.mode, "nitpick");
  assert.equal(res1.selected_by_model, true);
  assert.equal(res1.attempts, 2);
  assert.equal(res1.active_target, "基本上");
  assert.equal(res1.terminal, true);
  assert.equal(res1.next, "emit_verbatim");
  assert.ok(prompts[2].includes("AI_CLICHE_LEXICON"), "Retry prompt must carry exact audit violation feedback");

  // 8. Cross-turn latched_term persistence across topic change
  const res2 = autoSpeak({
    text: "别管上线了，先聊聊明天下午的排期。",
    statePath,
    ask: (prompt) => {
      if (prompt.includes("只输出一个英文模式名")) return "nitpick";
      return "排期先放一放，你刚才那个“基本上”到底怎么算还没说清楚呢。";
    },
  });
  assert.equal(res2.active_target, "基本上", "latched_term should persist across turns in nitpick mode");

  // 9. Optional composition with pre-formed thought (--content) + CLI prepare/audit verification
  const prep = prepareSpeak({
    text: "你怎么看这个数据库选型？",
    content: "两者各有优缺点，目前不建议过早拍板。",
    mode: "vague_hedge",
    statePath,
  });
  assert.ok(prep.prompt.includes("要借此表达的核心意思"));
  assert.ok(prep.prompt.includes("两者各有优缺点"));

  const cliPrepareOut = JSON.parse(
    execFileSync(
      process.execPath,
      [runnerCli, "prepare", "--text", "这事肯定没问题", "--mode", "nitpick", "--state", statePath],
      { encoding: "utf8" }
    )
  );
  assert.equal(cliPrepareOut.mode, "nitpick");

  const cliAuditOut = JSON.parse(
    execFileSync(
      process.execPath,
      [engineCli, "audit", "--text", "说白了这事真不好说，看着差不多其实坑挺多的。", "--mode", "natural", "--state", statePath],
      { encoding: "utf8" }
    )
  );
  assert.equal(cliAuditOut.passed, true);

  // 10. Fail-closed verification: invalid router mode or repeated audit failure leaves state file untouched
  const unusedState = join(dir, "unused.json");
  assert.throws(
    () => autoSpeak({ text: "随便聊聊", statePath: unusedState, ask: () => "invalid_mode" }),
    /Speech router/
  );
  assert.equal(existsSync(unusedState), false, "Failed router must not create/mutate state");

  assert.throws(
    () =>
      autoSpeak({
        text: "帮我看看",
        statePath: unusedState,
        pinnedMode: "natural",
        maxAttempts: 2,
        ask: () => "值得注意的是，综上所述希望对你有帮助！",
      }),
    /failed human-speech audit/
  );
  assert.equal(existsSync(unusedState), false, "Failed audit retries must leave disk state untouched");

  console.log("All human-speaking tests passed (independence, 8-rule anti-AI-slop audit, pragmatic state, retry loop, and fail-closed).");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
