// The player shares chat.html's message renderer, but never reads or saves a session.
if (preview) {
  const scenarios = () => examples[Number(query.get("preview"))] || examples[0];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const targetOrigin = location.protocol === "file:" ? "*" : location.origin;
  const glide = "cubic-bezier(.22,.74,.22,1)";
  const animations = [];
  let active, camera, playing = false;

  function animate(element, keyframes, delay, duration, easing = glide) {
    const motion = element.animate(keyframes, { delay, duration, easing, fill: "both" });
    motion.pause();
    animations.push(motion);
    return motion;
  }

  function setPlaying(play) {
    playing = play;
    document.documentElement.classList.toggle("playing", play);
    for (const motion of animations) {
      // Calling play on a finished word would restart it when returning to this chapter.
      if (motion.currentTime >= motion.effect.getComputedTiming().endTime) continue;
      if (play) motion.play();
      else motion.pause();
    }
  }

  function build(index, time = 0) {
    active = index;
    if (camera) camera.onfinish = null;
    animations.splice(0).forEach(motion => motion.cancel());
    const { title, turns } = scenarios()[index];
    state.sessions = [{
      id: "demo", title,
      turns: turns.flatMap(([text, fullText], n) => [
        { id: "q" + n, type: "user", text },
        { id: "a" + n, type: "assistant", fullText }
      ])
    }];
    state.activeSessionId = "demo";
    renderTranscript();
    if (reduced.matches) return;

    const cuts = [];
    let at = 0;
    const rows = transcriptContent.children;
    // Measure the final typesetting once so a long answer never shifts the framing as it streams.
    function frame(ms, y, scale) {
      cuts.push({ ms, transform: `translateY(${innerHeight / 2 - y * scale}px) scale(${scale})`, easing: glide });
    }
    turns.forEach(([, answer, focus], n) => {
      const question = rows[n * 2];
      const reply = rows[n * 2 + 1];
      const prose = reply.querySelector(".claude-prose");
      const footer = reply.querySelector(".turn-footer");
      const status = document.createElement("div");
      status.className = "turn-status-row";
      status.innerHTML = `<span class="spark-mark is-working-slot is-working">${brainSvg(22)}</span>
        <span class="turn-status-text shimmer-text">${t().thinking}</span>`;
      reply.prepend(status);

      const emphasis = focus ? answer.lastIndexOf(focus) : -1;
      const words = [];
      function addWords(text, tag = "span") {
        for (const word of tokenizeForWordFade(text)) {
          const part = document.createElement(tag);
          part.textContent = word;
          words.push(part);
        }
      }
      if (emphasis < 0) addWords(answer);
      else {
        addWords(answer.slice(0, emphasis));
        addWords(focus, "em");
        addWords(answer.slice(emphasis + focus.length));
      }
      prose.replaceChildren(...words);
      const questionY = question.offsetTop + question.offsetHeight / 2;
      const bottom = reply.offsetTop + reply.offsetHeight;
      const center = (question.offsetTop + bottom) / 2;
      const scale = Math.min(1.09, (innerHeight - 36) / (bottom - question.offsetTop));
      if (n === 0) frame(0, questionY + 16, 1.02);
      else {
        // Let the previous exchange recede while we follow the next question.
        for (const previous of [rows[n * 2 - 2], rows[n * 2 - 1]]) {
          animate(previous, [{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(2px)" }], at, 760);
        }
      }
      frame(at + 700, questionY + 32, 1.035);
      animate(question.querySelector(".user-bubble"), [
        { opacity: 0, transform: "translateY(35px) scale(.965)" },
        { opacity: 1, transform: "none" }
      ], at + (n ? 150 : 0), 520);
      const think = at + 680 + Math.min(600, question.innerText.length * 20);
      animate(status, [
        { opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none", offset: .28 },
        { opacity: 1, offset: .74 }, { opacity: 0, transform: "translateY(-6px)" }
      ], think, 880, "linear");
      frame(think + 780, center, Math.min(1, scale));
      at = think + 810;
      for (const word of words) {
        animate(word, [{ opacity: 0, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0px)" }], at, 350);
        at += /[，。？！]/.test(word.textContent) ? 205 : 90;
      }
      animate(footer, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], at, 440);
      frame(at + 550, center + 6, scale);
      at += 1700;
      frame(at, center + 6, scale);
    });

    camera = animate(transcriptContent, cuts.map(({ ms, ...rest }) => ({ ...rest, offset: ms / at })), 0, at, "linear");
    camera.onfinish = () => parent.postMessage("ended", targetOrigin);
    animations.forEach(motion => { motion.currentTime = time });
    setPlaying(playing);
  }

  window.addEventListener("message", event => {
    if (event.source !== parent || (location.protocol !== "file:" && event.origin !== location.origin)) return;
    const { active: index, playing, restart } = event.data || {};
    if (!Number.isInteger(index) || !scenarios()[index]) return;
    setLanguage(event.data.lang);
    if (restart || active !== index) build(index);
    setPlaying(playing);
  });
  window.addEventListener("resize", () => build(active, camera?.currentTime || 0));
  window.addEventListener("site-language", () => {
    const ended = camera?.playState === "finished";
    build(active, ended ? 60000 : playing ? 0 : camera?.currentTime || 0);
  });
  build(0);
  if (parent !== window) parent.postMessage("ready", targetOrigin);
}
