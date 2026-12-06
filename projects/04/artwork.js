(() => {
"use strict";
// Production B1 Geometric Threshold & Expedition Strata renderer for Week 4.
// Implements owner-selected per-act recipes from refinement-brief.md §7 (PR #97).
// Preserved alternative/control recipes live in research/04/art-direction/preserved-specimens.js.
const NS = "http://www.w3.org/2000/svg";
const W = 1000;
const H = 70;
let mountUid = 0;
const mountedHosts = [];

const palette = (act, count) => Array.from({ length: count }, (_, i) => "var(--sr4-art-" + act + "-" + i + ")");
const n = x => Number(x.toFixed(3));
const point = (x, y) => n(x) + " " + n(y);
const element = (name, attrs = {}) => {
  const el = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};
const add = (parent, name, attrs) => {
  const el = element(name, attrs);
  parent.append(el);
  return el;
};
const rect = (g, x, y, width, height, fill) => add(g, "rect", { x: n(x), y: n(y), width: n(width), height: n(height), fill });
const path = (g, d, fill, stroke = "none", width = 1, opacity = 1) =>
  add(g, "path", { d, fill, stroke, "stroke-width": n(width), opacity });

function field(w, h, paper, label) {
  const g = element("svg", {
    width: w,
    height: h,
    viewBox: "0 0 " + w + " " + h,
    role: "img",
    "aria-label": label,
    preserveAspectRatio: "xMidYMid slice"
  });
  rect(g, 0, 0, w, h, paper);
  return g;
}

function star(x, y, a, b) {
  return Array.from({ length: 16 }, (_, i) => {
    const t = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 2 ? b : a;
    return (i ? "L" : "M") + point(x + r * Math.cos(t), y + r * Math.sin(t));
  }).join("") + "Z";
}

function curvedEdge(cx, cy, z, bow) {
  let d = "M" + point(cx, cy - z);
  const rotate = (x, y, k) => {
    for (let j = 0; j < k; j++) [x, y] = [-y, x];
    return point(cx + x * z, cy + y * z);
  };
  for (let k = 0; k < 4; k++) d += " C" + rotate(1 / 3 + bow, -2 / 3 - bow, k) + " " + rotate(2 / 3 + bow, -1 / 3 - bow, k) + " " + rotate(1, 0, k);
  return d + "Z";
}

function diamond(g, x, y, fill) {
  add(g, "rect", { x: x - 4, y: y - 4, width: 8, height: 8, transform: "rotate(45 " + x + " " + y + ")", fill, "data-center-diamond": "true" });
}

// Act I (01 — Horizontal grammar: I-B modular assembly with periodic absence i%5===2).
function thresholdAct1() {
  const p = palette(1, 2);
  const g = field(W, H, p[0], "Sijilmasa geometric threshold: repeated eight-pointed modular assembly with periodic absence");
  const R = 0.43 * H;
  const rInner = R * (19 / 26);
  const sOuter = R * (14 / 26);
  const sInner = R * (10 / 26);
  const pitch = 2.25 * R;
  const dSide = R * (8 / 26);
  const arm = 0.18 * R;
  const jointStroke = Math.max(0.8, (3 * R) / 26);
  const cy = H / 2;

  for (let i = 0; ; i++) {
    const cx = pitch / 2 + i * pitch;
    if (cx - R > W) break;
    if (i % 5 !== 2) {
      const mod = add(g, "g", { "data-sijilmasa-module": i });
      path(mod, star(cx, cy, R, rInner), p[1]);
      path(mod, star(cx, cy, sOuter, sInner), p[0]);
      add(mod, "rect", {
        x: n(cx - dSide / 2),
        y: n(cy - dSide / 2),
        width: n(dSide),
        height: n(dSide),
        transform: "rotate(45 " + point(cx, cy) + ")",
        fill: p[1],
        "data-center-diamond": "true"
      });
    }
    const jx = (i + 1) * pitch;
    if (jx < W) {
      path(g, "M" + point(jx - arm, cy) + " H" + n(jx + arm) + " M" + point(jx, cy - arm) + " V" + n(cy + arm), "none", p[1], jointStroke);
    }
  }
  return g;
}

// Act II (02 — Rotated full-bleed specimen: 90° CCW, quiet leading bed [0, X], detail onset aligned to dialogue text).
function thresholdAct2(uid = 0, insetX = 32) {
  const p = palette(2, 5);
  const X = n(Math.max(0, Math.min(W * 0.45, insetX)));
  const g = element("svg", {
    width: W,
    height: H,
    viewBox: "0 0 " + W + " " + H,
    role: "img",
    "aria-label": "Taghaza geometric threshold: rotated full-bleed mineral strata aligned to dialogue onset",
    preserveAspectRatio: "none"
  });
  // Full-bleed quiet leading field across entire band (no side gutters or inset box).
  rect(g, 0, 0, W, H, p[2]);

  // Nested SVG maps rotated detailed sequence [32..248] (width 216, height 320) into [X..W].
  const detail = add(g, "svg", {
    x: X,
    y: 0,
    width: n(W - X),
    height: H,
    viewBox: "32 0 216 320",
    preserveAspectRatio: "none",
    overflow: "hidden",
    "data-act2-detail": "true"
  });
  const rotated = add(detail, "g", { transform: "translate(0 320) rotate(-90)", "data-act2-rotated": "true" });

  // Exact 320x248 embedded-interference mineral source (28 variable laminae + 8 bed-clipped blue/rust accents + broad beds).
  rect(rotated, 0, 0, 320, 248, p[0]);
  rect(rotated, 0, 0, 320, 32, p[2]);
  const weights = Array.from({ length: 28 }, (_, i) => 0.35 + 2.5 * (0.5 + 0.5 * Math.sin(2.17 * i)) ** 2);
  const sum = weights.reduce((a, b) => a + b, 0);
  const cycle = [2, 3, 1, 0, 2, 4, 1, 0, 3, 2, 0];
  let y = 32;
  const bands = [];
  weights.forEach((w, i) => {
    const h = (w * 105) / sum;
    const x = 192 + 12 * Math.sin(0.45 * i);
    const d = "M0 " + n(y) + " H" + n(x) + " l14 4 H320 V" + n(y + h + 4) + " H" + n(x + 14) + " l-14 -4 H0Z";
    bands.push({ d, y, h, x });
    path(rotated, d, p[cycle[i % cycle.length]]);
    y += h;
  });
  rect(rotated, 0, 137, 320, 15, p[3]);
  rect(rotated, 0, 152, 320, 55, p[1]);
  rect(rotated, 0, 207, 320, 13, p[4]);
  rect(rotated, 0, 220, 320, 28, p[2]);
  for (let x = 25; x < 320; x += 25) path(rotated, "M" + x + " 152 v55", "none", p[2]);

  const blue = palette(3, 5)[3];
  const rust = palette(4, 2)[0];
  const defs = add(rotated, "defs", {});
  for (const [i, from, to, accent] of [
    [5, 48, 232, blue], [6, 48, 232, blue], [7, 48, 232, blue],
    [16, 138, 302, rust], [17, 138, 302, rust], [18, 138, 302, rust],
    [23, 22, 194, blue], [24, 22, 194, blue]
  ]) {
    const band = bands[i];
    const id = "sr4-bed-" + uid + "-" + i;
    const clip = add(defs, "clipPath", { id });
    path(clip, band.d, "currentColor");
    const region = add(rotated, "g", { "clip-path": "url(#" + id + ")", "data-mineral-bed": i });
    rect(region, from, band.y, to - from, band.h + 4, accent).setAttribute("opacity", ".58");
    const p2 = 7.5 * 1.07;
    const tiltShift = (band.h + 4) * Math.tan((19 * Math.PI) / 180);
    for (let x = from; x < to; x += 7.5) path(region, "M" + n(x) + " " + n(band.y) + " v" + n(band.h + 4), "none", p[4], 1.15, 0.69);
    for (let x = from - tiltShift; x < to; x += p2) path(region, "M" + n(x) + " " + n(band.y) + " l" + n(tiltShift) + " " + n(band.h + 4), "none", p[0], 1.2, 0.69);
  }
  return g;
}

// Act III (01 — Horizontal grammar: T13A/B-derived curvilinear ridges & translucent chevrons, daylight / nocturnal).
function thresholdAct3(night = false) {
  const p = palette(3, 5);
  const g = field(W, H, p[night ? 4 : 0], "Tisarahla geometric threshold: " + (night ? "nocturnal" : "daylight") + " curvilinear desert stratification");
  g.setAttribute("data-atmosphere", night ? "night" : "day");
  const period = 5 * H;
  for (let i = 0; i < 40; i++) {
    let d = "";
    const k = (i - 19.5) / 39;
    for (let j = 0; j <= 180; j++) {
      const x = (j * W) / 180;
      const a = (2 * Math.PI * x) / period;
      const y = H * (0.5 + 0.16 * Math.sin(a) + k * (0.60 + 0.13 * Math.cos(a)));
      d += (j ? "L" : "M") + point(x, y);
    }
    const color = p[night ? 3 - Math.floor(i / 10) : 1 + Math.floor(i / 10)];
    path(g, d, "none", color, i % 7 === 0 ? 0.012 * H : 0.0045 * H, 0.75);
  }
  const pitch = 0.42 * H;
  const chevScale = H / 95;
  for (let idx = 0; ; idx++) {
    const x = pitch / 2 + idx * pitch;
    if (x > W + pitch) break;
    const a = (2 * Math.PI * x) / period;
    const y = H * (0.5 + 0.16 * Math.sin(a));
    const slope = ((0.16 * H * 2 * Math.PI) / period) * Math.cos(a);
    const angle = (Math.atan(slope) * 180) / Math.PI;
    const plate = add(g, "g", {
      transform: "translate(" + point(x, y) + ") rotate(" + n(angle) + ") scale(" + n(chevScale) + ")",
      "data-chevron": idx
    });
    const color = p[night ? 4 - (idx % 5) : idx % 5];
    path(plate, "M-20 -25 L0 -16 L20 -25 V16 L0 25 L-20 16Z", color, "none", 1, 0.26);
  }
  return g;
}

// Act IV (01 — Horizontal grammar: repeated candidate four-edge transformed enclosures in exact 180x180 source units).
function thresholdAct4() {
  const p = palette(4, 2);
  const ink = p[0];
  const paper = p[1];
  const g = field(W, H, paper, "Walata geometric threshold: repeated four-edge transformed enclosures");
  const factor = H / 180;
  const pitch = 180 * factor;
  const cy = H / 2;

  for (let i = 0; ; i++) {
    const cx = pitch / 2 + i * pitch;
    if (cx - pitch / 2 > W) break;
    const enc = add(g, "g", {
      transform: "translate(" + point(cx - 90 * factor, cy - 90 * factor) + ") scale(" + n(factor) + ")",
      "data-walata-enclosure": i
    });
    path(enc, curvedEdge(90, 90, 77, 0.19), ink);
    path(enc, curvedEdge(90, 90, 66, 0.19), paper);
    path(enc, curvedEdge(90, 90, 61, 0.16), "none", ink, 1.25);
    for (const [x, y] of [[90, 51], [129, 90], [90, 129], [51, 90]]) {
      const mod = add(enc, "g", { "data-walata-module": "true" });
      path(mod, curvedEdge(x, y, 21, 0.15), ink);
      path(mod, curvedEdge(x, y, 16, 0.15), paper);
      path(mod, curvedEdge(x, y, 11, 0.12), "none", ink, 1.1);
      diamond(mod, x, y, ink);
    }
    diamond(enc, 90, 90, ink);
  }
  return g;
}

function measureAct2Inset(host) {
  if (typeof window === "undefined" || typeof host.getBoundingClientRect !== "function") return 32;
  const bandRect = host.getBoundingClientRect();
  if (!bandRect || bandRect.width <= 0) return 32;
  const novel = host.closest ? host.closest(".novel") : null;
  const scene = novel && novel.querySelector ? novel.querySelector(".scene") : null;
  if (!scene) return 32;
  let d = 0;
  const dialogueText = scene.querySelector ? scene.querySelector(".sr4-dialogue-words") : null;
  if (dialogueText && typeof dialogueText.getBoundingClientRect === "function") {
    const textRect = dialogueText.getBoundingClientRect();
    if (textRect.width > 0) d = textRect.left - bandRect.left;
  }
  if (!(d > 0) && typeof window.getComputedStyle === "function") {
    const sceneRect = scene.getBoundingClientRect();
    const padLeft = parseFloat(window.getComputedStyle(scene).paddingLeft) || 0;
    d = (sceneRect.left - bandRect.left) + padLeft;
  }
  if (!(d > 0)) return 32;
  return (W * d) / bandRect.width;
}

function updateAct2Alignment(host) {
  const detail = host.querySelector ? host.querySelector('[data-act2-detail="true"]') : null;
  if (!detail) return;
  const X = n(Math.max(0, Math.min(W * 0.45, measureAct2Inset(host))));
  detail.setAttribute("x", String(X));
  detail.setAttribute("width", String(n(W - X)));
}

function renderThreshold(act, uid, atmosphere = "day", insetX = 32) {
  if (act === 1) return thresholdAct1();
  if (act === 2) return thresholdAct2(uid, insetX);
  if (act === 3) return thresholdAct3(atmosphere === "night");
  if (act === 4) return thresholdAct4();
  return null;
}

function mount(host, act, atmosphere = "day") {
  const uid = ++mountUid;
  const insetX = act === 2 ? measureAct2Inset(host) : 32;
  const svg = renderThreshold(act, uid, atmosphere, insetX);
  if (!svg) return;
  host.replaceChildren(svg);
  const existing = mountedHosts.find(entry => entry.host === host);
  if (existing) {
    existing.act = act;
    existing.uid = uid;
    existing.atmosphere = atmosphere;
  } else {
    mountedHosts.push({ host, act, uid, atmosphere });
  }
  if (act === 2 && typeof window !== "undefined") {
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => updateAct2Alignment(host));
    }
    if (typeof ResizeObserver === "function" && !host._sr4ResizeObserver) {
      const ro = new ResizeObserver(() => updateAct2Alignment(host));
      ro.observe(host);
      host._sr4ResizeObserver = ro;
    }
  }
}

function setAtmosphere(act, atmosphere) {
  const mode = atmosphere === "night" ? "night" : "day";
  for (const entry of mountedHosts) {
    if (entry.act !== act || entry.atmosphere === mode) continue;
    entry.atmosphere = mode;
    const svg = renderThreshold(act, entry.uid, mode);
    if (svg) entry.host.replaceChildren(svg);
  }
}

// Stage colors are groups, not reconstructed historical daily stages.
// Keep all actual rows including retreats; unknown labels remain visibly unclassified.
function phase(stage) {
  switch (stage) {
    case "Sijilmasa → Taghaza": return 1;
    case "Taghaza stop": case "Dry crossing · heat": case "Taghaza → Tisarahla": case "Return to caravan cache": return 2;
    case "Tisarahla stop": case "Rest at Tisarahla": case "Tisarahla → meeting point": case "Waiting for the water party": case "Return to Tisarahla": return 3;
    case "Water party → Walata": return 4;
    default: return 0;
  }
}

const PHASE_META = [
  { label: "Unclassified", color: "var(--sr4-art-2-4)" },
  { label: "Sijilmasa → Taghaza", color: "var(--sr4-art-1-1)" },
  { label: "Taghaza & dry crossing", color: "var(--sr4-art-2-3)" },
  { label: "Tisarahla & attempts", color: "var(--sr4-art-3-3)" },
  { label: "Approach to Walata", color: "var(--sr4-art-4-0)" }
];

function strata(days) {
  days = Array.isArray(days) ? days : [];
  const fig = document.createElement("figure");
  fig.className = "sr4-strata";
  const heading = document.createElement("figcaption");
  heading.textContent = "Expedition strata · " + days.length + " recorded days";
  fig.append(heading);
  if (!days.length) {
    const p = document.createElement("p");
    p.textContent = "No journey days recorded.";
    fig.append(p);
    return fig;
  }
  const g = element("svg", {
    width: 340,
    height: 240,
    viewBox: "0 0 340 240",
    role: "img",
    "aria-label": "Modern layered portrait of " + days.length + " recorded days, top to bottom. Exact daily water and camel condition appear in the Day-by-day crossing below.",
    preserveAspectRatio: "xMidYMid meet"
  });
  rect(g, 0, 0, 340, 240, "var(--sr4-art-2-0)");
  const count = days.length;
  const step = 200 / count;
  const widthStep = Math.min(8, Math.max(1.4, step));
  const counts = [0, 0, 0, 0, 0];
  let retreats = 0;
  for (const [i, d] of days.entries()) {
    const stage = typeof d?.stage === "string" ? d.stage : "";
    const t = (i + 0.5) / count;
    const y = 20 + 200 * t;
    const a = phase(stage);
    const retreat = stage.startsWith("Return to ");
    counts[a]++;
    if (retreat) retreats++;
    const color = PHASE_META[a].color;
    const layer = add(g, "g", { "data-ledger-day": i + 1, "data-phase": a, "data-return": retreat ? "yes" : "no" });
    const title = add(layer, "title", {});
    title.textContent = "Day " + (i + 1) + " · " + (stage || "Unclassified") + " · water " + (d?.water === null || d?.water === undefined ? "untracked" : d.water + " nights") + " · condition " + (d?.vigor ?? "—") + "/100";
    // Fixed VG-08 deformation; line spacing is chronological, not a water or vigor score.
    const D = 50;
    const direction = retreat ? -1 : 1;
    const stroke = path(
      layer,
      "M" + point(14 + 28 * t, y) +
      " L" + point(119 + 45 * t, y + direction * 0.15 * D * Math.sin(0.23 * i)) +
      " L" + point(234 - 15 * t, y - 6 + direction * 0.12 * D * Math.cos(0.35 * i)) +
      " L" + point(326 - 37 * t, y + direction * 0.09 * D * Math.sin(0.30 * i)),
      "none",
      color,
      widthStep * 0.78 * (i % 5 === 0 ? 1.4 : 0.88),
      1
    );
    if (retreat) stroke.setAttribute("stroke-dasharray", "4 3");
  }
  fig.append(g);
  const legend = document.createElement("p");
  legend.className = "sr4-strata-legend";
  for (const [i, meta] of PHASE_META.entries()) {
    if (!counts[i]) continue;
    const chip = document.createElement("span");
    chip.className = "sr4-strata-chip";
    const swatch = document.createElement("span");
    swatch.className = "sr4-strata-swatch";
    swatch.setAttribute("aria-hidden", "true");
    swatch.setAttribute("data-phase-swatch", String(i));
    const txt = document.createElement("span");
    txt.textContent = meta.label + " " + counts[i];
    chip.append(swatch, txt);
    legend.append(chip);
  }
  fig.append(legend);
  const note = document.createElement("p");
  note.textContent =
    "Modern graphic summary of your simulated run (not a historical chart). One line per recorded day, top to bottom. Stage colors match chapter palettes" +
    (retreats ? "; dashed reversed lines mark return days (" + retreats + " recorded)." : " (no return days in this run).") +
    " Exact daily water and camel condition appear in the Day-by-day crossing below; no onward days are inferred.";
  fig.append(note);
  return fig;
}

if (typeof window !== "undefined") {
  window.KVIS04.artwork = { mount, setAtmosphere, strata, phase, updateAct2Alignment };
  for (const host of document.querySelectorAll("[data-sr4-art]")) {
    mount(host, Number(host.dataset.sr4Art), host.dataset.sr4Atmosphere || "day");
  }
  if (typeof window.addEventListener === "function") {
    window.addEventListener("resize", () => {
      for (const entry of mountedHosts) {
        if (entry.act === 2) updateAct2Alignment(entry.host);
      }
    });
  }
}
})();
