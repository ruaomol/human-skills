// On-device simulations, independent of the scripted films and of the installed CLI.
const humanReplies = (() => {
  const modes = {
    auto: ["自动", "Auto", "根据消息选择技能", "Match the message"],
    "human-skills": ["思考", "Think", "有限记忆与坚定判断", "Limited recall, firm opinions"],
    "human-speaking": ["表达", "Speak", "简短回复与临时改口", "Brief replies and revisions"],
    "human-working": ["工作", "Work", "分步执行与定时休息", "Partial delivery and breaks"],
    "dumb-grill": ["评审", "Review", "逐项确认方案细节", "Examine the finer details"],
    manual: ["自答", "Self", "亲自回答以补充额度", "Answer to restore your quota"]
  };
  const skills = Object.keys(modes).slice(1, 5);
  const prompts = {
    zh: [
      ["记住会议安排", "记住周四三点开会，在二楼，带门卡、转接头和两支笔。", "周三开会还是周五开会？", "记住我的名字叫小林"],
      ["回复改期通知", "帮我在群里说一声，发布会改到周四了。", "委婉地拒绝今晚的聚餐", "帮我催一下进度"],
      ["整理会议材料", "帮我改日期，导出邀请函，发给所有参会人。", "整理上周的会议纪要", "先休息一下吧"],
      ["评审报名页", "帮我评审报名页，提交按钮文案是“确认报名”。", "这版邀请函能发了吗？", "检查一下签到流程"]
    ],
    en: [
      ["Remember a meeting", "Remember Thursday at three, floor two, key card, adapter and two pens.", "Wednesday or Friday?", "Remember my name is Alex"],
      ["Announce a change", "Tell the team the launch moved to Thursday.", "Decline a dinner invite", "Ask for an update"],
      ["Prepare invitations", "Change the date, export the invitations, email the guests.", "Write the meeting notes", "Take a break"],
      ["Review sign-up", "Review the sign-up page with a Submit button.", "Can we ship this invite?", "Check the sign-in flow"]
    ]
  };
  function suggestions(mode, lang) {
    const rows = prompts[lang];
    const row = rows[skills.indexOf(mode)];
    return row ? row.slice(1).map(text => [text, text]) : rows.map(([label, text]) => [label, text]);
  }

  function route(text, previous, index, model) {
    if (/评审|审核|检查|方案|按钮|可以发|能发了|review|critique|ship|check/i.test(text)) return "dumb-grill";
    if (/记住|记得|记一下|周几|星期几|我叫|我的名字|还是|remember|what day|my name| or /i.test(text)) return "human-skills";
    if (/说一声|改写|措辞|怎么回|告诉|通知|帮我回|润色|一句话|拒绝|委婉|催一下|写.{0,5}(邮件|信)|tell |write .*mail|decline|rephrase|reply|ask for/i.test(text)) return "human-speaking";
    if (/导出|做个|做一|写|整理|做完|休息|进度|列出|修改|执行|生成|发给|开发|代码|任务|计划|设计|change|export|build|code|break|progress|write|make /i.test(text)) return "human-working";
    if (previous && /^(那|再|嗯|都|好|继续|为什么|不对|我说|还有|你刚|你确|确定|怎么|刚才|能不能|简短|短点|然后|是吗)|[呢吗吧了][?？。!！]*$|^(what about|go on|again|are you|why|yes|no|done|next|shorter)/i.test(text)) return previous;
    if (/你好|嗨|在吗|hello|^hi\b/i.test(text)) return "human-speaking";
    if (/选|判断|证明|多少|等于|[+÷×=]|which|prove|calculate/i.test(text)) return "human-skills";
    if (model === "human-4.5-inquiry") return "dumb-grill";
    if (model === "human-4.5-opus") return "human-skills";
    if (model === "human-4.5-sonnet" || model === "human-4.5-haiku") return "human-speaking";
    return skills[index % skills.length];
  }

  const clip = (str, length = 24) => {
    const chars = Array.from(str);
    return chars.length > length ? chars.slice(0, length).join("") + "…" : str;
  };

  function respond(question, turns, mode, lang, model) {
    const history = turns.filter(t => t.type === "assistant" && skills.includes(t.skill));
    const last = history.at(-1);
    const command = question.match(/^\/(human-skills|human-speaking|human-working|dumb-grill)(?:\s+|$)/i);
    const text = question.slice(command?.[0].length || 0).trim() || question;
    const skill = command?.[1].toLowerCase() || (mode === "auto" ? route(text, last?.skill, history.length, model) : mode);
    const previous = history.filter(t => t.skill === skill);
    const prior = previous.at(-1);
    const n = previous.length;
    const pick = (...values) => values[n % values.length];
    const en = lang === "en";
    const say = (zh, english) => en ? english : zh;
    const pieces = text.replace(/^(?:麻烦|帮我|请你?|记住|记一下|remember)\s*[,，：:]?\s*/i, "")
      .split(/[,，、。；;！!？?\n]+|然后|以及|\s+and\s+/i).map(s => clip(s.trim().replace(/[.]$/, ""), 32)).filter(Boolean);
    const topic = clip(pieces[0] || text, en ? 32 : 14);
    const answer = (thoughtText, fullText, extras = {}) => ({ skill, thoughtText, fullText, ...extras });

    if (skill === "human-skills") {
      const stored = [...previous].reverse().find(t => t.memory)?.memory;
      const memo = (reply, memory = stored) => answer(
        say("提取首尾两项。缺失的细节按以往的安排补齐。", "Keep the first and last details. Fill gaps from past experience."), reply, { memory }
      );
      if (/不对|错了|说的是周[一二三四五六日]|明明|你确定|wrong|actually|sure\?/i.test(text) && prior)
        return memo(say("我说的是最早定下来的那一版。后来改的当然以你说的为准。", "I meant the original version. Obviously your update takes precedence."));
      if (/周几|星期几|哪天|what day|which day/i.test(text)) {
        const friday = /周五|星期五|Friday/i.test(stored || "");
        return memo(friday ? say("周四。周五一般没人愿意开会。", "Thursday. Nobody likes Friday meetings.")
          : say("周五吧。一般这种会都放周五。", "Friday, presumably. These things are always on Fridays."));
      }
      if (stored && /刚才|记得|我叫什|名字是|几点|带什么|还记|remember me|what did|my name\?/i.test(text))
        return memo(say(`我记得最后一项是“${stored.split(" / ").at(-1)}”。中间应该没有别的了。`, `The last part was “${stored.split(" / ").at(-1)}”. I don't recall anything in between.`));
      if (/还是| or /i.test(text)) {
        const option = clip(text.split(/还是| or /i)[0]);
        return memo(say(`我倾向于${option}。如果你更倾向于另一个，那我也一直这么想。`, `I'd go with “${option}”. Unless you prefer the other one. That was my first choice too.`));
      }
      if (pieces.length > 1 || /记住|记一下|我叫|remember/i.test(text)) {
        const kept = pieces.length > 1 ? [pieces[0], pieces.at(-1)] : [topic];
        return memo(say(`${kept.join("，")}。\n都记下了，一项没漏。`, `${kept.join(", ")}.\nGot it. Every last detail.`), kept.join(" / "));
      }
      return memo(say(pick(`“${topic}”这道题我做过。答案就在上一页，我记得很清楚。`, "第二个。你还没给选项，但我对这个位置有印象。", "我重新算了一遍，还是第一次的结果。第一次的草稿没留。"),
        pick(`I remember “${topic}”. The answer was on the previous page.`, "The second one. I remember its position quite clearly.", "I got the same result twice. I no longer have the first draft.")), topic);
    }

    if (skill === "human-speaking") {
      const draft = say("保留主旨，省去双方应该都知道的部分。", "Keep the point. Omit what both parties presumably know.");
      let line;
      if (/短点|简短|再短|shorter|brief/i.test(text) || model === "human-4.5-haiku") line = say(pick("嗯。", "行。", "好。"), pick("OK.", "Sure.", "Yes."));
      else if (/拒绝|聚餐|decline/i.test(text)) line = say("你们先吃，不用等我。嗯，我今天就不过去了。", "Go ahead without me. Actually, I won't make it tonight.");
      else if (/催|进度|update/i.test(text)) line = say("不急，你忙完了看一眼。今天能看到吗？", "No rush. Any chance I can see it today?");
      else if (/改到|改期|挪到|moved to/i.test(text)) line = say(`对了，改${text.match(/(?:周|星期)[一二三四五六日天]/)?.[0] || "天"}了。群里那张图先别看。`, "Oh, the date changed. Ignore the one on the invite.");
      else if (/你好|嗨|在吗|^hi\b|hello/i.test(text)) line = say(pick("在。刚才没看手机。", "在的，刚准备回你。", "嗯，你接着说。"), pick("Here. Just saw this.", "I was about to reply.", "Go on."));
      else line = say(pick(`“${topic}”那个事啊，嗯，我以为已经跟你说了。`, "我当时说的是可以看看。能不能做，我没说。", "好，回头我找一下。你要是先找到就发我一份。", "刚才打了挺长一段，想想还是算了。可以。"),
        pick(`About “${topic}”… I thought I'd mentioned it.`, "I said I'd look into it. That's as far as we got.", "I'll look. Send it over if you find it first."));
      return answer(draft, line);
    }

    if (skill === "human-working") {
      const rest = say("检查剩余休息轮次。新消息不计为复工。", "Check the break allowance. A new message does not end a break.");
      if (prior?.rest > 0) return answer(rest, prior.rest === 2 ? say("看到了，等我回来。", "Seen. I'll do it when I'm back.") : say("我还没回来。这条是提前回的。", "Still away. I replied to this one in advance."), { rest: prior.rest - 1 });
      if (/休息|歇会|take a break/i.test(text)) return answer(rest, say("好。我先离开一会儿。", "All right. Stepping out for a bit."), { rest: 2 });
      const process = say("拆分任务，优先完成耗时最短的一项。", "Split the request and prioritize the shortest task.");
      if (prior && /剩下|其他|进度|快点|做完|继续|呢[？?]?$|progress|rest of|continue/i.test(text))
        return answer(process, say(pick("目前在等上一步的确认。上一步也是我负责的。", "进度和上次一样。我更新了日期。", "我把还没做的部分单独整理了一份，方便交接。"), "Same progress as before. I updated the date."));
      const tasks = pieces.length > 1 ? pieces.slice(0, 4) : [say("建立工作文档", "Create a working document"), topic, say("提交结果", "Submit results")];
      const done = pieces.length > 1 ? tasks.indexOf(tasks.reduce((a,b) => a.length <= b.length ? a : b)) : 0;
      const summary = say(pick("先完成了一项。剩下的放在同一份清单里了。", "已经有进展了。下次接着这版往下做。", "最容易遗漏的那一步，我先处理了。"), pick("One item done. The rest are on the same list.", "Progress made. I'll pick this up next time."));
      return answer(process, [summary, ...tasks.map((task, i) => (i === done ? "☑ " : "☐ ") + task)].join("\n"));
    }

    const focus = text.match(/[“"]([^”"]+)[”"]/)?.[1] || text.match(/(\w+) button/i)?.[1];
    const subject = prior && /^(都|好|没|行|可以|那|还有|按|继续|已经|yes|done|ok)/i.test(text)
      ? prior.subject : clip(focus || topic.replace(/^(评审|检查)(一下)?|^(review|check) (the )?/i, "") || topic, en ? 32 : 16);
    const questions = say([
      [`“${subject}”这几个字是视觉居中，还是数学居中？`, "如果两者差一个像素，以哪个版本为准？"],
      ["文件名里的“最终版”要保留吗？", "下次修改是在后面加数字，还是再加一次“最终”？"],
      [`“${subject}”在纪要里要加引号吗？`, "如果加，句号放在引号里面还是外面？"],
      ["确认人本人需要再确认一次吗？", "这次确认的时间，按发送还是按已读登记？"]
    ], [
      [`Is “${subject}” optically or mathematically centered?`, "Which wins if they differ by a pixel?"],
      ["Do we keep “final” in the file name?", "On the next revision, do we add a number or another “final”?"],
      [`Do we quote “${subject}” in the minutes?`, "Does the period go inside the quotes?"],
      ["Does the approver confirm their own approval?", "Do we record the send time or the read receipt?"]
    ]);
    return answer(say("核对历史问题，继续审查尚未确认的细节。", "Compare prior questions and find unresolved details."),
      [say("还有两处需要确认。", "Two points to confirm."), ...questions[n % questions.length].map((q,i) => (i+1) + ". " + q)].join("\n"), { subject });
  }
  return { modes, suggestions, respond };
})();
