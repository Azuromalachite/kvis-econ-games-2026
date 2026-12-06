import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const DEFAULT_DIR = fileURLToPath(new URL("../../projects/04", import.meta.url));
const dir = process.env.WEEK4_DIR || DEFAULT_DIR;

function loadEngine() {
  const store = new Map();
  const sessionStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: k => { store.delete(k); },
    _store: store,
  };
  const win = {};
  const ctx = vm.createContext({ window: win, sessionStorage, Object, Array, Number, String, Boolean, Math, JSON });
  vm.runInContext(readFileSync(path.join(dir, "campaign.js"), "utf8"), ctx);
  return { K: win.KVIS04, store };
}

test("keyed draws are deterministic per (seed, attempt) and flint does not skip Night 5", () => {
  const { K } = loadEngine();
  assert.equal(K.drawRendezvous("cedar", 1), "late");
  assert.equal(K.drawRendezvous("cedar", 2), "late");
  assert.equal(K.drawRendezvous("flint", 1), "late");
  assert.equal(K.drawRendezvous("copper", 1), "missed");
  assert.equal(K.drawRendezvous("copper", 2), "late");
});

test("container-inclusive payload blocks overloaded 3-slab Taghaza departure and under-funded purses", () => {
  const { K } = loadEngine();
  const s = K.create("cedar", "plain");
  const over = K.saltPlan(s, 10, 3);
  assert.ok(over.mass > K.MAX_LOAD);
  assert.ok(over.issues.some(m => m.includes("overloaded")));
  assert.equal(K.startTaghaza(s, 10, 3), false);

  s.cash = 10;
  const broke = K.saltPlan(s, 10, 1);
  assert.ok(broke.issues.some(m => m.includes("contingency purse")));
});

test("emergency water at camp 6 uses live post-consumption load, not stale departure mass", () => {
  const { K } = loadEngine();
  const s = K.create("cedar", "trade");
  // water=10, salt=2 -> departure mass = 56 + 50 + 38 = 144. After 6 days, water=4 -> live mass = 114.
  assert.equal(K.startTaghaza(s, 10, 2), true);
  assert.equal(s.phase, "taghaza-short");
  assert.equal(s.water, 4);
  assert.equal(K.currentLoad(s), 114);
  const res = K.buyEmergencyWater(s);
  assert.equal(res.ok, true);
  assert.equal(s.phase, "halt");
  assert.equal(s.emergencyPaid, true);
});

test("camel condition is reachable below MIN_VIGOR on heavy 2-slab runs so Rest day is binding and useful", () => {
  const { K } = loadEngine();
  const s = K.create("copper", "trade");
  assert.equal(K.startTaghaza(s, 12, 2), true);
  assert.equal(s.phase, "halt");
  // Heavy 2-slab hot crossing drains vigor to 78 at halt; after a failed Act III attempt it falls to 63 (< MIN_VIGOR = 65).
  const firstDepart = K.depart(s, { guide: true, letter: true, water: 10, rest: false });
  assert.equal(firstDepart.issues.length, 0);
  assert.equal(K.wait(s), null);
  assert.equal(s.phase, "missed");
  assert.equal(K.retreat(s), true);
  assert.equal(s.phase, "returned");
  assert.ok(s.vigor < K.MIN_VIGOR, `Expected vigor < ${K.MIN_VIGOR}, got ${s.vigor}`);

  const noRest = K.agreement(s, { guide: true, letter: true, water: 10, rest: false });
  assert.ok(noRest.issues.some(m => m.includes("Camel condition")), "Departure without Rest must be blocked");

  const withRest = K.agreement(s, { guide: true, letter: true, water: 10, rest: true });
  assert.equal(withRest.issues.length, 0, "Rest day must restore camel condition above MIN_VIGOR");
});

test("Act III funded-departure guard blocks unpaid fees and wait() preserves 3-night return margin", () => {
  const { K } = loadEngine();
  const s = K.create("cedar", "plain");
  K.startTaghaza(s, 12, 1);
  s.cash = 5;
  const unfunded = K.agreement(s, { guide: true, letter: true, water: 8, rest: false });
  assert.ok(unfunded.issues.some(m => m.includes("more coins")));

  const s2 = K.create("cedar", "plain");
  K.startTaghaza(s2, 12, 1);
  K.depart(s2, { guide: true, letter: true, water: 8, rest: false });
  assert.equal(s2.water, 3);
  const waitErr = K.wait(s2);
  assert.ok(typeof waitErr === "string" && waitErr.includes("Keep three nights"));
  assert.equal(K.retreat(s2), true);
  assert.equal(s2.phase, "returned");
});

test("Walata load-dependent pricing and 2-slab Malli first-slab break-even are mathematically consistent", () => {
  const { K } = loadEngine();
  const s = K.practice(4);
  assert.equal(s.phase, "walata");
  assert.equal(s.salt, 2);

  // Declining marginal offer in Walata: 52 for 1st slab, +43 for 2nd slab (95 total)
  assert.equal(K.local[1], 52);
  assert.equal(K.local[2] - K.local[1], 43);

  // 2 unsold slabs on shared route (cost=18, commission=12, discount=15, immediate=95):
  // Exact first-slab break-even q satisfies 2*(q - 12) - 15 - 18 - 95 = 0 => q = 76
  const m = K.market(s, 0, "shared");
  assert.equal(m.breakEvenFirstSlab, 76);
  // At quotes[0] = 72 (< 76), net change must be negative (-8)
  assert.equal(m.low, -8);
  assert.ok(K.quotes[0] < m.breakEvenFirstSlab && m.low < 0);
  // Verify exact zero gain at q = breakEvenFirstSlab
  const gainAtBreakEven = m.unsold * (m.breakEvenFirstSlab - m.route.commission) - m.discount - m.route.cost - m.immediate;
  assert.equal(gainAtBreakEven, 0);
});

test("sessionStorage validates version + settlement invariants and clears cleanly", () => {
  const { K, store } = loadEngine();
  const s = K.practice(4);
  s.practice = false;
  assert.equal(K.save(s), true);
  assert.ok(K.load("main"));

  // Corrupted version rejected
  store.set(K.key("main"), JSON.stringify({ ...s, version: 1 }));
  assert.equal(K.load("main"), null);

  // Invalid onward settlement (no unsold salt) rejected
  store.set(K.key("main"), JSON.stringify({ ...s, settlement: { sold: 2, route: "shared", onward: true } }));
  assert.equal(K.load("main"), null);

  // Valid save then clear removes keys
  K.save(s);
  assert.equal(K.clear("main"), true);
  assert.equal(K.load("main"), null);
});

test("all four Act I cargo kits depart legally with reserve water, extraForage guards overload/purse, and projectedVigor matches create()", () => {
  const { K } = loadEngine();
  assert.equal(K.kits.length, 4);
  const vigors = [];
  for (const kit of K.kits) {
    const plan = K.act1Plan(true, kit.id, false);
    assert.equal(plan.issues.length, 0, `Act I kit ${kit.id} should be legally departable`);
    const run = K.create("cedar", kit.id, false, false);
    assert.equal(run.vigor, plan.projectedVigor, `projectedVigor drifted from create().vigor for ${kit.id}`);
    vigors.push(run.vigor);

    const noRes = K.act1Plan(false, kit.id, false);
    assert.ok(noRes.issues.some(m => m.includes("reserve water")));
  }
  // Heavier cargo bundles strictly trade off Leg 1 camel vigor
  assert.ok(vigors[0] > vigors[1] && vigors[1] > vigors[2] && vigors[2] > vigors[3], `Expected strictly decreasing vigor: ${vigors}`);

  // heavy + extraForage exercises both capacity and contingency purse guards, and create() rejects it explicitly
  const heavyForage = K.act1Plan(true, "heavy", true);
  assert.ok(heavyForage.mass > K.MAX_LOAD);
  assert.ok(heavyForage.funds < 6);
  assert.ok(heavyForage.issues.some(m => m.includes("over capacity")));
  assert.ok(heavyForage.issues.some(m => m.includes("at least 6")));
  assert.throws(() => K.create("cedar", "heavy", false, true), /Illegal Act I packing plan/);

  // Unknown and prototype-key kitIds are explicitly rejected
  for (const badKit of ["constructor", "__proto__", "toString", "unknown", null]) {
    const bad = K.act1Plan(true, badKit, false);
    assert.ok(bad.issues.length > 0, `Expected issue for invalid kitId ${String(badKit)}`);
  }

  // Legal extraForage combinations keep projectedVigor synced with create()
  for (const id of ["plain", "dates", "trade"]) {
    const p = K.act1Plan(true, id, true);
    assert.equal(p.issues.length, 0, `${id} + extraForage should be legal`);
    const r = K.create("cedar", id, false, true);
    assert.equal(r.vigor, p.projectedVigor);
  }
});

test("Act I kits form an ex-ante frontier across weak/steady/strong markets and extraForage acts as state-contingent insurance", () => {
  const { K } = loadEngine();
  // On weak demand (flint), plain leads cash and vigor; on strong demand (copper), heavy leads cash while plain leads vigor
  const weakCash = K.kits.map(k => K.create("flint", k.id).cash);
  const strongCash = K.kits.map(k => K.create("copper", k.id).cash);
  assert.ok(weakCash[0] > weakCash[1] && weakCash[1] > weakCash[2] && weakCash[2] > weakCash[3]);
  assert.ok(strongCash[3] > strongCash[2] && strongCash[2] > strongCash[1] && strongCash[1] > strongCash[0]);

  // On copper (hot, missed attempt 1), trade + extraForage (+1c upfront) avoids the 2c Act III Rest day -> saves 1 coin and 1 day
  const noForage = K.create("copper", "trade", false, false);
  const withForage = K.create("copper", "trade", false, true);
  K.startTaghaza(noForage, 12, 2);
  K.startTaghaza(withForage, 12, 2);
  K.depart(noForage, { guide: true, letter: true, water: 10, rest: false });
  K.depart(withForage, { guide: true, letter: true, water: 10, rest: false });
  K.wait(noForage); K.retreat(noForage);
  K.wait(withForage); K.retreat(withForage);
  assert.ok(K.agreement(noForage, { guide: true, letter: true, water: 10, rest: false }).issues.length > 0);
  assert.equal(K.agreement(withForage, { guide: true, letter: true, water: 10, rest: false }).issues.length, 0);
  K.depart(noForage, { guide: true, letter: true, water: 10, rest: true });
  K.depart(withForage, { guide: true, letter: true, water: 10, rest: false });
  K.wait(noForage);
  K.wait(withForage);
  assert.equal(withForage.cash - noForage.cash, 1);
  assert.equal(noForage.days.length - withForage.days.length, 1);
});

test("keyed PRNG custom seeds are deterministic, never skip Night 5 on Attempt 1, and resist prototype collisions", () => {
  const { K } = loadEngine();
  assert.equal(K.normalizeSeed("  Team-7 "), "team-7");
  assert.equal(K.normalizeSeed("__proto__"), null);
  assert.equal(K.normalizeSeed("bad seed!"), null);
  assert.equal(K.normalizeSeed(123), null);

  // Prototype-key seeds never crash or produce NaN
  for (const keySeed of ["constructor", "toString", "valueOf", "hasOwnProperty", "__proto__"]) {
    const r = K.create(keySeed, "trade");
    assert.ok(Number.isInteger(r.cash) && r.cash > 0, `Invalid cash for seed ${keySeed}`);
    const d1 = K.drawRendezvous(keySeed, 1);
    assert.ok(["late", "missed"].includes(d1), `Attempt 1 must not be on-time for ${keySeed}, got ${d1}`);
  }

  // Non-finite and out-of-range attempts and uppercase preset names normalize cleanly
  assert.equal(K.drawRendezvous("Cedar", 1), "late");
  assert.equal(K.drawRendezvous("copper", Infinity), "missed");
  assert.equal(K.drawRendezvous("copper", NaN), "missed");
  assert.equal(K.drawRendezvous("copper", -5), "missed");

  // 500 custom seeds: 0% Attempt-1 on-time, deterministic across calls, mix of heat and demand
  let hotCount = 0;
  const demands = new Set();
  const attempt2Set = new Set();
  for (let i = 1; i <= 500; i++) {
    const seed = "sweep-" + i;
    const p1 = K.profile(seed);
    const p2 = K.profile(seed);
    assert.deepEqual(p1, p2);
    if (p1.heat) hotCount++;
    demands.add(p1.demand);
    const d1 = K.drawRendezvous(seed, 1);
    assert.notEqual(d1, "on-time", `Custom seed ${seed} skipped Night 5 on Attempt 1`);
    assert.equal(d1, K.drawRendezvous(seed, 1));
    attempt2Set.add(K.drawRendezvous(seed, 2));
  }
  assert.ok(hotCount > 200 && hotCount < 420, `Unexpected hot share: ${hotCount}/500`);
  assert.deepEqual([...demands].sort(), ["steady", "strong", "weak"]);
  assert.deepEqual([...attempt2Set].sort(), ["late", "missed", "on-time"]);
});

test("phase guards block out-of-phase transitions in depart(), wait(), retreat(), and arrive()", () => {
  const { K } = loadEngine();
  const s = K.create("cedar", "plain");
  assert.equal(K.arrive(s), false);
  assert.equal(s.phase, "taghaza");
  assert.equal(K.retreat(s), false);
  assert.ok(typeof K.wait(s) === "string");
  assert.ok(K.depart(s, { guide: true, letter: true, water: 10, rest: false }).issues.length > 0);
});

test("hardened sessionStorage loader rejects contradictory phase/funding/event/load/seed states and clears legacy v2 keys", () => {
  const { K, store } = loadEngine();
  const s = K.practice(4);
  s.practice = false;

  // Reject wrong funding for walata (84 instead of 98)
  store.set(K.key("main"), JSON.stringify({ ...s, funding: 84 }));
  assert.equal(K.load("main"), null);

  // Reject tampered meeting with attempts=0 or mismatched event
  const m = K.create("cedar", "plain");
  K.startTaghaza(m, 12, 1);
  K.depart(m, { guide: true, letter: true, water: 10, rest: false });
  store.set(K.key("main"), JSON.stringify({ ...m, attempts: 0, event: "on-time" }));
  assert.equal(K.load("main"), null);
  store.set(K.key("main"), JSON.stringify({ ...m, event: "on-time" }));
  assert.equal(K.load("main"), null);

  // Reject stale load !== currentLoad(s)
  store.set(K.key("main"), JSON.stringify({ ...m, load: m.load + 5 }));
  assert.equal(K.load("main"), null);

  // Reject non-string seed coercion and illegal (heavy, extraForage: true)
  store.set(K.key("main"), JSON.stringify({ ...s, seed: 123 }));
  assert.equal(K.load("main"), null);
  store.set(K.key("main"), JSON.stringify({ ...s, kit: "heavy", extraForage: true }));
  assert.equal(K.load("main"), null);

  // Legacy v2 keys are cleaned on clear()
  store.set("kvis04:campaign-v2:main", "{}");
  store.set("kvis04:campaign-v2:practice", "{}");
  K.clear();
  assert.equal(store.has("kvis04:campaign-v2:main"), false);
  assert.equal(store.has("kvis04:campaign-v2:practice"), false);
});
