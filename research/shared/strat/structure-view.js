/* STRAT-B interactive viewer; zero hardcoded colors, zero leaked globals. */
(() => {
"use strict";
if (typeof document === "undefined") return;

const $ = id => document.getElementById(id);
const num = x => (Number.isFinite(x) ? x.toFixed(2) : "—");
const yesNo = v => (v === null || v === undefined ? "ineligible" : v ? "yes" : "no");

const CATEGORY = {
  reachable: { mark: "R", cls: "c-reachable", label: "Reachable without gifts" },
  cash: { mark: "C", cls: "c-cash", label: "Cash gift (+2) only unlocks arrival" },
  vigor: { mark: "V", cls: "c-vigor", label: "Vigor gift (+12) only unlocks arrival" },
  either: { mark: "E", cls: "c-either", label: "Either gift independently unlocks arrival" },
  joint: { mark: "J", cls: "c-joint", label: "Joint gifts only unlock arrival" },
  neither: { mark: "—", cls: "c-neither", label: "Neither gift unlocks arrival" }
};

function decodeSetup(id) {
  const [kit, forage] = id.split(":");
  if (kit === "heavy" && forage === "1") return "plain / no forage (illegal heavy+forage fallback)";
  return kit + " / " + (forage === "1" ? "extra forage" : "no forage");
}

function decodeClauses(mask) {
  const names = [];
  if (mask & 1) names.push("cash<40 salt<=1");
  if (mask & 2) names.push("vigor<75 rest");
  if (mask & 4) names.push("cash<34 water=8");
  return names.length ? names.join(", ") : "none";
}

function makeTable(hostId, captionText, heads, rows) {
  const t = document.createElement("table");
  const cap = document.createElement("caption");
  cap.className = "sr";
  cap.textContent = captionText;
  const thead = document.createElement("thead");
  const h = thead.insertRow();
  for (const x of heads) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = x;
    h.append(th);
  }
  const tbody = document.createElement("tbody");
  for (const row of rows) {
    const tr = tbody.insertRow();
    for (const x of row) tr.insertCell().textContent = String(x);
  }
  t.append(cap, thead, tbody);
  $(hostId).replaceChildren(t);
}

function makeGrid(hostId, captionText, rows, cols, find, describe, detailId, axis, resetStatus) {
  const t = document.createElement("table");
  const cap = document.createElement("caption");
  cap.className = "sr";
  cap.textContent = captionText;
  const thead = document.createElement("thead");
  const h = thead.insertRow();
  function th(tr, text, scope) {
    const e = document.createElement("th");
    e.scope = scope;
    e.textContent = String(text);
    tr.append(e);
  }
  th(h, axis, "col");
  for (const c of cols) th(h, c, "col");

  const tbody = document.createElement("tbody");
  const matrix = [];
  let activeBtn = null;

  function focusCell(ri, ci) {
    const target = matrix[ri] && matrix[ri][ci];
    if (!target) return;
    for (const r of matrix) {
      for (const b of r) {
        if (b) b.tabIndex = b === target ? 0 : -1;
      }
    }
    target.focus();
  }

  for (let ri = 0; ri < rows.length; ri++) {
    const y = rows[ri];
    const tr = tbody.insertRow();
    const btnRow = [];
    th(tr, y, "row");
    for (let ci = 0; ci < cols.length; ci++) {
      const x = cols[ci];
      const cell = tr.insertCell();
      cell.className = "cell";
      const item = find(y, x);
      const d = describe(item);
      const b = document.createElement("button");
      b.type = "button";
      b.className = d.cls;
      b.textContent = d.mark;
      b.setAttribute("aria-label", d.text);
      b.setAttribute("aria-pressed", "false");
      b.tabIndex = ri === 0 && ci === 0 ? 0 : -1;
      b.addEventListener("click", () => {
        if (activeBtn) activeBtn.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-pressed", "true");
        activeBtn = b;
        for (const r of matrix) {
          for (const mb of r) {
            if (mb) mb.tabIndex = mb === b ? 0 : -1;
          }
        }
        $(detailId).textContent = d.text;
      });
      b.addEventListener("keydown", e => {
        let nr = ri;
        let nc = ci;
        if (e.key === "ArrowRight") nc = Math.min(cols.length - 1, ci + 1);
        else if (e.key === "ArrowLeft") nc = Math.max(0, ci - 1);
        else if (e.key === "ArrowDown") nr = Math.min(rows.length - 1, ri + 1);
        else if (e.key === "ArrowUp") nr = Math.max(0, ri - 1);
        else if (e.key === "Home") nc = 0;
        else if (e.key === "End") nc = cols.length - 1;
        else return;
        e.preventDefault();
        focusCell(nr, nc);
      });
      cell.append(b);
      btnRow.push(b);
    }
    matrix.push(btnRow);
  }
  t.append(cap, thead, tbody);
  $(hostId).replaceChildren(t);
  if (resetStatus) $(detailId).textContent = "Select a cell for exact values.";
}

function magnitudeClass(v, maxAbs) {
  if (v === 0) return "m-zero";
  const strong = Math.abs(v) >= Math.max(25, maxAbs * 0.35);
  if (v < 0) return strong ? "m-neg-hi" : "m-neg-lo";
  return strong ? "m-pos-hi" : "m-pos-lo";
}

function render(data) {
  makeTable(
    "frontier",
    "R03A training-selected complexity-performance frontier across clause budgets 0 to 3",
    ["Clause budget", "Template ID", "Actual kit / forage", "Clauses", "Train utility", "Holdout utility", "Regret", "Arrivals /64", "Net coins"],
    data.frontier.map(r => [
      r.budget,
      r.id,
      decodeSetup(r.id),
      decodeClauses(+r.id.split(":")[4]),
      num(r.train.u),
      num(r.held.u),
      num(r.regret),
      r.held.arrivals,
      num(r.held.net)
    ])
  );

  const n = data.near;
  const nl = data.nearLegal;
  const nearHost = $("near");
  nearHost.replaceChildren();
  const stats = [
    ["Near-optimal IDs (legal setups)", n.ids.length + " (" + nl.ids.length + ")"],
    ["Distinct path signatures", String(n.distinctSignatures)],
    ["Paired paths differ (all / legal)", num((100 * n.distinct) / n.pairs) + "% / " + num((100 * nl.distinct) / nl.pairs) + "%"],
    ["Nonforced disagreement (all / legal)", num((100 * n.disagree) / n.common) + "% / " + num((100 * nl.disagree) / nl.common) + "%"]
  ];
  for (const [label, value] of stats) {
    const box = document.createElement("div");
    const s = document.createElement("div");
    s.className = "stat";
    s.textContent = value;
    box.append(s, document.createTextNode(label));
    nearHost.append(box);
  }

  makeTable(
    "nearTable",
    "R03B templates within 5 utility units of best tested holdout mean",
    ["Template ID", "Actual kit / forage", "Clauses", "Holdout utility", "Arrivals /64", "Net coins"],
    data.rows
      .filter(r => n.ids.includes(r.id))
      .map(r => [r.id, decodeSetup(r.id), r.k + " (" + decodeClauses(r.mask) + ")", num(r.held.u), r.held.arrivals, num(r.held.net)])
  );

  function renderHalt(resetStatus) {
    const salt = +$("salt").value;
    const layer = $("layer").value;
    const rows = data.halt.filter(r => r.salt === salt);
    const maxAbs = Math.max(1, ...rows.map(r => Math.abs(r[layer] || 0)).filter(Number.isFinite));
    const legendHost = $("legend");
    legendHost.replaceChildren();
    const items =
      layer === "k"
        ? [
            ["R — Reachable", "c-reachable"],
            ["C — Cash only", "c-cash"],
            ["V — Vigor only", "c-vigor"],
            ["E — Either", "c-either"],
            ["J — Joint only", "c-joint"],
            ["— — Neither gift", "c-neither"]
          ]
        : [
            ["Large negative", "m-neg-hi"],
            ["Small negative", "m-neg-lo"],
            ["Zero", "m-zero"],
            ["Small positive", "m-pos-lo"],
            ["Large positive", "m-pos-hi"]
          ];
    for (const [label, cls] of items) {
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = label;
      legendHost.append(span);
    }

    makeGrid(
      "halt",
      "R04A/B synthetic halt grid: camel vigor versus cash in trial coins",
      Array.from({ length: 11 }, (_, i) => 95 - i * 5),
      Array.from({ length: 26 }, (_, i) => i * 2),
      (v, c) => rows.find(r => r.vigor === v && r.cash === c),
      r => {
        const cat = CATEGORY[r.k];
        const mark = layer === "k" ? cat.mark : String(r[layer]);
        const cls = layer === "k" ? cat.cls : magnitudeClass(r[layer], maxAbs);
        const text =
          "Cash " + r.cash + " coins, vigor " + r.vigor + "/100, " + r.salt + " salt " + (r.salt === 1 ? "slab" : "slabs") + ": " +
          cat.label + ". Baseline U " + r.b.u + " (arrival: " + yesNo(r.b.arrival) +
          "); +2 cash gift U " + r.c2.u + " (arrival: " + yesNo(r.c2.arrival) +
          "); +12 vigor gift U " + r.v2.u + " (arrival: " + yesNo(r.v2.arrival) +
          "); joint gift U " + r.both.u + " (arrival: " + yesNo(r.both.arrival) +
          "). Δcash " + r.dc + ", face-adjusted Δ " + r.dcNet + ", Δvigor " + r.dv + ", joint interaction " + r.interaction + ".";
        return { mark, cls, text };
      },
      "haltDetail",
      "vigor \\ cash",
      resetStatus
    );
  }

  $("salt").addEventListener("change", () => renderHalt(true));
  $("layer").addEventListener("change", () => renderHalt(true));
  renderHalt(false);

  makeGrid(
    "meeting",
    "Meeting-point water extension grid: water nights versus remaining cash",
    [7, 6, 5, 4, 3],
    Array.from({ length: 13 }, (_, i) => i * 2),
    (w, c) => data.meeting.find(r => r.water === w && r.cash === c),
    r => {
      const mark = r.wait ? "W" : r.giftWait ? "+" : "—";
      const cls = r.wait ? "c-reachable" : r.giftWait ? "c-cash" : "c-neither";
      const deltaText = r.delta === null ? "ineligible" : String(r.delta);
      const text =
        "Remaining cash " + r.cash + " coins, water " + r.water + " nights (vigor 95, 1 salt slab): wait legal " +
        yesNo(r.wait) + " → " + yesNo(r.giftWait) + "; arrival " + yesNo(r.b.arrival) + " → " + yesNo(r.g ? r.g.arrival : null) +
        "; Δutility " + deltaText + ".";
      return { mark, cls, text };
    },
    "meetingDetail",
    "water \\ cash",
    false
  );

  $("status").textContent =
    "Loaded " + data.rows.length + " templates, " + data.halt.length + " halt cells, and " + data.meeting.length + " meeting cells.";
}

if (typeof window !== "undefined" && window.STRAT_STRUCTURE_DATA) {
  render(window.STRAT_STRUCTURE_DATA);
} else {
  $("status").textContent = "Could not load retained results (structure-data.js missing).";
}
})();
