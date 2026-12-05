(() => {
"use strict";

const SEEDS = ["cedar", "flint", "copper"];
// Each seed defines a deterministic keyed sequence of route conditions and Act III rendezvous draws.
// Unlike mod-3 cycling, retreating with minimum water does not guarantee an automatic on-time retry.
const VARIANTS = {
  cedar:  { cloth: 14, heat: true,  draws: ["late", "late", "on-time", "missed"] },
  flint:  { cloth: 10, heat: false, draws: ["late", "on-time", "missed", "late"] },
  copper: { cloth: 17, heat: true,  draws: ["missed", "late", "on-time", "late"] }
};

const MAX_LOAD = 160;
const HEAVY_LOAD = 130; // 2-slab loads (134-154 units) trigger heavy-load camel strain
const MIN_VIGOR = 65;   // Reachable camel condition floor at Tisarahla so Rest day is meaningful
const LOCAL_OFFERS = [0, 52, 95]; // Second slab discounted (52, then +43)
const MALLI_QUOTES = [72, 108, 140];
const MALLI_SECOND_DISCOUNT = 15;
const ROUTES = {
  guided: { cost: 55, commission: 0,  days: 24, label: "Hire a guide" },
  shared: { cost: 18, commission: 12, days: 30, label: "Share a caravan" }
};

const formatSalt = n => n + " salt " + (n === 1 ? "slab" : "slabs");
const inRange = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const key = name => "kvis04:campaign-v2:" + name;
const profile = s => VARIANTS[s.seed] || VARIANTS.cedar;
const currentLoad = s => 56 + 5 * s.water + 19 * s.salt;

function drawRendezvous(seed, attempt) {
  const list = (VARIANTS[seed] || VARIANTS.cedar).draws;
  const idx = Math.max(0, attempt - 1) % list.length;
  return list[idx];
}

function save(run) {
  try {
    sessionStorage.setItem(key(run.practice ? "practice" : "main"), JSON.stringify(run));
    return true;
  } catch {
    return false;
  }
}

function clear(name) {
  try {
    if (name) {
      sessionStorage.removeItem(key(name));
    } else {
      sessionStorage.removeItem(key("main"));
      sessionStorage.removeItem(key("practice"));
    }
    return true;
  } catch {
    return false;
  }
}

function load(name) {
  if (name !== "main" && name !== "practice") return null;
  try {
    const raw = sessionStorage.getItem(key(name));
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (
      s?.version !== 2 ||
      s.practice !== (name === "practice") ||
      !SEEDS.includes(s.seed) ||
      !["plain", "trade"].includes(s.kit) ||
      !inRange(s.cash, 0, 200) ||
      !inRange(s.salt, 0, 2) ||
      ![84, 98].includes(s.funding) ||
      !inRange(s.water, 0, 24) ||
      !inRange(s.vigor, 0, 100) ||
      !inRange(s.attempts, 0, 20) ||
      !["taghaza", "taghaza-short", "taghaza-returned", "halt", "meeting", "missed", "returned", "walata"].includes(s.phase) ||
      !Array.isArray(s.days) || s.days.length > 180 ||
      !s.days.every(d => typeof d?.stage === "string" && d.stage.length <= 48 && (d.water === null || inRange(d.water, 0, 24)) && inRange(d.vigor, 0, 100)) ||
      !s.notes || ["taghaza", "tisarahla", "walata"].some(p => typeof s.notes[p] !== "string" || s.notes[p].length > 280)
    ) return null;
    if (["taghaza-short", "meeting", "missed"].includes(s.phase) && !inRange(s.load, 0, MAX_LOAD)) return null;
    if ((s.phase === "meeting" || s.phase === "missed") && !["on-time", "late", "missed"].includes(s.event)) return null;
    if (s.settlement) {
      if (
        s.phase !== "walata" ||
        !inRange(s.settlement.sold, 0, s.salt) ||
        !Object.hasOwn(ROUTES, s.settlement.route) ||
        typeof s.settlement.onward !== "boolean"
      ) return null;
      const check = market(s, s.settlement.sold, s.settlement.route);
      if (s.settlement.onward && (check.unsold < 1 || check.cash < check.route.cost)) return null;
    }
    return s;
  } catch {
    return null;
  }
}

function day(s, stage, use = 0, change = 0, waterKnown = true) {
  s.water = Math.max(0, s.water - use);
  s.vigor = Math.max(0, Math.min(100, s.vigor + change));
  s.days.push({ stage, water: waterKnown ? s.water : null, vigor: s.vigor });
}

function create(seed, kit, practice = false) {
  const s = {
    version: 2,
    practice,
    seed: SEEDS.includes(seed) ? seed : "cedar",
    kit: kit === "trade" ? "trade" : "plain",
    phase: "taghaza",
    cash: kit === "trade" ? 8 : 20,
    funding: 84,
    salt: 0,
    water: 0,
    vigor: 100,
    attempts: 0,
    event: null,
    days: [],
    notes: { taghaza: "", tisarahla: "", walata: "" }
  };
  // Leg 1 (25 days Sijilmasa -> Taghaza + 10 days Taghaza stop): elapsed days from Ibn Battuta;
  // daily vigor wear is a model assumption illustrating heavier strain when carrying trade cloth.
  for (let n = 1; n <= 25; n++) day(s, "Sijilmasa → Taghaza", 0, n % (s.kit === "trade" ? 2 : 3) === 0 ? -1 : 0, false);
  for (let n = 1; n <= 10; n++) day(s, "Taghaza stop", 0, n % 3 === 0 ? 1 : 0, false);
  s.cash += 24 + (s.kit === "trade" ? profile(s).cloth : 0);
  return s;
}

function saltPlan(s, water, salt) {
  const mass = 56 + 5 * water + 19 * salt;
  const cash = s.cash - 7 - (water - 5) - 5 * salt;
  const issues = [];
  if (water < 10) issues.push("Pack at least ten nights of crew water.");
  if (mass > MAX_LOAD) issues.push("The camel is overloaded by " + (mass - MAX_LOAD) + " load units.");
  if (cash < 6) issues.push("Leave at least six coins in the contingency purse.");
  return { mass, cash, issues };
}

function travelFromTaghaza(s, first, last) {
  const heat = profile(s).heat;
  for (let n = first; n <= last; n++) {
    const hot = heat && (n === 7 || n === 8);
    const heavy = s.load > HEAVY_LOAD;
    day(s, hot ? "Dry crossing · heat" : "Taghaza → Tisarahla", hot ? 2 : 1, -(1 + Number(heavy) + Number(hot) * 2));
    s.load = currentLoad(s);
  }
}

function completeTaghaza(s) {
  s.cash += 14;
  s.funding += 14;
  s.water = 0;
  s.load = currentLoad(s);
  for (let n = 0; n < 3; n++) day(s, "Tisarahla stop", 0, 2, false);
  s.phase = "halt";
}

function startTaghaza(s, water, salt) {
  const p = saltPlan(s, water, salt);
  if (s.phase !== "taghaza" || p.issues.length) return false;
  s.water = water;
  s.salt = salt;
  s.cash = p.cash;
  s.load = p.mass;
  if (profile(s).heat && water < 12) {
    travelFromTaghaza(s, 1, 6);
    s.phase = "taghaza-short";
  } else {
    travelFromTaghaza(s, 1, 10);
    completeTaghaza(s);
  }
  return true;
}

function buyEmergencyWater(s) {
  if (s.phase !== "taghaza-short") return { ok: false, reason: "Not at the camp-six water stop." };
  const liveMass = currentLoad(s);
  if (s.cash < 3) return { ok: false, reason: "You need 3 coins for the water transfer." };
  if (liveMass + 10 > MAX_LOAD) return { ok: false, reason: "Adding two nights of water exceeds the 160-unit camel load." };
  s.cash -= 3;
  s.water += 2;
  s.load = currentLoad(s);
  s.emergencyPaid = true;
  travelFromTaghaza(s, 7, 10);
  completeTaghaza(s);
  return { ok: true, reason: null };
}

function quitTaghaza(s) {
  if (s.phase !== "taghaza-short" || s.water < 3) return false;
  for (let n = 0; n < 3; n++) day(s, "Return to caravan cache", 1, -2);
  s.load = currentLoad(s);
  s.phase = "taghaza-returned";
  return true;
}

function agreement(s, { guide, letter, water, rest }) {
  const mass = 56 + 5 * water + 19 * s.salt;
  const cash = s.cash - 3 - (water - 6) - (guide ? 4 : 0) - (letter ? 6 : 0) - (rest ? 2 : 0);
  const issues = [];
  if (!guide) issues.push("Hire a guide to stay with the caravan.");
  if (!letter) issues.push("Hire the takshif and give him the letter to Walata.");
  if (water < 8) issues.push("Carry at least eight nights of water: five to the checkpoint and three for the fallback.");
  if (mass > MAX_LOAD) issues.push("The camel is overloaded.");
  if (cash < 0) issues.push("You need " + (-cash) + " more coins to fund this departure.");
  if (s.vigor + (rest ? 12 : 0) < MIN_VIGOR) {
    issues.push("Camel condition (" + s.vigor + "/100) is below " + MIN_VIGOR + ". Rest the camels for a day before departing.");
  }
  return { mass, cash, issues };
}

function depart(s, plan) {
  const result = agreement(s, plan);
  if (result.issues.length) return result;
  s.cash = result.cash;
  if (plan.rest) day(s, "Rest at Tisarahla", 0, 12, false);
  s.water = plan.water;
  s.attempts++;
  s.event = drawRendezvous(s.seed, s.attempts);
  s.load = result.mass;
  const heavy = s.load > HEAVY_LOAD;
  for (let n = 1; n <= 5; n++) {
    day(s, "Tisarahla → meeting point", 1, heavy ? -2 : -1);
    s.load = currentLoad(s);
  }
  s.phase = "meeting";
  return result;
}

function wait(s) {
  if (s.water < 5) return "Waiting would leave " + (s.water - 2) + " nights of water. Keep three nights for the way back.";
  for (let n = 0; n < 2; n++) {
    day(s, "Waiting for the water party", 1, -1);
    s.load = currentLoad(s);
  }
  if (s.event === "missed") {
    s.phase = "missed";
    return null;
  }
  arrive(s);
  return null;
}

function retreat(s) {
  if (s.water < 3) return false;
  const heavy = s.load > HEAVY_LOAD;
  for (let n = 0; n < 3; n++) {
    day(s, "Return to Tisarahla", 1, heavy ? -2 : -1);
    s.load = currentLoad(s);
  }
  s.phase = "returned";
  return true;
}

function arrive(s) {
  s.water = 5;
  s.load = currentLoad(s);
  for (let n = 0; n < 2; n++) {
    day(s, "Water party → Walata", 1, -1);
    s.load = currentLoad(s);
  }
  s.phase = "walata";
}

function practice(stage) {
  const s = create("cedar", "trade", true);
  if (stage >= 3) startTaghaza(s, 12, 2);
  if (stage === 4) {
    depart(s, { guide: true, letter: true, water: 10, rest: true });
    wait(s);
  }
  return s;
}

function market(s, sold, routeName) {
  const revenue = LOCAL_OFFERS[sold];
  const cash = s.cash + revenue;
  const unsold = s.salt - sold;
  const route = ROUTES[routeName];
  const immediate = LOCAL_OFFERS[s.salt] - revenue;
  const discount = unsold > 1 ? MALLI_SECOND_DISCOUNT : 0;
  // Net gain vs selling remaining slabs in Walata at first-slab Malli offer q:
  // unsold * (q - commission) - discount - route.cost - immediate
  const low = route && unsold ? unsold * (MALLI_QUOTES[0] - route.commission) - discount - route.cost - immediate : null;
  const high = route && unsold ? unsold * (MALLI_QUOTES[MALLI_QUOTES.length - 1] - route.commission) - discount - route.cost - immediate : null;
  // Exact first-slab Malli offer required to break even after second-slab discount, commission, and route cost
  const breakEvenFirstSlab = route && unsold ? (immediate + route.cost + discount) / unsold + route.commission : null;
  return {
    revenue,
    cash,
    unsold,
    sold,
    route,
    immediate,
    low,
    high,
    breakEvenFirstSlab,
    discount,
    net: cash - s.funding
  };
}

window.KVIS04 = {
  seeds: SEEDS,
  variants: VARIANTS,
  MAX_LOAD,
  HEAVY_LOAD,
  MIN_VIGOR,
  local: LOCAL_OFFERS,
  quotes: MALLI_QUOTES,
  routes: ROUTES,
  key,
  save,
  clear,
  load,
  create,
  profile,
  currentLoad,
  drawRendezvous,
  saltPlan,
  startTaghaza,
  buyEmergencyWater,
  quitTaghaza,
  agreement,
  depart,
  wait,
  arrive,
  retreat,
  practice,
  formatSalt,
  market
};
})();
