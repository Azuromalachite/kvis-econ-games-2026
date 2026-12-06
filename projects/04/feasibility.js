/* Act III planning aid. Only public resource snapshots enter this module. */
(() => {
"use strict";
const Campaign = window.KVIS04;
const SVG_NS = "http://www.w3.org/2000/svg";
const PLANS = [
  { water: 8, rest: false },
  { water: 8, rest: true },
  { water: 10, rest: false },
  { water: 10, rest: true }
];
let instanceSeq = 0;

function evaluate({ cash, vigor, salt }) {
  return PLANS.map(p => {
    const result = Campaign.agreement({ cash, vigor, salt }, { ...p, guide: true, letter: true });
    return { ...p, cost: cash - result.cash, ...result, legal: result.issues.length === 0 };
  });
}

function regions(salt, maxCash) {
  const rows = [];
  // Compress horizontal runs and merge identical bands vertically.
  for (let vigor = 0; vigor <= 100; vigor++) {
    const spans = [];
    for (let cash = 0; cash <= maxCash; cash++) {
      const count = evaluate({ cash, vigor, salt }).filter(p => p.legal).length;
      const last = spans[spans.length - 1];
      if (last && last.count === count) last.end = cash;
      else spans.push({ start: cash, end: cash, count });
    }
    const signature = JSON.stringify(spans);
    const last = rows[rows.length - 1];
    if (last && last.signature === signature) last.high = vigor;
    else rows.push({ low: vigor, high: vigor, signature, spans });
  }
  return rows.flatMap(r => r.spans.map(s => ({ ...s, low: r.low, high: r.high })));
}

function formatIssues(plan, vigor) {
  return plan.issues.map(msg => {
    if (plan.rest && vigor < Campaign.MIN_VIGOR - 12 && msg.includes("Rest the camels for a day before departing.")) {
      const rested = Math.min(100, vigor + 12);
      return "Even with a rest day (+12), camel condition (" + rested + "/100) stays below " + Campaign.MIN_VIGOR + ".";
    }
    return msg;
  }).join(" ");
}

function describePlan(plan, vigor) {
  const summary = plan.water + " nights · " + (plan.rest ? "1-day rest" : "no rest") + " · " + plan.cost + " coins — ";
  if (plan.legal) {
    return summary + "Allowed; " + plan.cash + " coins left; load " + plan.mass + "/" + Campaign.MAX_LOAD;
  }
  return summary + formatIssues(plan, vigor);
}

function cashTicks(maxCash) {
  const step = maxCash > 35 ? 10 : 5;
  const ticks = [];
  for (let c = 0; c <= maxCash; c += step) ticks.push(c);
  if (ticks[ticks.length - 1] !== maxCash) {
    if (maxCash - ticks[ticks.length - 1] < step / 2) ticks[ticks.length - 1] = maxCash;
    else ticks.push(maxCash);
  }
  return ticks;
}

function mount(host, { cash, vigor, salt }) {
  const idSeq = ++instanceSeq;
  const actual = Object.freeze({ cash, vigor, salt });
  const maxCash = Math.max(25, cash);
  const el = (name, words) => {
    const e = document.createElement(name);
    if (words !== undefined) e.textContent = words;
    return e;
  };

  const details = el("details");
  details.className = "sr4-feas";
  details.append(el("summary", "Explore departure feasibility (coins & camel)"));
  details.append(
    el("p", "Compare the four 8- and 10-night departures (with guide and takshif) while keeping your current salt cargo fixed. The map shows plans that meet departure rules, not a promise of arrival. Moving the sliders does not change your expedition."),
    el("p", "Your actual ledger (" + cash + " coins, camel condition " + vigor + "/100, " + Campaign.formatSalt(salt) + "):")
  );

  const actualList = el("ul");
  actualList.className = "sr4-feas-options";
  for (const p of evaluate(actual)) actualList.append(el("li", describePlan(p, vigor)));
  details.append(actualList);

  let built = false;
  details.addEventListener("toggle", () => {
    if (!details.open || built) return;
    built = true;

    const sEl = (name, attrs, words) => {
      const e = document.createElementNS(SVG_NS, name);
      for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, String(v));
      if (words !== undefined) e.textContent = words;
      return e;
    };

    const left = 52;
    const top = 16;
    const width = 276;
    const height = 202;
    const cw = width / (maxCash + 1);
    const vh = height / 101;
    const x = c => left + (c + 0.5) * cw;
    const y = v => top + (100 - v + 0.5) * vh;

    const svg = sEl("svg", { class: "sr4-feas-chart", viewBox: "0 0 348 262", "aria-hidden": "true" });
    const hatchId = "sr4-feas-hatch-" + idSeq;
    const defs = sEl("defs");
    const pattern = sEl("pattern", {
      id: hatchId,
      width: 6,
      height: 6,
      patternUnits: "userSpaceOnUse",
      patternTransform: "rotate(45)"
    });
    pattern.append(sEl("line", { x1: 0, y1: 0, x2: 0, y2: 6, class: "sr4-feas-hatch-line" }));
    defs.append(pattern);
    svg.append(defs);

    for (const r of regions(salt, maxCash)) {
      const rectAttrs = {
        x: left + r.start * cw,
        y: top + (100 - r.high) * vh,
        width: (r.end - r.start + 1) * cw,
        height: (r.high - r.low + 1) * vh
      };
      svg.append(sEl("rect", { ...rectAttrs, class: "sr4-feas-count-" + r.count }));
      if (r.count === 0) {
        svg.append(sEl("rect", { ...rectAttrs, class: "sr4-feas-hatch", fill: "url(#" + hatchId + ")" }));
      }
    }

    for (const c of cashTicks(maxCash)) {
      svg.append(sEl("text", { x: x(c), y: top + height + 16, "text-anchor": "middle" }, String(c)));
    }
    for (const v of [0, 53, 65, 100]) {
      svg.append(sEl("text", { x: left - 8, y: y(v) + 4, "text-anchor": "end" }, String(v)));
    }
    svg.append(
      sEl("text", { x: left + width / 2, y: top + height + 36, "text-anchor": "middle" }, "Cash (coins)"),
      sEl("text", { x: 14, y: top + height / 2, "text-anchor": "middle", transform: "rotate(-90 14 " + (top + height / 2) + ")" }, "Camel condition")
    );

    svg.append(sEl("circle", { cx: x(cash), cy: y(vigor), r: 5, class: "sr4-feas-actual-marker" }));
    const cursorHalo = sEl("path", { class: "sr4-feas-cursor-halo" });
    const cursor = sEl("path", { class: "sr4-feas-cursor" });
    svg.append(cursorHalo, cursor);

    const keyWrap = el("div");
    keyWrap.className = "sr4-feas-key";
    keyWrap.setAttribute("aria-hidden", "true");
    const legend = el("p");
    legend.className = "sr4-feas-legend";
    for (let n = 0; n <= 4; n++) {
      const chip = el("span", String(n));
      chip.className = "sr4-feas-count-" + n;
      legend.append(chip);
    }
    keyWrap.append(legend, el("p", "0–4 allowed plans · hatched: 0 allowed · circle: actual ledger · cross: what-if sliders."));
    details.append(svg, keyWrap);

    const controls = el("div");
    controls.className = "sr4-feas-controls";
    function range(title, max, value, kind) {
      const row = el("div");
      row.className = "sr4-feas-field";
      const head = el("div");
      head.className = "sr4-feas-field-head";
      const inputId = "sr4-feas-" + kind + "-" + idSeq;
      const label = el("label", title);
      label.setAttribute("for", inputId);
      const readout = el("output");
      readout.className = "sr4-feas-val mono";
      readout.setAttribute("aria-hidden", "true");
      const input = el("input");
      input.id = inputId;
      input.type = "range";
      input.min = "0";
      input.max = String(max);
      input.step = "1";
      input.value = String(value);
      head.append(label, readout);
      row.append(head, input);
      controls.append(row);
      return { readout, input };
    }

    const c = range("What-if cash (coins)", maxCash, cash, "cash");
    const v = range("What-if camel condition (/100)", 100, vigor, "vigor");
    const reset = el("button", "Reset to actual ledger");
    reset.type = "button";
    reset.className = "sr4-btn";
    controls.append(reset);

    const status = el("p");
    status.setAttribute("role", "status");
    const list = el("ul");
    list.className = "sr4-feas-options";
    details.append(controls, status, list);

    function refresh() {
      const h = { cash: Number(c.input.value), vigor: Number(v.input.value), salt };
      c.readout.textContent = h.cash + " coins";
      v.readout.textContent = h.vigor + "/100";
      c.input.setAttribute("aria-valuetext", h.cash + " coins");
      v.input.setAttribute("aria-valuetext", h.vigor + " of 100");
      const cx = x(h.cash);
      const cy = y(h.vigor);
      const crossPath = "M" + (cx - 7) + " " + cy + " H" + (cx + 7) + " M" + cx + " " + (cy - 7) + " V" + (cy + 7);
      cursorHalo.setAttribute("d", crossPath);
      cursor.setAttribute("d", crossPath);
      const options = evaluate(h);
      const allowed = options.filter(p => p.legal).length;
      status.textContent = allowed + " of 4 plans allowed at " + h.cash + " coins and " + h.vigor + "/100 camel condition.";
      list.replaceChildren();
      for (const p of options) list.append(el("li", describePlan(p, h.vigor)));
    }

    c.input.addEventListener("input", refresh);
    v.input.addEventListener("input", refresh);
    reset.addEventListener("click", () => {
      c.input.value = String(cash);
      v.input.value = String(vigor);
      refresh();
    });
    refresh();
  });

  host.append(details);
  return details;
}

Campaign.feasibility = { evaluate, regions, mount };
})();
