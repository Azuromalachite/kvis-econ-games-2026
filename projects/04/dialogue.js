(() => {
"use strict";
// Scene-local presentation only: no engine calls, persistence or timers.
function mount(host, controls, lines, options = {}) {
  const cinematic = options.cinematic === true;
  if (!Array.isArray(lines) || !lines.length) { controls.hidden = false; return null; }
  const create = (tag, className, words) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (words !== undefined) el.textContent = words;
    return el;
  };
  const panel = create("section", cinematic ? "sr4-dialogue sr4-cinematic" : "sr4-dialogue");
  panel.setAttribute("aria-label", "Scene dialogue");
  const speaker = create("p", "sr4-dialogue-speaker");
  const words = create("p", "sr4-dialogue-words");
  const progress = create("p", "sr4-dialogue-progress");
  panel.append(speaker, words, progress);
  const transcript = create("details", "sr4-dialogue-transcript");
  transcript.setAttribute("aria-live", "off");
  transcript.append(create("summary", "", "Read full dialogue"));
  for (const [who, line] of lines) {
    const row = create("p", "line");
    row.append(create("b", "", who + " "), line);
    transcript.append(row);
  }
  let index = 0, finished = false, unlocked = !cinematic && lines.length <= 1;
  controls.hidden = !unlocked;
  const nav = create("div", "sr4-dialogue-nav");
  nav.setAttribute("aria-live", "off");
  const button = (label, action) => {
    const b = create("button", "sr4-action", label);
    b.type = "button";
    b.addEventListener("click", action);
    nav.append(b);
    return b;
  };
  const prev = button("Back", () => { if (index > 0) { index--; finished = false; render(); if (index === 0) next.focus(); } });
  const next = button("Next line", () => {
    if (finished && cinematic) complete(false);
    else if (finished) { index = 0; finished = false; render(); }
    else if (index < lines.length - 1) { index++; render(); }
    else complete(false);
  });
  const skip = button("Skip to choices", () => complete(true));
  if (cinematic) button("Replay dialogue", () => { index = 0; finished = false; render(); next.focus(); });
  function render() {
    const pair = lines[index] || ["Narrator", ""];
    speaker.textContent = pair[0]; words.textContent = pair[1];
    progress.textContent = (index + 1) + " / " + lines.length;
    prev.disabled = index === 0;
    next.className = finished ? "sr4-action" : "sr4-action primary";
    next.textContent = finished ? "Replay dialogue" : index === lines.length - 1 ? (unlocked ? "Finish dialogue" : "Continue to choices") : "Next line";
    skip.textContent = unlocked ? "Go to choices" : "Skip to choices";
    if (cinematic) {
      prev.textContent = "‹"; prev.setAttribute("aria-label", "Previous dialogue line");
      next.setAttribute("aria-label", index === lines.length - 1 ? "Continue to choices" : "Next dialogue line");
      next.textContent = "›";
    }
  }
  function complete(readAll) {
    const wasUnlocked = unlocked;
    unlocked = true; controls.hidden = false;
    if (readAll && !wasUnlocked) transcript.open = true;
    index = lines.length - 1; finished = true; render();
    if (cinematic) options.onComplete();
    // Move focus to the first non-textarea control when available so mobile keyboards do not pop up over decisions.
    const target = controls.querySelector('input:not([disabled]), select:not([disabled]), button:not([disabled]), a[href]')
      || controls.querySelector('textarea:not([disabled])');
    if (target) target.focus();
  }
  if (cinematic || lines.length > 1) panel.append(nav, transcript);
  else progress.hidden = true;
  render(); host.append(panel);
  return panel;
}
window.KVIS04.dialogue = { mount };
})();
