(() => {
"use strict";
const Campaign = window.KVIS04;
const byId = id => document.getElementById(id);
const CUSTOM_SENTINEL = "__custom__";

const story = [
  {
    place: "Family courtyard · dawn",
    title: "The debt your father left",
    alt: "Tariq’s mother opens the family ledger in an earthen courtyard.",
    art: "Family courtyard · fictional reconstruction",
    lines: [
      ["Mother", "Your father was a famous merchant. At the market, people knew his word before they knew his face. Then he disappeared on the southern route. Nobody brought us a grave, and his creditors brought us this."],
      ["Narrator", "She opens the ledger. The debts outlast the entries in his hand."],
      ["Tariq", "I want our family’s name to mean something again."],
      ["Mother", "Then speak to Idris. He traded with your father. Ask what the road demands before you promise what it will give you."]
    ]
  },
  {
    place: "Caravan yard · morning",
    title: "Idris hears your request",
    alt: "Idris meets Tariq in a palm-lined caravan yard.",
    art: "Caravan yard · date palms and earthen walls",
    lines: [
      ["Idris", "Your father was my friend. I will hear you because of him. Tell me why I should take you as my apprentice."]
    ]
  },
  {
    place: "Weighing table · before departure",
    title: "Pack a caravan that can leave",
    alt: "Water containers and forage sacks sit beside the balance.",
    art: "Weighing table · containers count toward the load",
    lines: [
      ["Idris", "Your purse holds 60 trial coins. Our single apprentice camel carries 160 load units. Pay the departure fees, pack reserve water, and leave at least 6 coins for trouble. Show me what you would carry."]
    ]
  },
  {
    place: "South gate · departure",
    title: "You earn your place",
    alt: "Tariq and Idris shake hands beside a loaded caravan camel.",
    art: "South gate · the road to Taghaza",
    lines: [
      ["Idris", "The load fits. Our departure is paid, and we have water and money in reserve. You can come as my apprentice."],
      ["Tariq", "I thought I had to bring back my father’s name. Today I have to bring back everyone who leaves with me."],
      ["Narrator", "Beyond the gate lies the 25-day road to Taghaza."]
    ]
  }
];

const approaches = [
  ["“I want to restore my family’s name.”", "A good name is earned by bringing your people and goods through. Show me how you plan to do that."],
  ["“We owe money. I want to learn how to trade without making it worse.”", "Then set aside money for trouble before you count a profit."],
  ["“Tell me what you still remember about my father.”", "He used to weigh the water skins before the goods. Take the scale and show me you know why."]
];

let answer = "";
let reserve = false;
let kitId = "plain";
let extraForage = false;
let activeSeed = "cedar";
let classroomPrediction = null;

function btn(words, fn, primary = false) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = primary ? "sr4-action primary" : "sr4-action";
  b.textContent = words;
  b.addEventListener("click", fn);
  return b;
}

function line(who, words) {
  const p = document.createElement("p");
  p.className = "line";
  const b = document.createElement("b");
  b.textContent = who + " ";
  p.append(b, words);
  return p;
}

function kitSummary(kit) {
  if (kit.id === "plain") {
    return "Zero trade exposure at Taghaza; keeps the highest camel condition and opening liquidity.";
  }
  return "Taghaza resale range: " + kit.sales.weak + "–" + kit.sales.strong + " coins (against " + kit.cost + " paid here) depending on Taghaza demand; heavier loads increase Leg 1 camel wear.";
}

function show(n, focus = true) {
  const scene = story[n];
  const im = byId("art");
  byId("place").textContent = "Sijilmasa · " + scene.place;
  byId("title").textContent = scene.title;
  byId("art-caption").textContent = scene.art;
  im.alt = scene.alt;
  im.style.left = (n % 2 ? -100 : 0) + "%";
  im.style.top = (n >= 2 ? -100 : 0) + "%";

  const text = byId("text");
  const controls = byId("controls");
  text.replaceChildren();
  controls.replaceChildren();
  const lines = n === 2 ? [["Idris", answer], ...scene.lines] : scene.lines;
  const narrative = byId("narrative-phase"), decision = byId("decision-phase"), dialogue = byId("cinematic-dialogue");
  narrative.hidden = false;
  decision.hidden = true;
  dialogue.replaceChildren();
  Campaign.dialogue.mount(dialogue, controls, lines, {cinematic:true, onComplete() {
    narrative.hidden = true;
    decision.hidden = false;
  }});
  byId("review-scene").onclick = () => {
    decision.hidden = true;
    narrative.hidden = false;
    byId("title").focus();
  };
  const choices = document.createElement("div");
  choices.className = "choices";
  controls.append(choices);

  if (n === 0) {
    choices.append(btn("Take the ledger to Idris", () => show(1), true));
  }
  if (n === 1) {
    approaches.forEach(([words, reply]) => choices.append(btn(words, () => { answer = reply; show(2); })));
  }
  if (n === 2) {
    const sourceNote = document.createElement("p");
    sourceNote.className = "sr4-source-note";
    sourceNote.textContent = "Source and model: Ibn Battuta records Sijilmasa’s abundant dates, buying camels and four months’ forage, Taghaza’s imported dates and millet, and a 25-day march. Cloth bundles, the 160-unit single-camel limit, 60 trial coins, date/forage weights, daily forage vigor recovery, and Taghaza resale ranges are model assumptions.";
    text.append(sourceNote);

    const ledger = document.createElement("div");
    ledger.className = "ledger";
    ledger.innerHTML =
      "<p><b>Required kit</b> · 84 load units and 32 coins (fees, base forage, basic water, and skins). Every cargo option fits with reserve water; extra forage hedges heavy-load camel strain but may exceed capacity or purse limits on the heaviest bundle.</p>" +
      "<label class=\"check\"><input id=\"res\" type=\"checkbox\"> Required: pack reserve water and skins · +24 units, +8 coins</label>" +
      "<label for=\"goods\">Trade cargo</label><select id=\"goods\"></select>" +
      "<p id=\"kit-summary\" class=\"sr4-kit-summary\"></p>" +
      "<label class=\"check\"><input id=\"forage\" type=\"checkbox\"> " + Campaign.EXTRA_FORAGE.label + " · +" + Campaign.EXTRA_FORAGE.mass + " units, +" + Campaign.EXTRA_FORAGE.cost + " coin</label>" +
      "<dl><dt>Loaded</dt><dd id=\"mass\"></dd><dt>Coins remaining</dt><dd id=\"funds\"></dd><dt>Projected camel condition at Taghaza</dt><dd id=\"vigor\"></dd></dl>";
    controls.prepend(ledger);
    const packing = document.createElement("section");
    packing.className = "sr4-pack";
    ledger.append(packing);

    const r = byId("res");
    const g = byId("goods");
    const f = byId("forage");
    Campaign.kits.forEach(k => {
      g.add(new Option(k.label + " · " + k.mass + "u, " + k.cost + "c", k.id));
    });
    r.checked = reserve;
    g.value = kitId;
    f.checked = extraForage;
    const feedback = document.createElement("p");
    feedback.className = "note";
    feedback.setAttribute("role", "status");

    function update() {
      reserve = r.checked;
      kitId = g.value;
      extraForage = f.checked;
      const plan = Campaign.act1Plan(reserve, kitId, extraForage);
      const kit = Campaign.kitById(kitId);
      byId("mass").textContent = plan.mass + " / " + Campaign.MAX_LOAD + " units";
      byId("funds").textContent = plan.funds + " / 60 coins";
      byId("vigor").textContent = plan.projectedVigor + " / 100";
      byId("kit-summary").textContent = kit ? kitSummary(kit) : "";
      if (kit) Campaign.camel.render(packing, Campaign.journey.packing("act1", plan, [
        {label:"Required kit",units:84},{label:"Reserve water and skins",units:reserve?24:0},
        {label:"Trade cargo",units:kit.mass},{label:"Extra forage",units:extraForage?Campaign.EXTRA_FORAGE.mass:0}
      ],plan.funds), kitId, byId("meme-camel").checked);
      feedback.textContent = Campaign.playability.planMessage(plan);
      feedback.classList.toggle("sr4-plan-ok", !plan.issues.length);
      return plan;
    }
    r.onchange = update;
    g.onchange = update;
    f.onchange = update;
    update();

    choices.append(
      btn("“Idris, check my load.”", () => {
        const plan = update();
        if (plan.issues.length) feedback.textContent = "Idris: " + plan.issues.join(" ");
        else show(3);
      }, true),
      feedback
    );
  }
  if (n === 3) {
    const plan = Campaign.act1Plan(reserve, kitId, extraForage);
    const run = Campaign.create(activeSeed, kitId, false, extraForage);
    if (classroomPrediction) run.classroom = { ...classroomPrediction };
    Campaign.trace.begin(run);
    // Clear any prior run before saving the new expedition (AGENTS.md Rule 1).
    Campaign.clear();
    const saved = Campaign.save(run);
    text.append(line("Departure ledger", plan.mass + " of " + Campaign.MAX_LOAD + " load units · " + plan.funds + " coins held in reserve · projected camel condition " + plan.projectedVigor + "/100 · seed " + run.seed + "."));
    if (!saved) {
      text.append(line("Browser storage", "The ledger could not be saved. Open the game in a tab that allows session storage."));
    } else {
      const next = document.createElement("a");
      next.href = "act-2.html?run=main";
      next.className = "sr4-action primary";
      next.textContent = "Continue to Act II · Taghaza";
      next.addEventListener("click", e => {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        // The expedition is already committed and saved. Presentation is not a second departure.
        const plan = Campaign.journey.segments("pack", run.days);
        text.replaceChildren();
        byId("title").textContent = "On the road to Taghaza";
        Campaign.journey.mount(controls, plan, () => window.location.assign(next.href));
      });
      next.textContent = "Travel to Act II · Taghaza";
      choices.append(next);
    }
    choices.append(btn("Replay Act I", () => {
      Campaign.clear();
      reserve = false;
      kitId = "plain";
      extraForage = false;
      answer = "";
      if (classroomPrediction) {
        classroomPrediction = null;
        byId("prediction-arrival").value = "";
        byId("prediction-target").value = "";
        byId("prediction-reason").value = "";
        byId("prediction-feedback").textContent = "";
        resetTarget();
        byId("act-story").hidden = true;
        byId("act-opening").hidden = false;
        byId("classroom-mode").focus();
      } else show(0);
    }));
  }
  if (focus) byId("title").focus();
}

const seedSelect = byId("route-seed");
const customWrap = byId("custom-seed-wrap");
const customInput = byId("custom-seed");
const seedFeedback = byId("seed-feedback");
const mode = byId("classroom-mode");
const target = byId("prediction-target");
const range = byId("prediction-range");
const marker = byId("prediction-marker");
const chartMin = Number(range.min), chartMax = Number(range.max);
function svgX(n) { return 20 + 320*(n-chartMin)/(chartMax+1-chartMin); }
function updateTarget() {
  const valid = /^-?\d{1,4}$/.test(target.value.trim());
  const n = valid ? Number(target.value) : null;
  const inside = valid && n >= chartMin && n <= chartMax;
  if (valid) range.value = String(Math.max(chartMin, Math.min(chartMax,n)));
  if (inside) marker.removeAttribute("hidden");
  else marker.setAttribute("hidden", "");
  if (inside) {
    marker.setAttribute("x1", String(svgX(n)));
    marker.setAttribute("x2", String(svgX(n)));
  }
  byId("prediction-slider-value").textContent = valid
    ? "Your target: " + n + " trial coins" + (inside ? "" : " (outside chart)")
    : "Slider: " + range.value + " trial coins · no target selected";
}
function resetTarget() {
  target.value = "";
  range.value = "0";
  updateTarget();
}
function useRange() {
  target.value = range.value;
  updateTarget();
  byId("prediction-feedback").textContent = "";
}
range.addEventListener("input",useRange);
byId("prediction-use-range").addEventListener("click",useRange);
target.addEventListener("input",updateTarget);
function resetPrediction() {
  byId("prediction-arrival").value = "";
  byId("prediction-reason").value = "";
  byId("prediction-feedback").textContent = "";
  resetTarget();
}
function renderReference() {
  if (mode.value !== "student") return;
  const ref = Campaign.classroom.predictionReference(seedSelect.value);
  const peak = Math.max(...ref.bins.map(b=>b.returned+b.reached),1);
  byId("prediction-reference-summary").textContent =
    (ref.named ? seedSelect.options[seedSelect.selectedIndex].textContent.split(" · ")[0] + " reference" : "Custom seed · pooled Cedar, Flint and Copper reference (not a prediction for this seed)") +
    ": modeled returns " + ref.min + " to " + (ref.max>0?"+":"") + ref.max + " trial coins.";
  const bars = byId("prediction-bars"), counts = byId("prediction-bin-counts");
  bars.replaceChildren(); counts.replaceChildren();
  const list=document.createElement("dl");
  for (const b of ref.bins) {
    let y=116;
    for (const [key,cls] of [["reached","sr4-ref-reached"],["returned","sr4-ref-returned"]]) {
      const h=104*b[key]/peak;
      y-=h;
      if (!h) continue;
      const rect=document.createElementNS("http://www.w3.org/2000/svg","rect");
      rect.setAttribute("x",String(svgX(b.low)+1));
      rect.setAttribute("width",String(svgX(b.high+1)-svgX(b.low)-2));
      rect.setAttribute("y",String(y));rect.setAttribute("height",String(h));rect.setAttribute("class",cls);
      bars.append(rect);
    }
    const dt=document.createElement("dt"),dd=document.createElement("dd");
    dt.textContent=b.low+" to "+b.high;
    dd.textContent=b.reached+" reached / "+b.returned+" ended early";
    list.append(dt,dd);
  }
  counts.append(list);
  updateTarget();
}
function syncSeedUI() {
  const isCustom = seedSelect.value === CUSTOM_SENTINEL;
  customWrap.hidden = !isCustom;
  if (!isCustom) customInput.value = "";
  seedFeedback.textContent = "";
}
seedSelect.addEventListener("change", () => {
  syncSeedUI();
  resetPrediction();
  renderReference();
});
customInput.addEventListener("input", () => {
  seedFeedback.textContent = "";
  resetPrediction();
});
// Pre-select preset or custom seed if launched via ?seed=... replay link.
const querySeed = Campaign.normalizeSeed(new URLSearchParams(location.search).get("seed"));
if (querySeed) {
  if (Campaign.seeds.includes(querySeed)) seedSelect.value = querySeed;
  else {
    seedSelect.value = CUSTOM_SENTINEL;
    customInput.value = querySeed;
  }
}
syncSeedUI();
// Teacher links are suggestions, not assignment authorization or locked settings.
const suggestedMode = new URLSearchParams(location.search).get("mode");
if (["play", "student"].includes(suggestedMode)) mode.value = suggestedMode;
function syncMode() {
  byId("classroom-prediction").hidden = mode.value !== "student";
  byId("prediction-feedback").textContent = "";
  if (mode.value !== "student") resetPrediction();
  else renderReference();
}
mode.addEventListener("change", syncMode);
syncMode();

byId("begin").addEventListener("click", () => {
  let chosen;
  if (seedSelect.value === CUSTOM_SENTINEL) {
    chosen = Campaign.normalizeSeed(customInput.value);
    if (!chosen) {
      seedFeedback.textContent = "Enter 1–24 lowercase letters, digits, or hyphens (starting with a letter or digit), e.g. team-7.";
      customInput.focus();
      return;
    }
  } else {
    chosen = Campaign.normalizeSeed(seedSelect.value) || "cedar";
  }
  let proposed;
  try {
    proposed = Campaign.classroom.prediction(mode.value, byId("prediction-arrival").value,
      byId("prediction-target").value, byId("prediction-reason").value);
  } catch (err) {
    byId("prediction-feedback").textContent = err.message;
    const arrival = byId("prediction-arrival"), target = byId("prediction-target"), reason = byId("prediction-reason");
    if (!arrival.value) arrival.focus();
    else if (!/^-?\d{1,4}$/.test(target.value.trim())) target.focus();
    else reason.focus();
    return;
  }
  byId("prediction-feedback").textContent = "";
  activeSeed = chosen;
  classroomPrediction = proposed;
  Campaign.clear();
  byId("act-opening").hidden = true;
  byId("act-story").hidden = false;
  show(0);
});
})();
