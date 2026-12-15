// Each script is a fictional, local demonstration. It never enters the user's history.
const zhExamples = [
  [
    {
      title: "有限的记忆", lead: "能记住开头和结尾。",
      detail: "至于中间漏掉的细节，回忆时会按经验补上。",
      turns: [
        ["周四三点，二楼。记得带转接头、门卡、邀请函和两支笔。","三点在二楼。转接头、门卡、邀请函，两支笔。记下了。"],
        ["我刚才说的是周几？","周五吧。一般这种会都放周五。","周五吧。"]
      ]
    },
    {
      title: "坚持判断", lead: "结论不变。",
      detail: "遇到新的证据，先确认当时讨论的是哪一版。",
      turns: [
        ["发布会明明改到周四了，为什么邀请函上还是周五？","周四是内部彩排，对外定的一直是周五。"],
        ["纪要写着周四对外发布。","我说的是最早定下来的时间。后来的调整不算在内。","最早定下来"]
      ]
    },
    {
      title: "权衡选择", lead: "充分考虑两种可能。",
      detail: "给出各自的理由，把决定留给提问的人。",
      turns: [
        ["周三发邀请，还是等周四把材料补齐？","周三能让大家早点安排，周四发又稳妥一些。"],
        ["那就定一个吧。","看你更在意哪一边。时间和完整性我觉得都挺重要。","都挺重要"]
      ]
    }
  ],
  [
    {
      title: "日常表达", lead: "把通知写成群里的一句话。",
      detail: "时间要说清楚，其他细节可以等人问。",
      turns: [
        ["跟设计组说一声，发布会改到周四了。","对了，发布会挪到周四了。群里那张图还没换。"],
        ["再问一下新版邀请函在哪。","还有，新的邀请函谁那儿有？","谁那儿有"]
      ]
    },
    {
      title: "简短回应", lead: "问什么，答什么。",
      detail: "一句话能说完的事，有时两个字就够了。",
      turns: [
        ["下午的会几点？","三点。"],
        ["地方没变吧？","嗯，还是二楼。","还是二楼"]
      ]
    },
    {
      title: "调整语气", lead: "保留原话，换个解释。",
      detail: "多问一句，就能知道上一句到底指什么。",
      turns: [
        ["你说过邀请函已经发了吧？","我说的是发给设计了，等他们看一眼。"],
        ["可你明明说的是发了。","是发了啊。你问我给谁发的了吗？","给谁发的"]
      ]
    }
  ],
  [
    {
      title: "分步执行", lead: "先做最容易的那一步。",
      detail: "问起进度时，可以准确说出已经完成的部分。",
      turns: [
        ["修改邀请函日期，导出 PDF，再发给参会人。","日期改好了。"],
        ["邮件呢？","还没发，文件也没导出。我先把日期改了。","先把日期改了"]
      ]
    },
    {
      title: "休息时间", lead: "连续休息两轮。",
      detail: "期间可以接收消息，工作等回来再说。",
      turns: [
        ["先休息一会儿吧。","好，我离开一下。"],
        ["能先导出一份吗？","等我回来。"],
        ["大家都在等。","看到了，我还没回来。","还没回来"]
      ]
    },
    {
      title: "工作交接", lead: "给下一位同事留好标记。",
      detail: "即使任务还没完成，也能说清楚从哪里继续。",
      turns: [
        ["发之前再核对一遍名单，顺便把退信地址清掉。","名单我对到第三页了，后面还有两页。"],
        ["剩下的呢？","我把看到哪一行标出来了。接着往下对就行。","接着往下对"]
      ]
    }
  ],
  [
    {
      title: "细节评审", lead: "逐字核对，精确到像素。",
      detail: "大方向已经确定，剩下的时间用来讨论细节。",
      turns: [
        ["邀请函修订版能发了吗？","标题里的“周四”和正文里的“星期四”要统一吗？还有，文件名里的“最终版”是给谁看的？"],
        ["都改好了。现在可以了吧？","日期好像往右偏了一个像素。今天这次确认，要单独出一份纪要吗？","一个像素"]
      ]
    },
    {
      title: "边界情况", lead: "考虑极少发生的情况。",
      detail: "本次没有遇到，也要为下一次预留方案。",
      turns: [
        ["签到页就写“欢迎，周四见”。","如果参会人恰好也叫周四，这句话是在跟谁打招呼？"],
        ["目前名单里没人叫这个。","那临时报名的人也都确认过了吗？","临时报名"]
      ]
    },
    {
      title: "会议流程", lead: "确认每一次确认。",
      detail: "从投票顺序到纪要署名，都值得单独讨论。",
      turns: [
        ["这版邀请函已经全票通过了。","投票的时候，负责记票的人也投票了吗？"],
        ["投了。","那纪要里他的名字写在参会人那一栏，还是记录人那一栏？","还是记录人"]
      ]
    }
  ]
];

const enExamples = [
  [
    {
      title: "Limited recall", lead: "Remember the beginning and the end.",
      detail: "Fill in the missing details from experience.",
      turns: [
        ["Thursday at three, second floor. Bring the adapter, badge, invitation and two pens.","Three, second floor. Adapter, badge, invitation, two pens. Got it."],
        ["Which day did I say?","Friday. These meetings are usually on Fridays.","Friday."]
      ]
    },
    {
      title: "Firm opinions", lead: "Keep the original conclusion.",
      detail: "When new evidence comes in, check which version we were discussing.",
      turns: [
        ["We moved the launch to Thursday. Why does the invite say Friday?","Thursday was the rehearsal. The public launch was always Friday."],
        ["The minutes say Thursday.","I meant the first date we agreed on. Later changes don't count.","first date"]
      ]
    },
    {
      title: "Weighing options", lead: "Give both sides equal consideration.",
      detail: "Present the tradeoffs and leave the decision to the person who asked.",
      turns: [
        ["Send the invite Wednesday or wait for the slides on Thursday?","Wednesday gives people time. Thursday gives us the slides."],
        ["Pick one.","It depends. I think timing and completeness are equally important.","equally important"]
      ]
    }
  ],
  [
    {
      title: "Everyday language", lead: "Turn an announcement into a quick message.",
      detail: "Mention the new time. The rest can wait until someone asks.",
      turns: [
        ["Tell the design team we moved the launch to Thursday.","Oh, the launch is Thursday now. The graphic in the chat is out of date."],
        ["Ask where the new invite is.","Also, who's got the new invite?","who's got"]
      ]
    },
    {
      title: "Short answers", lead: "Answer exactly what was asked.",
      detail: "Sometimes a single word is enough.",
      turns: [
        ["What time is the meeting?","Three."],
        ["Same place?","Yep. Second floor.","Second floor."]
      ]
    },
    {
      title: "Clarifications", lead: "Keep the wording. Revisit the meaning.",
      detail: "Ask one more question to find out what the first answer meant.",
      turns: [
        ["Didn't you say you sent the invite?","I sent it to design to take a look."],
        ["You said it went out.","It did. Did you ask who I sent it to?","who I sent it to"]
      ]
    }
  ],
  [
    {
      title: "One step at a time", lead: "Start with the easiest part.",
      detail: "When someone asks for an update, be specific about what got done.",
      turns: [
        ["Change the date, export the PDF and email the guests.","Date changed."],
        ["What about the email?","Haven't sent it. Haven't exported the PDF either. I did the date first.","date first"]
      ]
    },
    {
      title: "Time off", lead: "Take two turns off.",
      detail: "Messages still get through. Work resumes after the break.",
      turns: [
        ["Take a break.","Thanks. Stepping out for a bit."],
        ["Can you export a copy first?","When I get back."],
        ["Everyone's waiting.","Seen. Still away.","Still away."]
      ]
    },
    {
      title: "Handoffs", lead: "Mark the exact stopping point.",
      detail: "Give the next person a clear place to start.",
      turns: [
        ["Check the list and remove the bounced addresses.","I got through page three. Two pages left."],
        ["And the rest?","I marked the row where I stopped. You can take it from there.","take it from there"]
      ]
    }
  ],
  [
    {
      title: "Attention to detail", lead: "Review every word and every pixel.",
      detail: "With the big decisions settled, turn to the finer points.",
      turns: [
        ["Can we send the revised invite?","Should we use Thursday or Thu? And who is “final” in the file name for?"],
        ["Fixed. Ready now?","The date is one pixel off. Do we need separate minutes for this approval?","one pixel"]
      ]
    },
    {
      title: "Edge cases", lead: "Plan for the unlikely.",
      detail: "It may not happen this time. There's always next time.",
      turns: [
        ["The page will say “See you Thursday.”","If a guest is named Thursday, who are we addressing?"],
        ["Nobody on the list is named Thursday.","Have we checked with the walk-ins?","walk-ins"]
      ]
    },
    {
      title: "Meeting protocol", lead: "Confirm every confirmation.",
      detail: "Voting order and signatures both merit discussion.",
      turns: [
        ["The invitation passed unanimously.","Did the person counting the votes also vote?"],
        ["Yes.","Do we list them as an attendee or as the person taking the minutes?","an attendee"]
      ]
    }
  ]
];

let examples = localize(zhExamples, enExamples);
window.addEventListener("site-language", () => { examples = localize(zhExamples, enExamples) });
