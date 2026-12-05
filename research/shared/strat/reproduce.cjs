"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "../../..");
const readLF = rel => fs.readFileSync(path.join(root, rel), "utf8").replace(/\r\n/g, "\n");
const gitBlob = s => {
  const b = Buffer.from(s, "utf8");
  return crypto.createHash("sha1").update("blob " + b.length + "\0").update(b).digest("hex");
};
const sha256 = s => crypto.createHash("sha256").update(Buffer.from(s, "utf8")).digest("hex");

const { DATA } = require(path.join(__dirname, "atlas.js"));
const sourcePaths = [
  "research/02/results/2026-11-19-plant-late.md",
  "research/03/results/2026-11-24-depth-liquidity/depth.csv",
  "projects/04/campaign.js"
];
const sources = sourcePaths.map(readLF);
assert.deepEqual(sources.map(gitBlob), DATA.blobs, "Pinned source Git blob mismatch");

const sandbox = { window: {} };
vm.runInNewContext(sources[2], sandbox);
const E = sandbox.window.KVIS04;

function extract2(src) {
  const neverMatch = src.match(/Never late was the game at the time of this run:\s*([\d.]+)\s+deaths/i);
  assert.ok(neverMatch, "Could not parse baseline never-late deaths from Week 2 results");
  const never = +neverMatch[1];
  const rows = src.split("\n").flatMap(l => {
    const m = l.match(/^\| \**(\d+) \/ (\d+)\** \| (?:yes|no) \| ([\d.]+) \| \**([\d.]+)\** \| ([\d.]+) \|/);
    return m ? [{ dry: +m[1], cost: +m[2], never, always: +m[3], signal: +m[4], oracle: +m[5] }] : [];
  });
  assert.equal(rows.length, 24, "Expected 24 Week 2 holdout cells");
  return rows;
}

function extract3(src) {
  const csv = src.trim().split("\n");
  const head = csv.shift().split(",").map(s => s.trim());
  assert.equal(csv.length, 1024, "Expected 1024 rows in depth.csv");
  const rows = csv
    .map(l => Object.fromEntries(l.split(",").map((v, i) => [head[i], v.trim().replace(/^"|"$/g, "")])))
    .filter(r => r.scope === "S2" && r.type === "pool" && r.shape === "hard")
    .map(r => ({
      difficulty: r.diff,
      cap: +r.Q,
      recovery: +r.r,
      wait: +r.mMax,
      dhow: +r.dhow_scored_E,
      junk: +r.junk_scored_E
    }));
  assert.equal(rows.length, 144, "Expected 144 Week 3 S2/pool/hard cells");
  return rows;
}

function classify(engine, cash, vigor, salt) {
  const state = engine.create("copper", "plain", true, false);
  if (!engine.startTaghaza(state, 12, 1) || state.phase !== "halt") throw new Error("Invalid root");
  Object.assign(state, { cash, vigor, salt });
  state.load = engine.currentLoad(state);
  const clone = s => JSON.parse(JSON.stringify(s));
  const plans = [7, 8, 10].flatMap(water => [false, true].map(rest => ({ water, rest, guide: true, letter: true })));
  let legal = 0;
  let returnable = 0;
  const success = [];
  const before = JSON.stringify(state);
  for (const p of plans) {
    const a = clone(state);
    if (engine.depart(a, p).issues.length) continue;
    legal++;
    // Protocol 5616d05: wait-first Attempt-1 plans only (no Night-5 preemptive return).
    if (engine.wait(a) || a.phase !== "missed" || !engine.retreat(a)) continue;
    returnable++;
    for (const q of plans) {
      const b = clone(a);
      if (engine.depart(b, q).issues.length) continue;
      if (engine.wait(b) || b.phase !== "walata") continue;
      success.push(cash - b.cash);
    }
  }
  assert.equal(JSON.stringify(state), before, "Input state mutated");
  const min = success.length ? Math.min(...success) : null;
  return {
    cash,
    vigor,
    salt,
    legal,
    returnable,
    pairs: success.length,
    min,
    near: min === null ? 0 : success.filter(x => x <= min + 2).length,
    regime: success.length ? 3 : returnable ? 2 : legal ? 1 : 0
  };
}

function grid4(engine) {
  const out = [];
  for (let salt = 0; salt <= 2; salt++) {
    for (let vigor = 45; vigor <= 95; vigor += 5) {
      for (let cash = 0; cash <= 50; cash += 2) {
        out.push(classify(engine, cash, vigor, salt));
      }
    }
  }
  assert.equal(out.length, 858, "Expected 858 Week 4 grid cells");
  return out;
}

assert.deepEqual([extract2(sources[0]), extract3(sources[1]), grid4(E)], [DATA.w2, DATA.w3, DATA.w4]);

// Eight guard witnesses: 7 cash/vigor/retry boundaries + 1 MAX_LOAD (160) capacity boundary.
const w = [
  [14, 65, 1],
  [15, 65, 1],
  [17, 65, 1],
  [17, 52, 1],
  [17, 53, 1],
  [34, 95, 2],
  [33, 95, 2]
].map(x => classify(E, ...x));
assert.equal(w[0].legal, 0);
assert.equal(w[1].legal, 1);
assert.equal(w[2].returnable, 1);
assert.equal(w[3].legal, 0);
assert.equal(w[4].legal, 1);
assert.equal(w[5].regime, 3);
assert.notEqual(w[6].regime, 3);

// Capacity guard boundary: 2 slabs + 10-night water = 144 <= 160 (legal); 3 slabs + 10-night water = 163 > 160 (blocked).
const capOk = E.agreement({ cash: 50, vigor: 80, salt: 2 }, { water: 10, rest: false, guide: true, letter: true });
const capOver = E.agreement({ cash: 50, vigor: 80, salt: 3 }, { water: 10, rest: false, guide: true, letter: true });
assert.equal(capOk.mass, 144);
assert.equal(capOk.issues.length, 0);
assert.equal(capOver.mass, 163);
assert.ok(capOver.issues.some(msg => msg.includes("overloaded")));

// Minimal DOM check of atlas.js UI rendering & interaction (zero global leaks, clean dinar units, aria-pressed).
const makeEl = tag => {
  const node = {
    tag,
    children: [],
    attrs: {},
    events: {},
    textContent: "",
    value: "",
    tabIndex: 0,
    append(...xs) { this.children.push(...xs); },
    replaceChildren(...xs) { this.children = xs; },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    addEventListener(k, fn) { this.events[k] = fn; },
    insertRow() { const r = makeEl("tr"); this.children.push(r); return r; },
    insertCell() { const c = makeEl("td"); this.children.push(c); return c; },
    focus() {}
  };
  return node;
};
const ids = {
  w2: makeEl("div"),
  w2detail: makeEl("p"),
  w3: makeEl("div"),
  w3detail: makeEl("p"),
  w4: makeEl("div"),
  w4detail: makeEl("p"),
  difficulty: Object.assign(makeEl("select"), { value: "normal" }),
  wait: Object.assign(makeEl("select"), { value: "0" }),
  salt: Object.assign(makeEl("select"), { value: "1" })
};
const uiSandbox = {
  document: {
    getElementById: id => ids[id],
    createElement: makeEl
  }
};
const beforeKeys = new Set(Object.keys(uiSandbox));
vm.runInNewContext(readLF("research/shared/strat/atlas.js"), uiSandbox);
assert.deepEqual(Object.keys(uiSandbox).filter(k => !beforeKeys.has(k)), [], "atlas.js leaked browser globals");
const collect = n => [n, ...n.children.flatMap(collect)];
const w2Btns = collect(ids.w2).filter(n => n.tag === "button");
const w3Btns = collect(ids.w3).filter(n => n.tag === "button");
const w4Btns = collect(ids.w4).filter(n => n.tag === "button");
assert.equal(w2Btns.length, 24);
assert.equal(w3Btns.length, 36);
assert.equal(w4Btns.length, 286);
w3Btns[0].events.click();
assert.equal(w3Btns[0].attrs["aria-pressed"], "true");
assert.ok(ids.w3detail.textContent.includes("dinars"));
assert.ok(ids.w3detail.textContent.includes("+ favors junk"));
w4Btns[w4Btns.length - 1].events.click();
assert.ok(ids.w4detail.textContent.includes("coins"));

const manifestFiles = [
  ...sourcePaths,
  "research/shared/strat/protocol.md",
  "research/shared/strat/atlas.js",
  "research/shared/strat/index.html",
  "research/shared/strat/reproduce.cjs"
];
console.log("24 + 144 + 858 regime cells match; 8 guard witnesses + UI DOM contract pass");
console.log("Node:", process.version);
for (const rel of manifestFiles) {
  console.log("sha256", sha256(readLF(rel)), rel);
}
