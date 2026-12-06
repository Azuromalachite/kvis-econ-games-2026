(() => {
"use strict";

const SEED_RE = /^[a-z0-9][a-z0-9-]{0,23}$/;
const SEEDS = ["cedar", "flint", "copper"];

// Named classroom presets preserve fixed route conditions and first-four rendezvous draws.
// Attempts >= 5 and any other valid seed string draw deterministically from FNV-1a + mulberry32.
const PRESETS = {
  cedar:  { demand: "steady", heat: true,  draws: ["late", "late", "on-time", "missed"] },
  flint:  { demand: "weak",   heat: false, draws: ["late", "on-time", "missed", "late"] },
  copper: { demand: "strong", heat: true,  draws: ["missed", "late", "on-time", "late"] }
};

const KIT_ORDER = ["plain", "dates", "trade", "heavy"];
const KITS = {
  plain: {
    id: "plain",
    label: "No trade cargo",
    mass: 0,
    cost: 0,
    wear: n => (n % 4 === 0 ? -1 : 0),
    sales: { weak: 0, steady: 0, strong: 0 }
  },
  dates: {
    id: "dates",
    label: "Sijilmasa date sacks",
    mass: 22,
    cost: 6,
    wear: n => (n % 3 === 0 || n === 25 ? -1 : 0),
    sales: { weak: 5, steady: 7, strong: 9 }
  },
  trade: {
    id: "trade",
    label: "Modest cloth & date bundle",
    mass: 38,
    cost: 12,
    wear: n => (n % 2 === 0 ? -1 : 0),
    sales: { weak: 10, steady: 14, strong: 17 }
  },
  heavy: {
    id: "heavy",
    label: "Full date & cloth load",
    mass: 50,
    cost: 14,
    wear: n => -(n % 2 === 0 ? 1 : 0) - (n % 6 === 0 ? 1 : 0),
    sales: { weak: 9, steady: 18, strong: 23 }
  }
};

const EXTRA_FORAGE = {
  mass: 14,
  cost: 1,
  label: "Extra camel forage at Sijilmasa"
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
const key = name => "kvis04:campaign-v3:" + name;
const legacyKey = name => "kvis04:campaign-v2:" + name;
const currentLoad = s => 56 + 5 * s.water + 19 * s.salt;

function normalizeSeed(raw) {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase();
  return SEED_RE.test(s) ? s : null;
}

function fnv1a32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function mulberry32(seedInt) {
  let t = (seedInt + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function unitDraw(seed, tag) {
  return mulberry32(fnv1a32(seed + ":" + tag));
}

function kitById(kitId) {
  if (typeof kitId !== "string" || !Object.hasOwn(KITS, kitId)) return null;
  const k = KITS[kitId];
  return {
    id: k.id,
    label: k.label,
    mass: k.mass,
    cost: k.cost,
    sales: { ...k.sales }
  };
}

function listKits() {
  return KIT_ORDER.map(id => kitById(id));
}

function profile(runOrSeed) {
  const raw = typeof runOrSeed === "string" ? runOrSeed : runOrSeed?.seed;
  const s = normalizeSeed(raw) || "cedar";
  let demand;
  let heat;
  if (Object.hasOwn(PRESETS, s)) {
    demand = PRESETS[s].demand;
    heat = PRESETS[s].heat;
  } else {
    const m = unitDraw(s, "market");
    demand = m < 0.30 ? "weak" : m < 0.70 ? "steady" : "strong";
    heat = unitDraw(s, "heat") < 0.65;
  }
  const prices = {
    plain: KITS.plain.sales[demand],
    dates: KITS.dates.sales[demand],
    trade: KITS.trade.sales[demand],
    heavy: KITS.heavy.sales[demand]
  };
  return {
    seed: s,
    demand,
    heat,
    cloth: prices.trade,
    prices
  };
}

function drawRendezvous(seed, attempt) {
  const s = normalizeSeed(seed) || "cedar";
  const rawA = Number(attempt);
  const n = Number.isFinite(rawA) ? Math.max(1, Math.trunc(rawA)) : 1;
  if (Object.hasOwn(PRESETS, s) && n <= PRESETS[s].draws.length) {
    return PRESETS[s].draws[n - 1];
  }
  const u = unitDraw(s, "draw:" + n);
  // Attempt 1 never returns "on-time" so no custom seed bypasses the Act III Night 5 checkpoint.
  if (n === 1) return u < 0.65 ? "late" : "missed";
  return u < 0.25 ? "on-time" : u < 0.75 ? "late" : "missed";
}

function day(s, stage, use = 0, change = 0, waterKnown = true) {
  s.water = Math.max(0, s.water - use);
  s.vigor = Math.max(0, Math.min(100, s.vigor + change));
  s.days.push({ stage, water: waterKnown ? s.water : null, vigor: s.vigor });
}

function simulateLeg1(kitId, extraForage, targetRun = null) {
  const kit = KITS[kitId];
  const forage = Boolean(extraForage);
  const sim = targetRun || { water: 0, vigor: 100, days: [] };
  // Leg 1 (25 days Sijilmasa -> Taghaza + 10 days Taghaza stop): elapsed days from Ibn Battuta;
  // daily vigor wear and extra forage buffering are model assumptions.
  for (let n = 1; n <= 25; n++) {
    const change = kit.wear(n) + (forage && n % 3 === 0 ? 1 : 0);
    day(sim, "Sijilmasa → Taghaza", 0, change, false);
  }
  for (let n = 1; n <= 10; n++) {
    day(sim, "Taghaza stop", 0, n % 3 === 0 ? 1 : 0, false);
  }
  return sim.vigor;
}

function act1Plan(reserve, kitId, extraForage = false) {
  if (typeof kitId !== "string" || !Object.hasOwn(KITS, kitId)) {
    return { mass: 0, funds: 0, projectedVigor: 0, issues: ["Choose a valid trade cargo option."] };
  }
  const kit = KITS[kitId];
  const forage = Boolean(extraForage);
  const mass = 84 + (reserve ? 24 : 0) + kit.mass + (forage ? EXTRA_FORAGE.mass : 0);
  const funds = 60 - 32 - (reserve ? 8 : 0) - kit.cost - (forage ? EXTRA_FORAGE.cost : 0);
  const issues = [];
  if (!reserve) issues.push("Your reserve water is missing. The load must include it and its skins.");
  if (mass > MAX_LOAD) issues.push("The load is " + (mass - MAX_LOAD) + " units over capacity. Adjust your cargo or extra forage.");
  if (funds < 6) issues.push("You have " + funds + " coins left. Keep at least 6 for trouble.");
  const projectedVigor = simulateLeg1(kitId, forage);
  return { mass, funds, projectedVigor, issues };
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
      sessionStorage.removeItem(legacyKey(name));
    } else {
      sessionStorage.removeItem(key("main"));
      sessionStorage.removeItem(key("practice"));
      sessionStorage.removeItem(legacyKey("main"));
      sessionStorage.removeItem(legacyKey("practice"));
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
    const earlyPhases = ["taghaza", "taghaza-short", "taghaza-returned"];
    const latePhases = ["halt", "meeting", "missed", "returned", "walata"];
    const attemptPhases = ["meeting", "missed", "returned", "walata"];
    if (
      s?.version !== 3 ||
      s.practice !== (name === "practice") ||
      typeof s.seed !== "string" || !SEED_RE.test(s.seed) ||
      typeof s.kit !== "string" || !Object.hasOwn(KITS, s.kit) ||
      typeof s.extraForage !== "boolean" ||
      act1Plan(true, s.kit, s.extraForage).issues.length > 0 ||
      !inRange(s.cash, 0, 200) ||
      !inRange(s.salt, 0, 2) ||
      !inRange(s.water, 0, 24) ||
      !inRange(s.vigor, 0, 100) ||
      !inRange(s.attempts, 0, 20) ||
      ![...earlyPhases, ...latePhases].includes(s.phase) ||
      !Array.isArray(s.days) || s.days.length > 180 ||
      !s.days.every(d => typeof d?.stage === "string" && d.stage.length <= 48 && (d.water === null || inRange(d.water, 0, 24)) && inRange(d.vigor, 0, 100)) ||
      !s.notes || ["taghaza", "tisarahla", "walata"].some(p => typeof s.notes[p] !== "string" || s.notes[p].length > 280)
    ) return null;
    if (earlyPhases.includes(s.phase) && s.funding !== 84) return null;
    if (latePhases.includes(s.phase) && s.funding !== 98) return null;
    if (attemptPhases.includes(s.phase)) {
      if (s.attempts < 1 || s.event !== drawRendezvous(s.seed, s.attempts)) return null;
    } else {
      if (s.attempts !== 0 || s.event !== null) return null;
    }
    if (s.load !== undefined && (!inRange(s.load, 0, MAX_LOAD) || s.load !== currentLoad(s))) return null;
    if (["taghaza-short", "meeting", "missed"].includes(s.phase) && (s.load === undefined || s.load !== currentLoad(s))) return null;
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

function create(seed, kit = "plain", practice = false, extraForage = false) {
  const safeSeed = normalizeSeed(seed) || "cedar";
  const safeKit = typeof kit === "string" && Object.hasOwn(KITS, kit) ? kit : "plain";
  const forage = Boolean(extraForage);
  const check = act1Plan(true, safeKit, forage);
  if (check.issues.length) {
    throw new RangeError("Illegal Act I packing plan: " + check.issues.join(" "));
  }
  const s = {
    version: 3,
    practice: Boolean(practice),
    seed: safeSeed,
    kit: safeKit,
    extraForage: forage,
    phase: "taghaza",
    cash: check.funds,
    funding: 84,
    salt: 0,
    water: 0,
    vigor: 100,
    attempts: 0,
    event: null,
    days: [],
    notes: { taghaza: "", tisarahla: "", walata: "" }
  };
  simulateLeg1(safeKit, forage, s);
  s.cash += 24 + profile(s).prices[safeKit];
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
  if (s.phase !== "halt" && s.phase !== "returned") {
    return { mass: 0, cash: s.cash, issues: ["Cannot depart Tisarahla from the current phase."] };
  }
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
  if (s.phase !== "meeting") return "Not at the night-five meeting point.";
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
  if ((s.phase !== "meeting" && s.phase !== "missed") || s.water < 3) return false;
  const heavy = s.load > HEAVY_LOAD;
  for (let n = 0; n < 3; n++) {
    day(s, "Return to Tisarahla", 1, heavy ? -2 : -1);
    s.load = currentLoad(s);
  }
  s.phase = "returned";
  return true;
}

function arrive(s) {
  if (s.phase !== "meeting" || (s.event !== "on-time" && s.event !== "late")) return false;
  s.water = 5;
  s.load = currentLoad(s);
  for (let n = 0; n < 2; n++) {
    day(s, "Water party → Walata", 1, -1);
    s.load = currentLoad(s);
  }
  s.phase = "walata";
  return true;
}

function practice(stage) {
  const s = create("cedar", "trade", true, false);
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
  seeds: [...SEEDS],
  kits: listKits(),
  kitById,
  EXTRA_FORAGE: { ...EXTRA_FORAGE },
  MAX_LOAD,
  HEAVY_LOAD,
  MIN_VIGOR,
  local: [...LOCAL_OFFERS],
  quotes: [...MALLI_QUOTES],
  routes: ROUTES,
  key,
  save,
  clear,
  load,
  normalizeSeed,
  act1Plan,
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
