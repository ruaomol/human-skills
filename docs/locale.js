// Every page and embedded player uses the same explicit language preference.
const localeKey = "human-skills.language";
let lang = "zh";
try { if (localStorage.getItem(localeKey) === "en") lang = "en" } catch {}
document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
const localize = (zh, en) => lang === "zh" ? zh : en;

function setLanguage(next) {
  if (lang === next || !["zh", "en"].includes(next)) return;
  lang = next;
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  try { localStorage.setItem(localeKey, next) } catch {}
  window.dispatchEvent(new Event("site-language"));
}

window.addEventListener("storage", e => {
  if (e.key === localeKey) setLanguage(e.newValue);
});
