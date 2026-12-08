(() => {
"use strict";
const SOURCE_AR = "https://www.liriocatolico.com.br/fr_kenny_op/obras/nwafra/nwibnbattuta/";
const SOURCE_EN = "https://sourcebooks.web.fordham.edu/source/1354-ibnbattuta.asp";
const PRICE_SOURCE = "https://sourcebooks.web.fordham.edu/source/1354-ibnbattuta.asp#:~:text=At%20Iwalatan%20a%20load";
const KHALDUN_SOURCE = "https://ablibrary.net/book_content/b/3402/201?lang=ar";

const chapter = Number(document.body.dataset.chapter);
const Campaign = window.KVIS04;
const session = new URLSearchParams(location.search).get("run");
const saved = Campaign.load(session);
const expected =
  chapter === 2 ? ["taghaza", "taghaza-short", "taghaza-returned", "halt"] :
  chapter === 3 ? ["halt", "meeting", "missed", "returned", "walata"] :
  ["walata"];
const run = saved && expected.includes(saved.phase) && !(chapter === 2 && saved.attempts > 0)
  ? saved
  : Campaign.practice(chapter);

const runParam = run.practice ? "practice" : "main";
const finishUrl = next => "act-" + next + ".html?run=" + runParam;
const saltLabel = Campaign.formatSalt;
const signed = n => (n > 0 ? "+" + n : String(n));

const acts = {
  2: {
    roman: "II",
    title: "The Weight of Salt",
    place: "Taghaza, 1352",
    ar: "ومن عجائبها أن بناء بيوتها ومسجدها من حجارة الملح",
    en: "One of its wonders is that its houses and mosque are built of blocks of salt.",
    arabicSource: "https://www.masaha.org/book/view/3965/page/300",
    alt: [
      "Salt-block buildings and camels on the flats at Taghaza.",
      "Tariq speaks with a salt worker beside stacked slabs.",
      "A balance, salt slab and leather waterskin on a weighing table.",
      "Loaded camels leave the salt settlement."
    ],
    chapters: [
      ["Salt flats · arrival", "Walls of salt", "White blocks shine where Tariq expects mud brick.", [
        ["Idris", "We have reached Taghaza. Look closely at the walls. The same salt goes south on our camels."],
        ["Tariq", "My mother will ask what I bought. I should learn what it cost to bring it here."]
      ]],
      ["Salt yard · afternoon", "Who carries the cost?", "Workers cut and move the salt slabs.", [
        ["Narrator", "Ibn Battuta records that enslaved workers of the Massufa dug the salt here, subsisting on imported dates and millet. The worker Tariq meets is fictional."],
        ["Salt worker", "Merchants see a slab already cut. I see the hours spent digging it. Keep your skins in the shade. Those blocks will keep until you decide what you can carry."]
      ]],
      ["Weighing table · before departure", "Make room for the water", "One apprentice camel · 160-unit limit.", [
        ["Idris", "Count the containers, forage and equipment first. The next stretch takes ten nights in our trial. A rain pool would be a gift; we cannot enter it in the ledger."]
      ]],
      ["South of Taghaza · departure", "The weight you chose", "The caravan leaves the salt flats for Tisarahla.", [
        ["Narrator", "The salt pans drop out of sight. For ten nights the caravan keeps together. At the next water stop, Tariq opens the ledger again."]
      ]]
    ]
  },
  3: {
    roman: "III",
    title: "Fires Beyond the Dunes",
    place: "Tisarahla, 1352",
    ar: "ومن هنالك يبعث التكشيف.",
    en: "From there the takshif (advance messenger) is sent ahead.",
    arabicSource: SOURCE_AR,
    alt: [
      "Caravan travelers repair waterskins at a rocky water halt.",
      "Tariq talks with the guide and advance messenger.",
      "The caravan waits at night and watches an empty horizon.",
      "A water party meets the caravan by firelight."
    ],
    chapters: [
      ["Tisarahla · water halt", "Mend the skins", "Travelers refill and repair waterskins before crossing.", [
        ["Narrator", "At Tisarahla (Gibb: Tasarahla) the caravan stops three days to rest, repair, and refill its skins."],
        ["Idris", "Someone must go ahead with our letter to Walata. Someone else must stay with us and keep us on the route. Let them each tell you what their work requires."]
      ]],
      ["Tisarahla · the agreement", "Two jobs, two agreements", "The guide stays with the caravan; the takshif rides ahead.", [
        ["Guide", "I know the way to the meeting point and back to the last water stop. Settle my fee before we start."],
        ["Takshif", "Give me a letter to a contact in Walata. I will ride ahead and ask them to send water four nights out to meet you."]
      ]],
      ["Agreed meeting point · night five", "No fires ahead", "The agreed meeting point is dark.", [
        ["Guide", "This is where we said we would meet. There is no fire. I can lead you back to Tisarahla in three nights. If we wait, keep those three nights of water untouched."],
        ["Idris", "The letter did its part once it left our hands. What do we do with the water still in ours?"]
      ]],
      ["Rendezvous · night seven", "The water party arrives", "Travelers meet by the water party’s fire.", [
        ["Narrator", "On the seventh night, fires appear. The water party has come out from Walata."],
        ["Tariq", "We could wait because we kept enough water to go back."]
      ]]
    ]
  },
  4: {
    roman: "IV",
    title: "The Price of a Good Name",
    place: "Walata (Iwalatan), 1352",
    ar: "ثم وصلنا إلى مدينة إيوالّاتن في غرة شهر ربيع الأول بعد سفر شهرين كاملين من سجلماسة.",
    en: "Then we reached the town of Iwalatan (Walata) on the first day of Rabiʿ al-Awwal, after two full months of travel from Sijilmasa.",
    arabicSource: "https://www.masaha.org/book/view/3965/page/300",
    alt: [
      "Two travelers and their camels approach the reddish stone and clay town of Walata.",
      "A Walata merchant speaks to Tariq and Idris beside two blocks of salt.",
      "A weighing scale and salt sit on a low market counter.",
      "Tariq writes by lamplight in an enclosed Walata courtyard while Idris sits nearby."
    ],
    chapters: [
      ["Walata · arrival", "Across the threshold", "Walata · fictional reconstruction of the caravan town.", [
        ["Narrator", "Reddish walls rise beyond the caravan. Their letter brought the water party out to meet them. Now Tariq can count what has actually arrived."],
        ["Idris", "Our contact arranged a place to unload. Count the slabs together before we go to the market."],
        ["Tariq", "Back home they’ll ask what the road was worth. I can finally open the ledger and answer."]
      ]],
      ["Unloading yard · morning", "A buyer’s offer", "The goods are counted in the yard before bargaining.", [
        ["Merchant", "I can offer fifty-two coins for the first slab. If you want me to take a second today, I’ll add forty-three. One is promised to a buyer already; I would have to store the other."],
        ["Idris", "There may be more to be made at Malli, but we must first set aside what it takes to reach the next market."]
      ]],
      ["Walata market · settlement", "Sell here or fund the road", "The balance weighs the salt. The ledger weighs the decision.", [
        ["Narrator", "Tariq can accept a sale at Walata, close the account with cargo still held, or use part of the proceeds to fund the onward journey toward Malli."]
      ]],
      ["Walata · evening", "A letter home", "Tariq records the result in the courtyard before dusk.", [
        ["Narrator", "By lamplight, Tariq opens the ledger his mother put in his hands at Sijilmasa. He sets a fresh sheet beside it."]
      ]]
    ]
  }
};

const act = acts[chapter];
const view = id => document.getElementById(id);
const art = view("art");
const chapterTitle = view("title");
const text = view("text");
const controls = view("controls");

let act2 = { water: 10, salt: 1 };
let act3 = { guide: false, letter: false, water: 8, rest: false };
let reply = "";
let saleQuantity = run.settlement?.sold ?? 0;
let onwardRoute = run.settlement?.route ?? "shared";
let resumeResults = null;

function button(words, fn, primary = false) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = primary ? "sr4-action primary" : "sr4-action";
  el.textContent = words;
  el.addEventListener("click", fn);
  controls.append(el);
}

function link(words, url, primary = false, onClick = null) {
  const el = document.createElement("a");
  el.className = primary ? "sr4-action primary" : "sr4-action";
  el.textContent = words;
  el.href = url;
  if (onClick) el.addEventListener("click", onClick);
  controls.append(el);
}

function line(who, words, extraClass = "") {
  const el = document.createElement("p");
  el.className = extraClass ? "line " + extraClass : "line";
  const name = document.createElement("b");
  name.textContent = who + " ";
  el.append(name, words);
  text.append(el);
}

function sourceNote(words) {
  const el = document.createElement("p");
  el.className = "sr4-source-note";
  el.textContent = words;
  text.append(el);
}

function frame(i) {
  art.src = "act-" + chapter + "-art.webp";
  art.style.left = (i % 2 ? -100 : 0) + "%";
  art.style.top = (i > 1 ? -100 : 0) + "%";
  art.alt = act.alt[i];
}

function showScene(i, paged = false, extraLines = []) {
  frame(i);
  if (chapter === 3 && Campaign.artwork && Campaign.artwork.setAtmosphere) {
    Campaign.artwork.setAtmosphere(3, i === 2 ? "night" : "day");
  }
  const [place, title, caption, lines] = act.chapters[i];
  view("place").textContent = place;
  chapterTitle.textContent = title;
  view("caption").textContent = caption;
  text.replaceChildren();
  controls.replaceChildren();
  controls.hidden = false;
  if (paged && Campaign.dialogue) Campaign.dialogue.mount(text, controls, [...lines, ...extraLines]);
  else for (const [who, words] of lines) line(who, words);
  if (Campaign.playability) Campaign.playability.render(view("expedition-status"), run);
  chapterTitle.focus();
}

function quotePair(en, ar) {
  const english = document.createElement("blockquote");
  english.lang = "en";
  english.textContent = "“" + en + "”";
  const arabic = document.createElement("blockquote");
  arabic.lang = "ar";
  arabic.dir = "rtl";
  arabic.textContent = ar;
  text.append(english, arabic);
}

function sourceLink(label, url) {
  const p = document.createElement("p");
  p.className = "line";
  const a = document.createElement("a");
  a.href = url;
  a.textContent = label;
  p.append(a);
  text.append(p);
}

function save() {
  return Campaign.save(run);
}

// Only call after the accepted action and trace have been saved. Refresh resumes
// the existing phase, without replaying this presentation or reapplying the action.
function travel(action, start, done) {
  const plan = Campaign.journey.segments(action, run.days.slice(start));
  text.replaceChildren();
  chapterTitle.textContent = "On the caravan road";
  view("place").textContent = "Journey record · committed";
  Campaign.playability.hide(view("expedition-status"));
  Campaign.journey.mount(controls, plan, done);
}

function continueGame(words, nextChapter) {
  if (save()) {
    link(words, finishUrl(nextChapter), true);
  } else {
    line("Browser storage", "This browser could not carry the ledger forward. Reopen the game in a tab that allows session storage.");
  }
}

function ledger(template, refresh) {
  const form = document.createElement("form");
  form.className = "ledger";
  form.innerHTML = template;
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("change", refresh);
  controls.append(form);
  return form;
}

function statusBox() {
  const feedback = document.createElement("p");
  feedback.className = "note";
  feedback.setAttribute("role", "status");
  controls.append(feedback);
  return feedback;
}

function reflection(place, prompt) {
  const card = document.createElement("div");
  const label = document.createElement("label");
  const field = document.createElement("textarea");
  card.className = "reflection";
  label.textContent = prompt;
  label.htmlFor = "reflection";
  field.id = "reflection";
  field.maxLength = 280;
  field.value = run.notes[place];
  field.placeholder = "Optional · up to 280 characters (saved automatically)";
  field.addEventListener("input", () => {
    run.notes[place] = field.value;
    save();
  });
  card.append(label, field);
  controls.append(card);
}

function opening() {
  frame(0);
  view("place").textContent = "From the Riḥla";
  chapterTitle.textContent = act.title;
  view("caption").textContent = act.place + " · fictional reconstruction";
  text.replaceChildren();
  controls.replaceChildren();
  controls.hidden = false;
  if (Campaign.playability) Campaign.playability.render(view("expedition-status"), run);
  quotePair(act.en, act.ar);
  line("Ibn Battuta", "Riḥla · English rendering from the Arabic");
  if (run.practice) {
    line("Practice ledger", "This chapter opened without an active Act I session and uses a sample expedition. Start at Act I to follow your own ledger.");
  }
  button("Begin Act " + act.roman, { 2: resumeTaghaza, 3: resumeCrossing, 4: resumeWalata }[chapter], true);
}

// --- ACT II: TAGHAZA ---
function arrival() {
  showScene(0);
  button("Enter the salt yard", yard, true);
}

function yard() {
  showScene(1);
  button("“What should I weigh before the salt?”", () => {
    reply = "The water and the skins that hold it. Then the sacks that feed the camels.";
    loadout();
  });
  button("“What should I tell my family about this place?”", () => {
    reply = "Tell them who dug the salt. Men will remember your bargain and forget the hands before yours.";
    loadout();
  });
}

function loadout() {
  showScene(2);
  line("Salt worker", reply);
  const kit = Campaign.kitById(run.kit);
  const sale = Campaign.profile(run).prices[run.kit] ?? 0;
  const cargoNote = kit && kit.id !== "plain"
    ? " " + kit.label + " bought for " + kit.cost + " coins sold here for " + sale + "."
    : " No trial merchandise was brought for sale.";
  const forageNote = run.extraForage ? " Extra Sijilmasa forage buffered Leg 1 camel strain." : "";
  line("Departure purse", run.cash + " trial coins, including 24 advanced by Idris." + cargoNote + forageNote);
  line("Camel condition", run.vigor + " / 100 (tracked separately from crew water; loads above " + Campaign.HEAVY_LOAD + " units add extra strain).");
  sourceNote("Source and model: Ibn Battuta describes 10 days at Taghaza, enslaved Massufa salt workers, and a 10-night waterless stretch onward where rainwater is rare. Payload units, camel condition, Taghaza resale prices, and coin costs are model assumptions.");
  reflection("taghaza", "Who worked to get the salt to the weighing table? What will you protect when you load it?");

  const form = ledger(
    "<p>Equipment and provisions: 56 load units and 7 coins. Crew water includes container weight (5 units/night). Each salt slab adds 19 load units and costs 5 coins (two slabs equal one camel-load in Ibn Battuta’s account).</p>" +
    "<label>Water provision<select name=\"water\"><option value=\"8\">8 nights · 3 coins (below minimum)</option><option value=\"10\">10 nights · 5 coins</option><option value=\"12\">12 nights · 7 coins</option></select></label>" +
    "<label>Salt cargo<select name=\"salt\"><option value=\"0\">No salt</option><option value=\"1\">One salt slab</option><option value=\"2\">Two salt slabs</option><option value=\"3\">Three salt slabs (over capacity with required water)</option></select></label>" +
    "<p data-total aria-live=\"polite\"></p>",
    refresh
  );
  form.elements.water.value = act2.water;
  form.elements.salt.value = act2.salt;
  const packing = document.createElement("section");
  packing.className = "sr4-pack";
  form.append(packing);
  const feedback = statusBox();

  function refresh() {
    act2 = { water: Number(form.elements.water.value), salt: Number(form.elements.salt.value) };
    const result = Campaign.saltPlan(run, act2.water, act2.salt);
    form.querySelector("[data-total]").textContent =
      result.mass + " / " + Campaign.MAX_LOAD + " load units · " + result.cash + " coins left before any emergency purchase.";
    Campaign.journey.renderPacking(packing, Campaign.journey.packing("taghaza", result, [
      {label:"Equipment and provisions",units:56},{label:"Crew water and containers",units:5*act2.water},
      {label:"Salt slabs",units:19*act2.salt}
    ],result.cash));
    feedback.textContent = Campaign.playability.planMessage(result);
    feedback.classList.toggle("sr4-plan-ok", !result.issues.length);
    return result;
  }
  refresh();

  button("“Idris, can we leave with this load?”", () => {
    const plan = refresh();
    if (plan.issues.length) {
      feedback.textContent = "Idris: " + plan.issues.join(" ");
      return;
    }
    const start = run.days.length;
    if (!Campaign.startTaghaza(run, act2.water, act2.salt)) return;
    Campaign.trace.append(run, "load", { water: act2.water, salt: act2.salt });
    save();
    travel("load", start, () => {
      if (run.phase === "taghaza-short") waterShortage();
      else goToTisarahla(false);
    });
  }, true);
}

function resumeTaghaza() {
  if (run.phase === "taghaza-short") waterShortage();
  else if (run.phase === "taghaza-returned") closeBeforeTisarahla();
  else if (run.phase === "halt") goToTisarahla(Boolean(run.emergencyPaid));
  else arrival();
}

function waterShortage() {
  showScene(3);
  chapterTitle.textContent = "A hot stretch ahead";
  view("caption").textContent = "A fellow traveler can transfer water at the sixth camp.";
  text.replaceChildren();
  line("Idris", "The heat ahead will use an extra two nights of water. A fellow traveler can spare that much for three coins. We can also go back with a guide to the last caravan cache, three nights away.");
  line("Expedition ledger", run.water + " nights of crew water remain · current load " + Campaign.currentLoad(run) + " / " + Campaign.MAX_LOAD + " units · " + run.cash + " coins left.");
  sourceNote("Model event: The heat spell, water transfer, and return cache are fictional scenario rules testing contingency reserves.");
  const feedback = statusBox();

  button("Agree to buy emergency water · 3 coins", () => {
    const start = run.days.length;
    const res = Campaign.buyEmergencyWater(run);
    if (!res.ok) {
      feedback.textContent = "Idris: " + res.reason;
      return;
    }
    Campaign.trace.append(run, "buy-water");
    save();
    travel("buy-water", start, () => goToTisarahla(true));
  }, true);
  button("Return to the caravan cache", () => {
    const start = run.days.length;
    if (!Campaign.quitTaghaza(run)) return;
    Campaign.trace.append(run, "return-cache");
    save();
    travel("return-cache", start, closeBeforeTisarahla);
  });
}

function closeBeforeTisarahla() {
  showScene(3);
  chapterTitle.textContent = "A safe return before Tisarahla";
  view("place").textContent = "Caravan cache · after the return";
  view("caption").textContent = "Tariq closes the expedition before reaching the next market.";
  text.replaceChildren();
  line("Tariq", "Mother, we found ourselves short of water. We turned back before we lost the chance to reach a supply. The salt is still with us.", "closing-letter");
  expeditionCard("Safe at the caravan cache · Walata not reached", 0, 0, run.cash, 0, run.salt, 0);
  Campaign.clear();
  button("Print expedition card", () => window.print(), true);
  link("Replay same seed (" + run.seed + ")", "act-1.html?seed=" + encodeURIComponent(run.seed));
  link("Return to the prologue", "index.html");
}

function goToTisarahla(emergency) {
  showScene(3);
  if (emergency) line("Narrator", "The water transfer costs three coins and covers the two hot days.");
  line("Departure ledger", saltLabel(run.salt) + " and " + run.cash + " trial coins at Tisarahla, including 14 advanced there by Idris.");
  line("Camel condition", run.vigor + " / 100 after the crossing and three rest days.");
  continueGame("Continue to Act III · Tisarahla", 3);
}

// --- ACT III: TISARAHLA ---
function resumeCrossing() {
  if (run.phase === "meeting") rendezvous();
  else if (run.phase === "missed") missed();
  else if (run.phase === "returned") backAtTisarahla();
  else if (run.phase === "walata") meetingSuccess();
  else halt();
}

function halt() {
  showScene(0, true);
  button("“Who will read our letter in Walata?”", () => {
    reply = "Write to a merchant there. I can ask them to arrange a water party and be clear about where we will meet.";
    agreements();
  });
  button("“What if they never come?”", () => {
    reply = "My work is to carry the letter. Your guide can plan a way back if the meeting fails.";
    agreements();
  });
}

function agreements() {
  showScene(1, true, reply ? [["Takshif", reply]] : []);
  reply = "";
  line("Crossing purse", run.cash + " trial coins · " + saltLabel(run.salt) + " · camel condition " + run.vigor + " / 100 (minimum " + Campaign.MIN_VIGOR + " to depart).");
  if (run.attempts) line("Ledger", "Previous fees and provisions have already been spent. There is no second advance from Idris.");
  sourceNote("Source and model: Ibn Battuta reports paying a Massufa takshif 100 gold mithqals at Tasarahla and seeing the water party’s fires on night seven. Trial coin fees, camel condition threshold (" + Campaign.MIN_VIGOR + "), and the night-five checkpoint are model assumptions.");
  reflection("tisarahla", "Why does the caravan need both a messenger and a guide? When would you turn back?");

  const form = ledger(
    "<p>Road provisions cost 3 coins. Load includes equipment, salt, and water containers (loads above " + Campaign.HEAVY_LOAD + " units add camel strain).</p>" +
    "<label class=\"check\"><input type=\"checkbox\" name=\"guide\"> Required: hire the guide · 4 coins</label>" +
    "<label class=\"check\"><input type=\"checkbox\" name=\"letter\"> Required: hire the takshif and send the letter · 6 coins</label>" +
    "<label class=\"check\"><input type=\"checkbox\" name=\"rest\"> Rest the camels for a day · 2 coins (+12 condition)</label>" +
    "<label>Crew water<select name=\"water\"><option value=\"7\">7 nights · 1 coin (below fallback minimum)</option><option value=\"8\">8 nights · 2 coins</option><option value=\"10\">10 nights · 4 coins</option></select></label>" +
    "<p data-total aria-live=\"polite\"></p>",
    refresh
  );
  form.elements.guide.checked = act3.guide;
  form.elements.letter.checked = act3.letter;
  form.elements.water.value = act3.water;
  form.elements.rest.checked = act3.rest;
  const packing = document.createElement("section");
  packing.className = "sr4-pack";
  form.append(packing);
  const feedback = statusBox();

  function refresh() {
    act3 = {
      guide: form.elements.guide.checked,
      letter: form.elements.letter.checked,
      water: Number(form.elements.water.value),
      rest: form.elements.rest.checked
    };
    const plan = Campaign.agreement(run, act3);
    const projectedVigor = Math.min(100, run.vigor + (act3.rest ? 12 : 0));
    form.querySelector("[data-total]").textContent =
      plan.mass + " / " + Campaign.MAX_LOAD + " load units · " + plan.cash + " coins left · camel condition " + projectedVigor + " / 100.";
    Campaign.journey.renderPacking(packing, Campaign.journey.packing("tisarahla", plan, [
      {label:"Equipment and provisions",units:56},{label:"Crew water and containers",units:5*act3.water},
      {label:"Salt slabs",units:19*run.salt}
    ],plan.cash));
    feedback.textContent = Campaign.playability.planMessage(plan);
    feedback.classList.toggle("sr4-plan-ok", !plan.issues.length);
    return plan;
  }
  refresh();

  button("Confirm the agreement and depart", () => {
    const plan = refresh();
    if (plan.issues.length) {
      feedback.textContent = "Idris: " + plan.issues.join(" ");
      return;
    }
    const start = run.days.length;
    const accepted = Campaign.depart(run, act3);
    if (accepted.issues.length) return;
    Campaign.trace.append(run, "depart", { ...act3 });
    save();
    travel("depart", start, rendezvous);
  }, true);
  if (run.phase === "returned") button("Close the expedition here", closeAtHalt);
  if (Campaign.feasibility) Campaign.feasibility.mount(controls, { cash: run.cash, vigor: run.vigor, salt: run.salt });
}

function rendezvous() {
  if (run.event === "on-time") {
    const start = run.days.length;
    if (!Campaign.arrive(run)) return;
    Campaign.trace.append(run, "auto-arrive");
    save();
    travel("auto-arrive", start, () => meetingSuccess(true));
    return;
  }
  showScene(2, true);
  line("Crew water", run.water + " nights left. Waiting two nights uses two; returning to Tisarahla needs three.");
  line("Decision preview", Campaign.playability.waitingMessage(run.water));
  const feedback = statusBox();
  button("“Wait at the agreed point until night seven.”", () => {
    const start = run.days.length;
    const issue = Campaign.wait(run);
    if (issue) {
      feedback.textContent = "Guide: " + issue + " Turn back while we can.";
      return;
    }
    Campaign.trace.append(run, "wait");
    save();
    travel("wait", start, () => {
      if (run.phase === "missed") missed();
      else meetingSuccess(false);
    });
  }, true);
  button("“Turn back with the guide while we have water.”", turnBack);
}

function missed() {
  showScene(2);
  view("place").textContent = "Agreed meeting point · night seven";
  chapterTitle.textContent = "A missed rendezvous";
  text.replaceChildren();
  Campaign.dialogue.mount(text, controls, [
    ["Guide", "Still no fire. We have " + run.water + " nights of crew water left and need three to return."],
    ["Idris", "We honored our agreement. Now let’s get everyone back to water."]
  ]);
  button("Return to Tisarahla", turnBack, true);
}

function turnBack() {
  const start = run.days.length;
  if (!Campaign.retreat(run)) return;
  Campaign.trace.append(run, "retreat");
  save();
  travel("retreat", start, backAtTisarahla);
}

function backAtTisarahla() {
  showScene(0);
  chapterTitle.textContent = "A safe return";
  view("place").textContent = "Tisarahla · return";
  text.replaceChildren();
  Campaign.dialogue.mount(text, controls, [["Narrator", "After three nights on the return leg, the crew refills at the water stop."]]);
  line("Expedition ledger", run.days.length + " days elapsed · " + run.cash + " coins left · camel condition " + run.vigor + " / 100. Fees and provisions from the attempt remain spent.");
  button("Plan another attempt", agreements, true);
  button("Close the expedition here", closeAtHalt);
}

function closeAtHalt() {
  showScene(0);
  chapterTitle.textContent = "Closing the account at Tisarahla";
  text.replaceChildren();
  line("Tariq", "Mother, we turned back in time. I can still tell you where the money went and who helped bring the caravan back.", "closing-letter");
  expeditionCard("Safe at Tisarahla · Walata not reached", 0, 0, run.cash, 0, run.salt, 0);
  Campaign.clear();
  button("Print expedition card", () => window.print(), true);
  link("Replay same seed (" + run.seed + ")", "act-1.html?seed=" + encodeURIComponent(run.seed));
  link("Return to the prologue", "index.html");
}

function meetingSuccess(early = run.event === "on-time") {
  showScene(3, !early);
  if (early) {
    view("place").textContent = "Rendezvous · night five";
    text.replaceChildren();
    Campaign.dialogue.mount(text, controls, [
      ["Narrator", "Fires are already burning at the agreed point. The water party has arrived on time."],
      ["Tariq", "The letter reached the right hands. Now we can refill and go on."]
    ]);
  }
  line("Tariq’s ledger", saltLabel(run.salt) + " and " + run.cash + " trial coins remain on arrival. We have crossed " + run.days.length + " recorded days.");
  continueGame("Continue to Act IV · Walata", 4);
  link("Return to the prologue", "index.html");
}

// --- ACT IV: WALATA ---
function resumeWalata() {
  if (run.settlement) finish(Campaign.market(run, run.settlement.sold, run.settlement.route), run.settlement.onward);
  else walataGate();
}

function walataGate() {
  showScene(0);
  line("Arrival tally", saltLabel(run.salt) + ", " + run.cash + " trial coins, and the caravan together.");
  button("Count the cargo and meet the buyer", buyer, true);
}

function buyer() {
  showScene(1);
  if (run.salt === 0) line("Tariq", "We arrived without salt for sale. I still want to understand your offer.");
  button("“Why is the second slab worth less here?”", () => {
    reply = ["Merchant", "I have a buyer for the first. The second takes up space and ties up my money until another customer comes."];
    market();
  });
  button("“What would it take to continue to Malli?”", () => {
    reply = ["Idris", "A guide of your own gets you there faster. A shared caravan needs a smaller advance, but the organizer takes a share when the salt sells."];
    market();
  });
}

function market() {
  showScene(2);
  if (reply) line(...reply);
  sourceNote("Source and model: Ibn Battuta reports 8–10 gold mithqals per camel-load (2 slabs) at Iwalatan (Walata) and 20–30, sometimes 40, at Malli (~24 days brisk travel). Trial coins per slab, the second-slab discount, and route terms are model assumptions.");
  sourceLink("Read the price passage in the Riḥla (Fordham / Gibb 1929)", PRICE_SOURCE);
  reflection("walata", "Would you sell at Walata or carry salt to Malli? Which cost or risk matters most?");

  const form = ledger(
    "<label>Salt to sell in Walata<select name=\"sale\"></select></label>" +
    "<label>Compare an onward plan<select name=\"route\">" +
    "<option value=\"shared\">Shared caravan · 18 coins now, 12 per slab from a future sale</option>" +
    "<option value=\"guided\">Hire a guide · 55 coins now, no sales commission</option>" +
    "</select></label>" +
    "<p data-total aria-live=\"polite\"></p><p data-comparison></p><p data-onward role=\"status\"></p>",
    refresh
  );
  const f = form.elements;
  for (let n = 0; n <= run.salt; n++) {
    f.sale.add(new Option(n === 0 ? "No sale" : saltLabel(n) + " · " + Campaign.local[n] + " trial coins", n));
  }
  f.sale.value = saleQuantity;
  f.route.value = onwardRoute;
  const feedback = statusBox();

  function refresh() {
    saleQuantity = Number(f.sale.value);
    onwardRoute = f.route.value;
    const r = Campaign.market(run, saleQuantity, onwardRoute);
    form.querySelector("[data-total]").textContent =
      r.revenue + " coins from sale · " + r.cash + " coins at settlement · " + saltLabel(r.unsold) + " held.";
    form.querySelector("[data-comparison]").textContent = r.unsold
      ? r.route.days + " modeled travel days. Selling the rest here would bring " + r.immediate + " coins. To match that after journey costs" +
        (r.discount ? " and a " + r.discount + "-coin second-slab discount" : "") +
        ", Malli’s first-slab offer must reach " + Number(r.breakEvenFirstSlab.toFixed(1)) + " coins. At modeled first-slab offers of " +
        Campaign.quotes[0] + "–" + Campaign.quotes[Campaign.quotes.length - 1] + ", going on changes proceeds by " +
        signed(r.low) + " to " + signed(r.high) + " coins versus selling here."
      : "There is no salt held for the onward trade.";
    const issues = Campaign.playability.onwardIssues(r);
    form.querySelector("[data-onward]").textContent = "Settle here: available. Onward commitment: " + (issues.length ? issues.join(" ") : "eligible; reserve " + r.route.cost + " coins, leaving " + (r.cash - r.route.cost) + " available. No future sale has occurred.");
    feedback.textContent = "";
    return r;
  }
  refresh();

  button("Settle the account at Walata", () => finish(refresh(), false), true);
  button("Set aside funds and commit to Malli", () => {
    const r = refresh();
    const issues = Campaign.playability.onwardIssues(r);
    if (issues.length) {
      feedback.textContent = "Idris: " + issues.join(" ");
      return;
    }
    finish(r, true);
  });
}

function finish(result, onward) {
  resumeResults = { result, onward };
  run.settlement = { sold: result.sold, route: onwardRoute, onward };
  showScene(3);
  const reserve = onward ? result.route.cost : 0;
  if (onward) {
    line("Idris", result.route.label + " is in the ledger. We have set aside the purse. Write home before we leave.");
  } else {
    line("Idris", result.sold
      ? "The Walata bargain is in the ledger. Write home about the cargo and what the road cost us."
      : "We crossed with the caravan together. Write home about that, and mark the account as it stands.");
  }
  expeditionCard(
    "Safe arrival at Walata",
    run.salt,
    result.sold,
    result.cash,
    result.revenue,
    result.unsold,
    reserve,
    onward ? result.route.label + " toward Malli" : "Settle at Walata"
  );
  const familyLine =
    result.net > 0 ? "There is a little left after what we spent." :
    result.net < 0 ? "The account is still short of what we put into it." :
    "We returned exactly what we put into the purse.";
  line("Tariq", onward
    ? "Mother, we reached Walata together. I’ve counted what we have and set aside what the next road will cost. I’ll write again when that road is behind us."
    : "Mother, I’m writing from Walata. " + familyLine + " I can tell you who stood beside me, and I can tell you what every coin cost.",
    "closing-letter"
  );
  // Clear session storage at campaign completion (AGENTS.md Rule 1); in-memory resumeResults allows epilogue/compare before leaving.
  Campaign.clear();
  button("Read the closing passage (1324 context)", epilogue, true);
  button("Print expedition card", () => window.print());
  button("Compare another Walata decision", () => {
    delete run.settlement;
    save();
    market();
  });
  link("Replay same seed (" + run.seed + ")", "act-1.html?seed=" + encodeURIComponent(run.seed));
}

function expeditionCard(arrivalText, delivered, sold, cash, revenue, unsold, reserve, decision = "End the expedition here") {
  Campaign.playability.hide(view("expedition-status"));
  const card = document.createElement("section");
  card.className = "expedition";
  const ledgerBox = document.createElement("div");
  ledgerBox.className = "ledger final-ledger";
  const heading = document.createElement("h3");
  heading.textContent = "Expedition card · seed " + run.seed;
  const details = document.createElement("dl");
  for (const [label, value] of [
    ["Arrival status", arrivalText],
    ["Decision", decision],
    ["Cargo delivered to Walata", saltLabel(delivered)],
    ["Cargo sold", saltLabel(sold)],
    ["Unsold cargo held", saltLabel(unsold)],
    ["Sale proceeds", revenue + " trial coins"],
    ["Cash at settlement", cash + " trial coins"],
    ["Opening purse plus Idris’s advances", run.funding + " trial coins"],
    ["Net cash return", signed(cash - run.funding) + " trial coins"],
    ["Reserved for onward travel", reserve + " trial coins"],
    ["Cash available after reserve", (cash - reserve) + " trial coins"],
    ["Days recorded", String(run.days.length)]
  ]) {
    const term = document.createElement("dt");
    const def = document.createElement("dd");
    term.textContent = label;
    def.textContent = value;
    details.append(term, def);
  }
  const note = document.createElement("p");
  note.textContent = "Safe arrival, delivered cargo, and net cash return are reported separately. Net cash return subtracts opening funds and Idris’s advances (" + run.funding + " coins) from cash at settlement; unsold salt carries no cash value here.";
  ledgerBox.append(heading, details, note);
  card.append(ledgerBox);
  if (Campaign.artwork) card.append(Campaign.artwork.strata(run.days));
  card.append(crossingRecord());

  const notes = document.createElement("div");
  notes.className = "exp-notes";
  const notesTitle = document.createElement("h3");
  notesTitle.textContent = "Milestone reflections";
  notes.append(notesTitle);
  for (const [k, label] of [["taghaza", "Taghaza"], ["tisarahla", "Tisarahla"], ["walata", "Walata"]]) {
    const p = document.createElement("p");
    p.textContent = label + " · " + ((run.notes[k] && run.notes[k].trim()) || "No reflection entered.");
    notes.append(p);
  }
  card.append(notes);
  const trace = Campaign.trace.complete(run, {
    reached: run.phase === "walata", delivered, sold, held: unsold, revenue, cash,
    funding: run.funding, net: cash - run.funding, reserve, days: run.days.length
  });
  Campaign.trace.mount(card, trace);
  if (Campaign.classroom) Campaign.classroom.mount(card, run, { reached: run.phase === "walata", net: cash - run.funding });
  if (trace && Campaign.classroom?.forRun(run)) Campaign.resultExport?.mount(card, run.classroom.exportRunId, trace.trace);
  text.append(card);
}

function crossingRecord() {
  const box = document.createElement("section");
  box.className = "crossing";
  const title = document.createElement("h3");
  title.textContent = "Day-by-day crossing";
  const legend = document.createElement("p");
  legend.textContent = "Tile fill shows crew water (blue 4+ nights, amber 1–3, red 0, neutral untracked). Bottom bar shows camel condition (green 75+, amber 65–74, red below 65).";
  const context = document.createElement("p");
  context.textContent = "Ibn Battuta provides journey durations and the water rendezvous. Daily water, camel condition, events, and costs are model assumptions.";
  const strip = document.createElement("ol");
  strip.className = "day-strip";
  strip.setAttribute("aria-label", "Daily crew water and camel condition");
  const breakdown = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "Read daily entries (auto-expanded when printing)";
  const table = document.createElement("table");
  table.innerHTML = "<thead><tr><th>Day</th><th>Stage</th><th>Crew water</th><th>Camel condition</th></tr></thead><tbody></tbody>";
  const body = table.querySelector("tbody");

  for (const [i, d] of run.days.entries()) {
    const tile = document.createElement("li");
    tile.dataset.water = d.water === null ? "untracked" : d.water >= 4 ? "ok" : d.water > 0 ? "low" : "none";
    tile.dataset.vigor = d.vigor >= 75 ? "high" : d.vigor >= Campaign.MIN_VIGOR ? "mid" : "low";
    const water = d.water === null ? "Untracked" : d.water + " nights";
    tile.textContent = String(i + 1);
    tile.title = "Day " + (i + 1) + ": " + d.stage + ", water " + water + ", camel condition " + d.vigor;
    tile.setAttribute("aria-label", tile.title);
    strip.append(tile);

    const row = body.insertRow();
    for (const val of [i + 1, d.stage, water, d.vigor + " / 100"]) {
      row.insertCell().textContent = String(val);
    }
  }
  breakdown.append(summary, table);
  box.append(title, legend, strip, context, breakdown);
  return box;
}

function epilogue() {
  showScene(3);
  Campaign.playability.hide(view("expedition-status"));
  view("place").textContent = "From Kitāb al-ʿIbar · 1324 historical comparison";
  chapterTitle.textContent = "Mansa Musa’s pilgrimage, 1324";
  view("caption").textContent = "Dated comparison beside Tariq’s fictional 1352 Walata ledger";
  text.replaceChildren();
  sourceNote("Why this comparison appears here: Twenty-eight years before Ibn Battuta’s 1352 crossing, Mali’s ruler Mansa Musa crossed the Sahara to Cairo. The passage below is a later chronicler’s informant report—not an audited fiscal inventory—showing why Saharan trade attracted northern merchants.");
  quotePair(
    "This king, Mansa Musa, came from his country with eighty loads of uncoined gold, each load weighing three qintars.",
    "جاء هذا الملك منسا موسى من بلده بثمانين حملا من التبر كل حمل ثلاثة قناطير."
  );
  line("Ibn Khaldun", "Kitāb al-ʿIbar (reporting the words of al-Ḥājj Yūnus; English rendering from the Arabic). A qintar was a large medieval weight unit whose exact standard varied by region.");
  sourceLink("Read the Arabic passage in Kitāb al-ʿIbar (web mirror)", KHALDUN_SOURCE);
  if (resumeResults) button("Return to the expedition card", () => finish(resumeResults.result, resumeResults.onward));
  button("Compare another Walata decision", () => {
    delete run.settlement;
    save();
    market();
  });
  link("Return to the prologue", "index.html", true, () => Campaign.clear());
}

// Expand daily Crossing Mosaic table automatically when printing.
window.addEventListener("beforeprint", () => {
  document.querySelectorAll(".crossing details").forEach(d => { d.open = true; });
});

// Preserve active ?run=main on footer chapter navigation links
document.querySelectorAll("[data-act-link]").forEach(a => {
  a.href = "act-" + a.dataset.actLink + ".html?run=" + runParam;
});

document.title = "The Salt-Road Apprentice · Act " + act.roman;
view("series").textContent = "The Salt-Road Apprentice · Act " + act.roman;
view("act-name").textContent = act.title;
view("location").textContent = act.place;
view("arabic-source").href = act.arabicSource;
view("travel-account").href = SOURCE_EN;
opening();
})();
