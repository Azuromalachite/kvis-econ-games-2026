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
