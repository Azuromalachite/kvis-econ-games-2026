"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "../../..");
const readLF = rel => fs.readFileSync(path.join(root, rel), "utf8").replace(/\r\n/g, "\n");
const gitBlob = s => {
  const b = Buffer.from(s, "utf8");
  return crypto.createHash("sha1").update("blob " + b.length + "\0").update(b).digest("hex");
};
const sha256 = s => crypto.createHash("sha256").update(Buffer.from(s, "utf8")).digest("hex");

const data = require(path.join(__dirname, "structure-data.js"));
const sourcePaths = [
  "projects/04/campaign.js",
  "research/04/current-atlas/model.js",
  "research/shared/strat/structure.cjs"
];
const src = sourcePaths.map(readLF);
assert.deepEqual(src.map(gitBlob), data.blobs, "Pinned source Git blob mismatch");

const ctx = { window: {} };
vm.runInNewContext(src[0], ctx);
vm.runInNewContext(src[1], ctx);
const study = require(path.join(__dirname, "structure.cjs"));
const r = study(ctx.window.KVIS04, ctx.window.SaltAtlas);

const { base, blobs, ...saved } = data;
assert.equal(base, "9ea757150e138fc0bba3159506713c2c5baf2c82");
assert.deepEqual(JSON.parse(JSON.stringify(r)), saved, "Recomputed study differs from structure-data.js");

// Minimal DOM contract check for structure-view.js (zero global leaks, clean labels, aria-pressed).
const makeEl = tag => ({
  tag,
  children: [],
  attrs: {},
  events: {},
  textContent: "",
  value: "",
  tabIndex: 0,
  className: "",
  append(...xs) { this.children.push(...xs); },
  replaceChildren(...xs) { this.children = xs; },
  setAttribute(k, v) { this.attrs[k] = String(v); },
  addEventListener(k, fn) { this.events[k] = fn; },
  insertRow() { const row = makeEl("tr"); this.children.push(row); return row; },
  insertCell() { const cell = makeEl("td"); this.children.push(cell); return cell; },
  focus() {}
});
const ids = {
  frontier: makeEl("div"),
  near: makeEl("div"),
  nearTable: makeEl("div"),
  salt: Object.assign(makeEl("select"), { value: "1" }),
  layer: Object.assign(makeEl("select"), { value: "k" }),
  legend: makeEl("div"),
  halt: makeEl("div"),
  haltDetail: makeEl("p"),
  meeting: makeEl("div"),
  meetingDetail: makeEl("p"),
  status: makeEl("p")
};
const uiSandbox = {
  window: { STRAT_STRUCTURE_DATA: data },
  document: {
    getElementById: id => ids[id],
    createElement: makeEl,
    createTextNode: text => ({ tag: "#text", children: [], textContent: String(text) })
  }
};
const beforeKeys = new Set(Object.keys(uiSandbox));
vm.runInNewContext(readLF("research/shared/strat/structure-view.js"), uiSandbox);
assert.deepEqual(Object.keys(uiSandbox).filter(k => !beforeKeys.has(k)), [], "structure-view.js leaked browser globals");
const collect = n => [n, ...(n.children || []).flatMap(collect)];
const haltBtns = collect(ids.halt).filter(n => n.tag === "button");
const meetBtns = collect(ids.meeting).filter(n => n.tag === "button");
assert.equal(haltBtns.length, 286);
assert.equal(meetBtns.length, 65);
haltBtns[0].events.click();
assert.equal(haltBtns[0].attrs["aria-pressed"], "true");
assert.ok(ids.haltDetail.textContent.includes("joint interaction"));
meetBtns[0].events.click();
assert.ok(!/\b(?:true|false|null)\b/.test(ids.meetingDetail.textContent), "Raw JS literal leaked into meeting readout");

const manifestFiles = [
  ...sourcePaths,
  "research/shared/strat/structure-protocol.md",
  "research/shared/strat/structure-data.js",
  "research/shared/strat/structure.html",
  "research/shared/strat/structure-view.js",
  "research/shared/strat/structure-run.cjs"
];
console.log(JSON.stringify({
  status: "reproduced on this machine",
  node: process.version,
  templates: r.rows.length,
  halt: r.halt.length,
  meeting: r.meeting.length,
  near: { ids: r.near.ids.length, distinct: r.near.distinct, pairs: r.near.pairs, common: r.near.common, disagree: r.near.disagree },
  nearLegal: { ids: r.nearLegal.ids.length, distinct: r.nearLegal.distinct, pairs: r.nearLegal.pairs, common: r.nearLegal.common, disagree: r.nearLegal.disagree },
  sha256: manifestFiles.map(rel => [rel, sha256(readLF(rel))])
}, null, 2));
