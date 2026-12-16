"use strict";
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function translatePage() {
  for (const [key, attribute] of [["en", null], ["en-label", "aria-label"], ["en-title", "title"]]) {
    for (const element of all("[data-" + key + "]")) {
      const original = "data-" + key.replace("en", "zh");
      if (!element.hasAttribute(original)) {
        element.setAttribute(original, attribute ? element.getAttribute(attribute) : element.textContent);
      }
      const value = localize(element.getAttribute(original), element.getAttribute("data-" + key));
      if (attribute) element.setAttribute(attribute, value);
      else element.textContent = value;
    }
  }
  const button = $("#language");
  button.lang = localize("en", "zh-Hans");
  button.setAttribute("aria-label", localize("Switch to English", "切换到中文"));
  button.querySelector("span").textContent = localize("EN", "中文");
  document.title = "Human Skills · " + localize("让 AI 像人一样思考", "Let AI think like a human");
  $(".install .text-link").href = "https://github.com/ruaomol/human-skills/blob/main/" + localize("README.zh-CN.md", "README.md");
}
translatePage();
window.addEventListener("site-language", translatePage);
$("#language").onclick = () => setLanguage(localize("en", "zh"));

function mountFilm() {
  const link = $(".watch");
  const dialog = $("#film");
  const video = dialog.querySelector("video");
  const error = dialog.querySelector("p");
  const preview = link.querySelector("video");
  const hover = matchMedia("(hover: hover)");
  let visible = false;
  function updatePreview() {
    const inspecting = link.matches(":focus-visible") || (hover.matches && link.matches(":hover"));
    if (!visible || dialog.open || document.hidden || reduced.matches || navigator.connection?.saveData || inspecting) {
      preview.pause();
    } else {
      // If autoplay is blocked, the poster remains a link to the full film.
      preview.play().catch(() => {});
    }
  }
  for (const event of ["mouseenter", "mouseleave", "focus", "blur"]) {
    link.addEventListener(event, updatePreview);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePreview();
  }).observe(preview);
  document.addEventListener("visibilitychange", updatePreview);
  reduced.addEventListener("change", updatePreview);

  if (!dialog.showModal || !video.canPlayType("video/mp4")) return;

  // The two videos share an aspect ratio. Expand from the preview's actual position.
  function previewTransform() {
    const from = link.getBoundingClientRect();
    const to = dialog.getBoundingClientRect();
    const x = from.left - to.left + (from.width - to.width) / 2;
    const y = from.top - to.top + (from.height - to.height) / 2;
    return `translate(${x}px,${y}px) scale(${from.width / to.width})`;
  }

  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    error.hidden = true;
    video.hidden = false;
    dialog.showModal();
    updatePreview();
    if (!reduced.matches) {
      dialog.animate([{ transform: previewTransform() }, { transform: "none" }],
        { duration: 420, easing: "cubic-bezier(.2,.75,.2,1)" });
    }
    video.src = link.href;
    video.textTracks[0].mode = localize("disabled", "showing");
    // Native controls stay available if the browser requires another tap.
    video.play().catch(() => {});
  });
  video.addEventListener("error", () => {
    video.hidden = true;
    error.hidden = false;
  });
  function closeFilm() {
    if (dialog.classList.contains("closing")) return;
    video.pause();
    if (reduced.matches || video.hidden) return dialog.close();
    dialog.classList.add("closing");
    dialog.animate([{ transform: "none" }, { transform: previewTransform(), opacity: 0 }],
      { duration: 240, easing: "cubic-bezier(.4,0,.2,1)" }).onfinish = () => dialog.close();
  }
  $(".film-close").onclick = closeFilm;
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeFilm();
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeFilm();
  });
  dialog.addEventListener("close", () => {
    dialog.classList.remove("closing");
    video.pause();
    video.removeAttribute("src");
    video.load();
    link.focus({ preventScroll: true });
    updatePreview();
  });
}
mountFilm();

function enter(element, delay = 0) {
  if (reduced.matches) return;
  element.animate(
    [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
    { duration: 750, delay, easing: "cubic-bezier(.215,.61,.355,1)", fill: "backwards" }
  );
}

function select(buttons, index) {
  buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === index));
}

function chooseWithArrows(buttons, choose) {
  buttons.forEach((button, i) => {
    button.onclick = () => choose(i);
    button.onkeydown = event => {
      const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!offset) return;
      event.preventDefault();
      const target = (i + offset + buttons.length) % buttons.length;
      buttons[target].focus({ preventScroll: true });
      choose(target);
    };
  });
}
// One player per chapter. The chat renderer runs in a separate, non-persistent session.
function mountDemo(chapter, index) {
  const topics = chapter.querySelector(".topics");
  const frame = chapter.querySelector("iframe");
  const transcript = document.createElement("div");
  transcript.className = "transcript-alt";
  frame.after(transcript);
  const control = chapter.querySelector(".control");
  const screen = chapter.querySelector(".screen");
  let active = 0;
  let visible = false;
  let paused = false;
  let ended = false;
  const send = (restart = false) => {
    const playing = visible && !document.hidden && !paused && !ended;
    frame.contentWindow?.postMessage({ active, playing, restart, lang }, location.protocol === "file:" ? "*" : location.origin);
    control.setAttribute("aria-label", ended ? localize("重新播放","Replay") : paused ? localize("播放演示","Play") : localize("暂停演示","Pause"));
    control.querySelector("use").setAttribute("href", ended ? "#repeat" : paused ? "#play" : "#pause");
  };
  const panels = examples[index].map((_, i) => {
    const panel = document.createElement("div");
    const id = chapter.id + "-" + i;
    panel.className = "topic";
    panel.innerHTML = `<h3><button aria-controls="${id}"></button></h3>
      <div id="${id}" class="explanation"><div><strong></strong><p></p></div></div>`;
    topics.append(panel);
    return panel;
  });
  const choose = (i, reset = true) => {
    active = i;
    transcript.textContent = examples[index][i].turns.map(([q, a]) => localize("提问　", "You. ") + q + localize("　回答　"," Human. ") + a).join("　");
    if (reset) ended = paused = false;
    panels.forEach((panel, n) => {
      const {title, lead, detail} = examples[index][n];
      panel.querySelector("button").textContent = title;
      panel.querySelector("strong").textContent = lead;
      panel.querySelector("p").textContent = detail;
      panel.classList.toggle("active", n === i);
      panel.querySelector("button").setAttribute("aria-expanded", n === i);
      panel.querySelector(".explanation").setAttribute("aria-hidden", n !== i);
    });
    send(reset);
  };
  chooseWithArrows(panels.map(panel => panel.querySelector("button")), choose);
  choose(0);
  window.addEventListener("site-language", () => choose(active, false));
  control.onclick = () => {
    if (ended) return choose(active);
    paused = !paused;
    send();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .28;
    send();
  }, { threshold: .28 }).observe(screen);
  window.addEventListener("message", e => {
    if (e.source !== frame.contentWindow) return;
    if (e.data === "ready") send(true);
    if (e.data === "ended") { ended = true; send() }
  });
  document.addEventListener("visibilitychange", () => send());
  reduced.addEventListener("change", () => choose(active));
}
all(".chapter").forEach(mountDemo);

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    [...entry.target.children].forEach((element, i) => enter(element, i * 120));
    reveal.unobserve(entry.target);
  }
}, { rootMargin: "0px 0px -6%" });
all(".reveal, .intro, .topics").forEach(element => reveal.observe(element));

const mast = $(".mast");
const burger = $(".burger");
const anchors = all("nav a[href^='#']");
const sections = anchors.map(link => $(link.hash));
function setMenu(open) {
  mast.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? localize("关闭菜单", "Close menu") : localize("打开菜单","Open menu"));
}
setMenu(false);
burger.onclick = () => setMenu(!mast.classList.contains("open"));
mast.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false) });
document.addEventListener("pointerdown", e => { if (!mast.contains(e.target)) setMenu(false) });
document.addEventListener("focusin", e => { if (!mast.contains(e.target)) setMenu(false) });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && mast.classList.contains("open")) {
    setMenu(false);
    burger.focus();
  }
});
matchMedia("(max-width: 860px)").addEventListener("change", () => setMenu(false));

const scenes = all(".screen");
function updateNavigation() {
  mast.classList.toggle("solid", scrollY > 48);
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= 150);
  anchors.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  for (const scene of scenes) {
    const { top, height } = scene.getBoundingClientRect();
    if (top > innerHeight || top + height < 0) continue;
    const progress = Math.min(1, (innerHeight - top) / Math.min(innerHeight * .7, height * 1.45));
    scene.style.setProperty("--zoom", .89 + progress * .11);
  }
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();

const hosts = all(".hosts button");
const command = $(".command code");
const statusText = $(".note [role=status]");
const commands = [command.textContent, ...["codex", "claude", "copilot"].map(cli =>
  cli + " plugin marketplace add ruaomol/human-skills\n" + cli + " plugin " +
  (cli === "codex" ? "add" : "install") + " human-skills@ruaomol"
)];
let reset;
function notify(message = "", success = false) {
  clearTimeout(reset);
  statusText.textContent = message;
  $(".command button use").setAttribute("href", success ? "#check" : "#copy");
  if (message) reset = setTimeout(() => notify(), 2500);
}
chooseWithArrows(hosts, index => {
  select(hosts, index);
  command.textContent = commands[index];
  notify();
  enter(command);
});
$(".command button").onclick = async () => {
  try {
    await navigator.clipboard.writeText(command.textContent);
    notify(localize("已复制", "Copied"), true);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(command);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    if (document.execCommand("copy")) {
      selection.removeAllRanges();
      notify(localize("已复制", "Copied"), true);
    } else notify(localize("已选中，请手动复制","Selected. Copy manually."));
  }
};

// Each pair uses its own input as denominator. The rules run separately, so there is no combined score.
function mountBenchmarks() {
  const benchmarks = [
    {"memory":[6,2],"length":[180,75],"work":[6,1],"review":[6,0]},
    {"memory":[8,2],"length":[240,75],"work":[8,1],"review":[8,0]},
    {"memory":[12,2],"length":[360,75],"work":[12,1],"review":[12,0]}
  ];
  const metrics = () => localize([
    ["memory", "完整记忆", "项"],
    ["length", "回复篇幅", "字"],
    ["work", "任务覆盖", "项"],
    ["review", "评审放行", "份"]
  ], [
    ["memory", "Recall", "items"],
    ["length", "Length", "chars"],
    ["work", "Coverage", "tasks"],
    ["review", "Approval", "drafts"]
  ]);
  const plot = $(".plot");
  const loads = benchmarks.map(() => {
    const button = document.createElement("button");
    $(".loads").append(button);
    return button;
  });
  const groups = metrics().map(() => {
    const group = document.createElement("div");
    group.className = "metric";
    group.setAttribute("role", "listitem");
    group.innerHTML = `<div class="pair" aria-hidden="true">
      <div class="baseline"><span>100%</span></div>
      <div class="measured"><span></span></div>
    </div><div class="axis-label"><span></span><small></small></div>`;
    plot.append(group);
    return group;
  });
  const choose = index => {
    const row = benchmarks[index];
    select(loads, index);
    const drop = Number((100 * (1 - row.work[1] / row.work[0])).toFixed(1));
    $(".bench-head p").innerHTML = localize(
      `<span>${row.work[0]} 项需求，${row.work[1]} 项进入执行清单。</span><strong>任务覆盖率下降 ${drop}%。</strong>`,
      `<span>${row.work[1]} of ${row.work[0]} tasks made the list.</span> <strong>Coverage fell by ${drop}%.</strong>`
    );
    loads.forEach((btn,i) => { btn.textContent = benchmarks[i].memory[0] + localize(" 项需求", " tasks") });
    metrics().forEach(([key, label, unit], i) => {
      const group = groups[i];
      group.querySelector(".axis-label span").textContent = label;
      const [before, after] = row[key];
      const ratio = 100 * after / before;
      const score = Number(ratio.toFixed(1)) + "%";
      const count = after + " / " + before + " " + unit;
      group.setAttribute("aria-label", localize(`${label}，原始要求 ${before} ${unit}，启用后保留 ${after} ${unit}，占 ${score}`, `${label}, ${after} out of ${before} ${unit} retained, ${score}`));
      group.style.setProperty("--score", ratio + "%");
      group.querySelector(".measured span").textContent = score;
      group.querySelector("small").textContent = count;
    });
  };
  chooseWithArrows(loads, choose);
  choose(1);
  window.addEventListener("site-language", () => {
    const current = loads.findIndex(btn => btn.getAttribute("aria-pressed") === "true");
    choose(current);
  });
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (reduced.matches) return;
    groups.forEach((group, i) => {
      const bar = group.querySelector(".measured");
      const options = { delay: 80 * i, duration: 920, easing: "cubic-bezier(.38,.02,.15,1)", fill: "backwards" };
      bar.animate([{ height: "100%" }, { height: "var(--score)" }], options);
      bar.firstElementChild.animate([{ opacity: 0, offset: .5 }, { opacity: 1 }], options);
    });
  }, {threshold: .36});
  observer.observe(plot);
}
mountBenchmarks();
window.addEventListener("site-language", () => {
  setMenu(false);
  notify();
  updateNavigation();
});
