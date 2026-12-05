(() => {
"use strict";
const Campaign = window.KVIS04;
const byId = id => document.getElementById(id);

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

const cargo = [
  { label: "No trade cargo", mass: 0, cost: 0 },
  { label: "Modest cloth bundle", mass: 42, cost: 12 },
  { label: "Large trade bundle", mass: 58, cost: 14 },
  { label: "Fine cloth bundle", mass: 34, cost: 17 }
];

let answer = "";
let reserve = false;
let goods = 0;

function evaluate(res, gIdx) {
  const mass = 84 + (res ? 24 : 0) + cargo[gIdx].mass;
  const funds = 60 - 32 - (res ? 8 : 0) - cargo[gIdx].cost;
  const issues = [];
  if (!res) issues.push("Your reserve water is missing. The load must include it and its skins.");
  if (mass > Campaign.MAX_LOAD) issues.push("The load is " + (mass - Campaign.MAX_LOAD) + " units over capacity. Change your cargo.");
  if (funds < 6) issues.push("You have " + funds + " coins left. Keep at least 6 for trouble.");
  return { mass, funds, issues };
}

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

function show(n, focus = true) {
  const scene = story[n];
  const im = byId("art");
  byId("place").textContent = scene.place;
  byId("title").textContent = scene.title;
  byId("art-caption").textContent = scene.art;
  im.alt = scene.alt;
  im.style.left = (n % 2 ? -100 : 0) + "%";
  im.style.top = (n >= 2 ? -100 : 0) + "%";

  const text = byId("text");
  const controls = byId("controls");
  text.replaceChildren(...scene.lines.map(([who, words]) => line(who, words)));
  controls.replaceChildren();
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
    text.prepend(line("Idris", answer));
    const sourceNote = document.createElement("p");
    sourceNote.className = "sr4-source-note";
    sourceNote.textContent = "Source and model: Ibn Battuta records buying camels and four months’ forage at Sijilmasa before a 25-day march to Taghaza. The 160-unit single-camel limit, 60 trial coins, and cloth prices are model assumptions.";
    text.append(sourceNote);

    const ledger = document.createElement("div");
    ledger.className = "ledger";
    ledger.innerHTML =
      "<p><b>Required kit</b> · 84 load units and 32 coins (fees, forage, basic water, and skins). The modest cloth bundle can be sold at Taghaza for a route-dependent price, which may sit above or below its 12-coin cost.</p>" +
      "<label class=\"check\"><input id=\"res\" type=\"checkbox\"> Pack reserve water and skins · +24 units, +8 coins</label>" +
      "<label for=\"goods\">Trade cargo</label><select id=\"goods\"></select>" +
      "<dl><dt>Loaded</dt><dd id=\"mass\"></dd><dt>Coins remaining</dt><dd id=\"funds\"></dd></dl>";
    controls.prepend(ledger);

    const r = byId("res");
    const g = byId("goods");
    cargo.forEach((c, i) => g.add(new Option(c.label + " · " + c.mass + " units, " + c.cost + " coins", i)));
    r.checked = reserve;
    g.value = goods;
    const feedback = document.createElement("p");
    feedback.className = "note";
    feedback.setAttribute("role", "status");

    function update() {
      reserve = r.checked;
      goods = Number(g.value);
      const plan = evaluate(reserve, goods);
      byId("mass").textContent = plan.mass + " / " + Campaign.MAX_LOAD + " units";
      byId("funds").textContent = plan.funds + " / 60 coins";
      feedback.textContent = "";
      return plan;
    }
    r.onchange = update;
    g.onchange = update;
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
    const plan = evaluate(reserve, goods);
    const seed = byId("route-seed").value;
    const run = Campaign.create(seed, goods === 0 ? "plain" : "trade", false);
    // Clear any prior run before saving the new expedition (AGENTS.md Rule 1).
    Campaign.clear();
    const saved = Campaign.save(run);
    text.append(line("Departure ledger", plan.mass + " of " + Campaign.MAX_LOAD + " load units · " + plan.funds + " coins held in reserve · seed " + seed + "."));
    if (!saved) {
      text.append(line("Browser storage", "The ledger could not be saved. Open the game in a tab that allows session storage."));
    } else {
      const next = document.createElement("a");
      next.href = "act-2.html?run=main";
      next.className = "sr4-action primary";
      next.textContent = "Continue to Act II · Taghaza";
      choices.append(next);
    }
    choices.append(btn("Replay Act I", () => {
      Campaign.clear();
      reserve = false;
      goods = 0;
      answer = "";
      show(0);
    }));
  }
  if (focus) byId("title").focus();
}

// Pre-select seed if launched via ?seed=... same-seed replay link.
const querySeed = new URLSearchParams(location.search).get("seed");
if (querySeed && Campaign.seeds.includes(querySeed)) {
  byId("route-seed").value = querySeed;
}

byId("begin").addEventListener("click", () => {
  Campaign.clear();
  byId("act-opening").hidden = true;
  byId("act-story").hidden = false;
  show(0);
});
})();
