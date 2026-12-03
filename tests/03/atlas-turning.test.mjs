// Turning points and measures on the audit page, the grouped log's lazy lists, and the walkthrough link (2026-11-25).
//
// Like atlas-replay.test.mjs, this runs the real engine and the real adapter in a Node vm with a minimal DOM
// (atlas-harness.mjs) and plays seeded campaigns, keeping its own ground truth from engine state and the engine's own
// draws around every action: the cash after each trade, repair, voyage, wait and the liquidation; each sale; storms
// (the dead-zone roll), pirates (the piracy draw) and what they took (cargo, or the tribute the engine charges from the
// cash held at that draw); mutinies (the engine's counter); transition-month crossings; crew health after each step.
// It never reads the log. It checks:
//   - each turning point equals the ground truth (lowest cash, largest sale and its share of the net result, every
//     storm and pirate hit with its cost, every mutiny with its cost, the longest transition-month crossing, the first
//     step that leaves crew health below the mutiny threshold), and points to the right replay step and log row;
//   - each measure equals the engine or the ground truth, and the untracked ones are named as untracked;
//   - neutral wording: no blame words;
//   - both sections are hidden until the end, never printed, and ignored by the PDF export;
//   - the walkthrough link is on the setup screen with the published absolute URL, opens in a new tab with
//     rel="noopener", and the packaging test passes on it and fails on a relative URL.
// Each check fails on planted defects.
//
// Run: node --test tests/03/atlas-turning.test.mjs   (MONSOON_INDEX=<path> checks a copy)
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { load, SITES } from "./atlas-harness.mjs";

const DEFAULT_INDEX = fileURLToPath(new URL("../../projects/03/index.html", import.meta.url));
const REPO = fileURLToPath(new URL("../../", import.meta.url));
const PAGE = readFileSync(process.env.MONSOON_INDEX || DEFAULT_INDEX, "utf8");
const WALKTHROUGH = "https://azuromalachite.github.io/kvis-econ-games-2026/guides/03/";
const BLAME = /\b(wrong|mistakes?|mistaken|poor|bad|fault|blame|should(?: not)? have|careless|foolish|unwise|failure to)\b/i;
const childEnv = index => { const env = { ...process.env, MONSOON_INDEX: index }; delete env.NODE_TEST_CONTEXT; return env; };
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
const text = html => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const site = line => SITES.find(([re]) => re.test(line))?.[1];

// The engine's constants, read from its source.
function constants(engine) {
  const one = (re, what) => { const m = engine.match(re); if (!m) throw new Error(`engine constant not found: ${what}`); return Number(m[1]); };
  return {
    tributeCap: one(/const ransom = Math\.min\(Math\.max\(0, state\.cash\), (\d+)\);/, "tribute cap"),
    mutinyWages: one(/const settlement = (\d+) \* vessel\.upkeep;/, "mutiny settlement"),
    valuable: one(/destPort\.piracyRisk \* \(hasHighValue \? ([\d.]+) :/, "piracy, valuable cargo"),
    plain: one(/destPort\.piracyRisk \* \(hasHighValue \? [\d.]+ : ([\d.]+)\)/, "piracy, plain cargo"),
    survival: one(/\(state\.diffKey === "survival" \? ([\d.]+) : 1\.0\)/, "piracy, survival"),
    marines: one(/if \(state\.specialists\.marines\) pirateProb \*= ([\d.]+);/, "piracy, marines"),
    standingAt: one(/if \(destStanding >= (\d+)\) pirateProb \*=/, "piracy, standing threshold"),
    standingFactor: one(/if \(destStanding >= \d+\) pirateProb \*= ([\d.]+);/, "piracy, standing factor"),
  };
}

// One seeded campaign, with ground truth kept from state and draws around every action.
export function campaign(page, seed, { vessel = "dhow", difficulty = "hard", port = "calicut", bonus = 0 } = {}) {
  const h = load(page, seed, constants, { requestAnimationFrame: () => 0, cancelAnimationFrame() {} });
  const { g, api, get, draws, K } = h, st = api.state;
  // The cash at each draw, for the tribute the engine charges at the piracy draw.
  const cashAt = [];
  const record = g.__record; g.__record = (stack, value) => { cashAt.push(st.cash); return record(stack, value); };
  // The cash just before the liquidation (the last step's level), from finishCampaign's caller.
  const pre0 = {}; const finish = g.finishCampaign; g.finishCampaign = function () { pre0.end = { cash: st.cash, log: st.logs.length }; return finish.apply(this, arguments); };
  get("input-start-port").value = port;
  g.selectVessel(vessel); g.selectDifficulty(difficulty); g.startSimulation();
  const T = { points: [{ cash: st.cash, step: 0, log: 0 }], sales: [], steps: [], repairs: [], hiddenDuringPlay: true };
  const step = () => T.steps.length;
  const trade = (fn, id, qty) => { const held = st.cargo[id], cash = st.cash, log = st.logs.length; g[fn](id, qty); if (st.cargo[id] !== held) { T.points.push({ cash: st.cash, step: step(), log }); if (fn === "sellCargoQty") T.sales.push({ cash: st.cash - cash, step: step(), log, qty: held - st.cargo[id], id }); } };
  const repair = () => { const cash = st.cash, hull = st.hull, log = st.logs.length; g.repairHull(); if (st.cash !== cash || st.hull !== hull) { T.repairs.push({ cost: cash - st.cash }); T.points.push({ cash: st.cash, step: step(), log }); } };
  const sail = to => {
    const from = st.currentPort, lane = api.SEA_LANES.find(l => l.from === from && l.to === to), calc = g.computeTransit(lane);
    const pre = { month: st.monthIndex, cash: st.cash, hull: st.hull, crew: st.crewHealth, mutinies: st.mutinies, cloves: st.cargo.cloves, ivory: st.cargo.ivory, log: st.logs.length, d: draws.length, c: cashAt.length,
      prob: api.PORTS[to].piracyRisk * (st.cargo.cloves > 0 || st.cargo.ivory > 0 ? K.valuable : K.plain) * (st.diffKey === "survival" ? K.survival : 1) * (st.specialists.marines ? K.marines : 1) * ((st.diaspora[to] || 0) >= K.standingAt ? K.standingFactor : 1) };
    g.sailTo(to);
    if (st.monthIndex === pre.month) return;
    const mine = draws.slice(pre.d), at = cashAt.slice(pre.c);
    const stormIdx = mine.findIndex(d => site(d.line) === "deadzone-roll"), pirIdx = mine.findIndex(d => site(d.line) === "piracy");
    const storm = stormIdx >= 0 && mine[stormIdx].value < calc.stormProbability, pirates = pirIdx >= 0 && mine[pirIdx].value < pre.prob;
    const loss = !pirates ? null : pre.cloves > st.cargo.cloves ? { kind: "cloves", qty: pre.cloves - st.cargo.cloves } : pre.ivory > st.cargo.ivory ? { kind: "ivory", qty: pre.ivory - st.cargo.ivory } : { kind: "tribute", cash: Math.min(Math.max(0, at[pirIdx]), K.tributeCap) };
    T.steps.push({ kind: "voyage", from, to, months: st.monthIndex - pre.month, days: calc.days, transition: calc.isDeadZone, turnedBack: st.currentPort === from, storm, hullLoss: pre.hull - st.hull,
      loss, mutinies: st.mutinies - pre.mutinies, crewAfter: st.crewHealth, log: pre.log });
    T.points.push({ cash: st.ended ? pre0.end.cash : st.cash, step: T.steps.length - 1, log: pre.log });
  };
  const wait = () => { const pre = { month: st.monthIndex, crew: st.crewHealth, log: st.logs.length }; g.waitInPort(); if (st.monthIndex === pre.month) return; T.steps.push({ kind: "wait", crewAfter: st.crewHealth, log: pre.log }); T.points.push({ cash: st.ended ? pre0.end.cash : st.cash, step: T.steps.length - 1, log: pre.log }); };
  const goods = api.COMMODITIES.map(c => c.id);
  for (let k = 0; k < 80 && !st.ended; k++) {
    if (!get("atlas-turning").hidden || !get("atlas-measures").hidden) T.hiddenDuringPlay = false;
    // A windfall late in the campaign (state set directly, so no recorded action), for one run that ends at a net gain.
    if (bonus && st.monthIndex >= 18 && !T.bonus) { st.cash += bonus; T.bonus = true; }
    for (const id of goods) if (st.cargo[id] > 0) trade("sellCargoQty", id, st.cargo[id]);
    if (st.hull < 80) repair();
    // Now and then a large purchase sold straight back: a dip in cash that only the trade records see.
    if (k % 5 === 2) { trade("buyCargoQty", "cloves", 999); if (st.cargo.cloves > 0) trade("sellCargoQty", "cloves", st.cargo.cloves); }
    const id = goods[(k * 3 + seed) % goods.length];
    trade("buyCargoQty", id, 1 + (k % 4)); if (k % 3 === 0) trade("buyCargoQty", "cloves", 2);
    if (k % 6 === 5) wait(); else { const lanes = api.SEA_LANES.filter(l => l.from === st.currentPort); sail(lanes[(k + seed) % lanes.length].to); }
  }
  while (!st.ended) wait();
  // The liquidation and the loan repayment: the end's cash, after the last step.
  T.points.push({ cash: st.cash, step: T.steps.length, log: pre0.end.log });
  T.final = { cash: st.cash, startEquity: st.startEquity, hull: st.hull, crew: st.crewHealth, layover: st.stats.layoverMonths, mutinies: st.mutinies, upkeep: api.VESSELS[st.vesselKey].upkeep };
  T.mutinyFrom = (() => { for (let x = 0; x <= 100; x++) if (!(g.getMutinyRisk(x) > 0)) return x; return 0; })();
  return { h, T };
}

const items = html => [...html.matchAll(/<li ([^>]*)><span>([\s\S]*?)<\/span>/g)].map(m => ({ ...attrs(m[1]), text: text(m[2]) }));
const measuresOf = html => Object.fromEntries([...html.matchAll(/<div ([^>]*data-measure[^>]*)>/g)].map(m => { const a = attrs(m[1]); return [a["data-measure"], a]; }));

export function problems(page, seed, opts) {
  const out = { lowest: [], sale: [], hazards: [], mutiny: [], deadzone: [], crew: [], measures: [], wording: [], hidden: [] };
  const { h, T } = campaign(page, seed, opts), turning = h.get("atlas-turning"), measures = h.get("atlas-measures");
  if (!T.hiddenDuringPlay) out.hidden.push("shown before the campaign ended");
  if (turning.hidden || measures.hidden) out.hidden.push("hidden after the campaign ended");
  const list = items(turning.innerHTML), by = k => list.filter(i => i["data-kind"] === k), F = T.final, net = F.cash - F.startEquity;
  // Lowest cash: the minimum over every recorded level (earliest on a tie).
  const pts = T.points.filter(p => p.cash !== null);
  const low = pts.reduce((a, b) => (b.cash < a.cash ? b : a));
  const [L] = by("lowest");
  if (!L || +L["data-value"] !== low.cash || !L.text.includes(`${low.cash.toLocaleString()} D`)) out.lowest.push(`lowest ${L?.["data-value"]}, truth ${low.cash}`);
  else if (+L["data-log"] !== low.log && low.log !== 0) out.lowest.push(`lowest at log row ${L["data-log"]}, truth ${low.log}`);
  // Largest single sale, and its share of the net result.
  const big = T.sales.reduce((a, b) => (!a || b.cash > a.cash ? b : a), null), [S] = by("sale");
  if (big) {
    const share = net > 0 ? `${Math.round((100 * big.cash) / net)}% of the net gain of ${net.toLocaleString()} D` : `net loss of ${Math.abs(net).toLocaleString()} D`;
    if (!S || +S["data-value"] !== big.cash || +S["data-log"] !== big.log || !S.text.includes(share)) out.sale.push(`sale ${S?.["data-value"]} at ${S?.["data-log"]} "${S?.text}", truth ${big.cash} at ${big.log} (${share})`);
  } else if (S) out.sale.push("a sale shown with none made");
  // Storms and pirates, with their cost.
  const storms = T.steps.map((s, i) => [s, i]).filter(([s]) => s.storm), shownStorms = by("storm");
  if (storms.length !== shownStorms.length || storms.some(([s, i], k) => +shownStorms[k]["data-step"] !== i || +shownStorms[k]["data-value"] !== s.hullLoss)) out.hazards.push(`storms ${JSON.stringify(shownStorms.map(x => [x["data-step"], x["data-value"]]))}, truth ${JSON.stringify(storms.map(([s, i]) => [i, s.hullLoss]))}`);
  const pir = T.steps.map((s, i) => [s, i]).filter(([s]) => s.loss), shownPir = by("pirates");
  const pirText = l => (l.kind === "cloves" ? `${l.qty} crate${l.qty === 1 ? "" : "s"} of cloves taken` : l.kind === "ivory" ? `${l.qty} lot${l.qty === 1 ? "" : "s"} of ivory taken` : `${l.cash.toLocaleString()} D tribute paid`);
  if (pir.length !== shownPir.length || pir.some(([s, i], k) => +shownPir[k]["data-step"] !== i || !shownPir[k].text.includes(pirText(s.loss)))) out.hazards.push(`pirates ${JSON.stringify(shownPir.map(x => [x["data-step"], x.text]))}, truth ${JSON.stringify(pir.map(([s, i]) => [i, pirText(s.loss)]))}`);
  // Mutinies, with their cost.
  const mut = T.steps.map((s, i) => [s, i]).filter(([s]) => s.mutinies > 0), shownMut = by("mutiny");
  if (mut.length !== shownMut.length || mut.some(([s, i], k) => +shownMut[k]["data-step"] !== i || +shownMut[k]["data-value"] !== s.mutinies * h.K.mutinyWages * F.upkeep)) out.mutiny.push(`mutinies ${JSON.stringify(shownMut.map(x => [x["data-step"], x["data-value"]]))}, truth ${JSON.stringify(mut.map(([s, i]) => [i, s.mutinies * h.K.mutinyWages * F.upkeep]))}`);
  // The longest transition-month crossing (earliest on a tie).
  const dead = T.steps.map((s, i) => [s, i]).filter(([s]) => s.kind === "voyage" && s.transition), [D] = by("deadzone");
  if (dead.length) { const [s, i] = dead.reduce((a, b) => (b[0].months > a[0].months ? b : a)); if (!D || +D["data-step"] !== i || +D["data-value"] !== s.months || !D.text.includes(`${s.days} days`)) out.deadzone.push(`deadzone ${D?.["data-step"]}/${D?.["data-value"]}, truth ${i}/${s.months}`); }
  else if (D) out.deadzone.push("a transition crossing shown with none made");
  // The first step that leaves crew health below the mutiny threshold.
  const ci = T.steps.findIndex(s => s.crewAfter < T.mutinyFrom), [C] = by("crew");
  if (ci >= 0) { if (!C || +C["data-step"] !== ci || +C["data-value"] !== T.steps[ci].crewAfter || !C.text.includes(`below ${T.mutinyFrom}%`)) out.crew.push(`crew ${C?.["data-step"]}/${C?.["data-value"]}, truth ${ci}/${T.steps[ci].crewAfter}`); }
  else if (C) out.crew.push("a crew point shown with none");
  // Every item points to a real step and log row.
  for (const i of list) if (!/^\d+$/.test(i["data-step"]) || !/^\d+$/.test(i["data-log"]) || +i["data-step"] > T.steps.length) out.wording.push(`bad link ${JSON.stringify(i)}`);
  // Measures.
  const M = measuresOf(measures.innerHTML), want = { "lowest-cash": low.cash, "final-hull": F.hull, "final-crew": F.crew, repairs: T.repairs.length, "turn-backs": T.steps.filter(s => s.turnedBack).length, "months-waited": F.layover, mutinies: F.mutinies };
  for (const [k, v] of Object.entries(want)) if (+M[k]?.["data-value"] !== v) out.measures.push(`${k}: ${M[k]?.["data-value"]}, truth ${v}`);
  if (+M.repairs?.["data-cost"] !== T.repairs.reduce((a, r) => a + r.cost, 0)) out.measures.push(`repair cost ${M.repairs?.["data-cost"]}`);
  const mText = text(measures.innerHTML);
  if (!/debt over time/i.test(mText) || !/freight delivered/i.test(mText) || !/Not tracked/.test(mText)) out.measures.push("the untracked measures are not named");
  // Wording.
  const words = text(turning.innerHTML) + " " + mText;
  if (BLAME.test(words)) out.wording.push(`blame word: ${words.match(BLAME)[0]}`);
  return { out, T };
}

export function staticProblems(page) {
  const out = { print: [], export: [], link: [] };
  const style = page.match(/<style id="atlas-style">([\s\S]*?)<\/style>/)?.[1] ?? "";
  if (!/@media print\{#atlas-measures,#atlas-turning\{display:none!important\}\}/.test(style)) out.print.push("the sections are not hidden in print");
  const adapter = page.match(/<script id="atlas-adapter">([\s\S]*?)<\/script>/)?.[1] ?? "";
  for (const v of ["measures", "turning"]) if (!adapter.includes(`${v}.setAttribute('data-html2canvas-ignore','true')`)) out.export.push(`#atlas-${v} is not ignored by the PDF export`);
  const links = [...adapter.matchAll(/<a href="([^"]*)"[^>]*>New here\? Interactive walkthrough<\/a>/g)];
  if (links.length !== 1) out.link.push(`${links.length} walkthrough links`);
  else {
    if (links[0][1] !== WALKTHROUGH) out.link.push(`walkthrough link to ${links[0][1]}`);
    if (!/target="_blank" rel="noopener"/.test(links[0][0])) out.link.push("the link does not open a new tab with rel=noopener");
  }
  if (!/intro\.innerHTML=`[^`]*atlas-walkthrough/.test(adapter)) out.link.push("the link is not on the setup screen's intro");
  return out;
}
const failing = out => Object.entries(out).filter(([, v]) => v.length).map(([k]) => k);
const RUNS = [[1, { difficulty: "hard" }], [2, { difficulty: "survival" }], [3, { vessel: "junk", difficulty: "hard" }], [5, { difficulty: "normal", port: "aden" }], [8, { vessel: "junk", difficulty: "survival", port: "malacca" }], [13, { difficulty: "hard", port: "kilwa" }], [21, { difficulty: "easy" }], [34, { vessel: "junk", difficulty: "easy", port: "quanzhou" }], [55, { difficulty: "easy", bonus: 20000 }]];

test("every turning point and measure matches the engine's record, in neutral words, only after the campaign ends", () => {
  const seen = { storm: 0, pirates: 0, mutiny: 0, deadzone: 0, crew: 0, repairs: 0, sale: 0, turned: 0 };
  for (const [seed, opts] of RUNS) {
    const { out, T } = problems(PAGE, seed, opts);
    for (const [k, v] of Object.entries(out)) assert.deepEqual(v.slice(0, 3), [], `seed ${seed}: ${k}`);
    seen.storm += T.steps.filter(s => s.storm).length; seen.pirates += T.steps.filter(s => s.loss).length; seen.mutiny += T.steps.filter(s => s.mutinies).length;
    seen.deadzone += T.steps.some(s => s.transition) ? 1 : 0; seen.crew += T.steps.some(s => s.crewAfter < T.mutinyFrom) ? 1 : 0; seen.repairs += T.repairs.length; seen.sale += T.sales.length; seen.turned += T.steps.filter(s => s.turnedBack).length;
  }
  for (const [k, n] of Object.entries(seen)) assert.ok(n >= 2, `the campaigns must exercise ${k} (${n})`);
});

test("the sections are never printed or exported, and the walkthrough link is on the setup screen", () => {
  for (const [k, v] of Object.entries(staticProblems(PAGE))) assert.deepEqual(v, [], k);
});

test("the packaging test passes with the walkthrough link and fails on a relative one", () => {
  const dir = mkdtempSync(join(tmpdir(), "monsoon-walkthrough-"));
  try {
    const run = page => { const p = join(dir, "index.html"); writeFileSync(p, page); const r = spawnSync(process.execPath, ["--test", "--test-reporter=tap", "tests/03/packaging.test.mjs"], { cwd: REPO, env: childEnv(p), encoding: "utf8" }); return [...r.stdout.matchAll(/^not ok \d+ - (.*)$/gm)].map(m => m[1]); };
    const good = run(PAGE).filter(n => !/exact build the README pins/.test(n));
    assert.deepEqual(good, [], "packaging fails on the page with the absolute link");
    const relative = PAGE.replace(`<a href="${WALKTHROUGH}"`, `<a href="../../guides/03/"`);
    assert.notEqual(relative, PAGE);
    assert.ok(run(relative).some(n => /absolute, an anchor, or index\.html/.test(n)), "packaging passes a relative walkthrough link");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

const plant = (name, find, repl) => {
  const n = PAGE.split(find).length - 1;
  assert.equal(n, 1, `${name}: target found ${n} times`);
  return PAGE.replace(find, repl);
};

test("the checks fail on planted defects", () => {
  for (const [name, page, which] of [
    ["lowest cash ignores trades", plant("low", "const ev=[...history.all.map(t=>", "const ev=[...[].map(t=>"), "lowest"],
    ["largest sale is the first sale", plant("sale", "const big=sales.reduce((a,b)=>b.cash>a.cash?b:a);", "const big=sales[0];"), "sale"],
    ["share taken of the final cash", plant("share", "${Math.round(100*big.cash/net)}% of the net gain", "${Math.round(100*big.cash/state.cash)}% of the net gain"), "sale"],
    ["storm loss off by one", plant("storm", "cash:s.hullBefore-s.hullAfter,text:", "cash:s.hullBefore-s.hullAfter+1,text:"), "hazards"],
    ["tribute from the cash at the end of the voyage", plant("tribute", "{kind:'tribute',cash:Math.min(Math.max(0,cashAt[pirateAt]),PIRATE_TRIBUTE_CAP)}", "{kind:'tribute',cash:Math.min(Math.max(0,state.cash),PIRATE_TRIBUTE_CAP)}"), "hazards"],
    ["mutiny cost three months", plant("mutiny", "const MUTINY_WAGES=2;", "const MUTINY_WAGES=3;"), "mutiny"],
    ["shortest transition crossing", plant("dead", "dead.reduce((a,b)=>b[0].months>a[0].months?b:a)", "dead.reduce((a,b)=>b[0].months<a[0].months?b:a)"), "deadzone"],
    ["crew threshold at 40", plant("crew", "const crewIndex=steps.findIndex(s=>s.crewAfter<mutinyFrom);", "const crewIndex=steps.findIndex(s=>s.crewAfter<40);"), "crew"],
    ["a blame word", plant("blame", "Lowest cash: ${low.cash.toLocaleString()} D, after ${low.label}", "Lowest cash: ${low.cash.toLocaleString()} D, after a poor decision, ${low.label}"), "wording"],
    ["turn-backs count waits", plant("turned", "turned=history.steps.filter(s=>s.turnedBack).length", "turned=history.steps.filter(s=>s.turnedBack||s.kind==='wait').length"), "measures"],
    ["repair cost off by ten", plant("repair", "history.repairs.push({cost:pre.cash-state.cash,", "history.repairs.push({cost:pre.cash-state.cash+10,"), "measures"],
    ["untracked measures estimated instead", plant("untracked", "Not tracked by the game, so not shown: debt over time", "Estimated: debt peaked at the start"), "measures"],
    ["shown during the voyage", plant("hidden", "if(!state.ended){measures.hidden=true;turning.hidden=true;return;}", "if(!state.ended){measures.hidden=false;turning.hidden=false;return;}"), "hidden"],
  ]) {
    const failed = new Set(RUNS.flatMap(([seed, opts]) => failing(problems(page, seed, opts).out)));
    assert.ok(failed.has(which), `${name}: expected the ${which} check to fail, failed: ${[...failed].join(", ") || "none"}`);
  }
  for (const [name, page, which] of [
    ["the sections printed", plant("print", "@media print{#atlas-measures,#atlas-turning{display:none!important}}", ""), "print"],
    ["turning points in the PDF export", plant("export", "turning.setAttribute('data-html2canvas-ignore','true')", "turning.setAttribute('data-x','true')"), "export"],
    ["the link points elsewhere", plant("link", `<a href="${WALKTHROUGH}"`, `<a href="https://example.org/guides/03/"`), "link"],
    ["the link in the same tab", plant("tab", ` target="_blank" rel="noopener">New here?`, `>New here?`), "link"],
  ]) {
    assert.ok(failing(staticProblems(page)).includes(which), `${name}: expected the ${which} check to fail`);
  }
});
