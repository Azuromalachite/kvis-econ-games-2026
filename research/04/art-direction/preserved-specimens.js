/* Preserved Stratigraphic Chromatics research recipes & PR #80 INT-04 traversal record.
   Research-only archive: keeps alternative/control square specimens and INT-04 radial
   attempt projection outside the playable game UI (see refinement-brief.md §7). */
((root) => {
"use strict";

const PALETTES = {
  1: ["#EEE4CF", "#315A53"],
  2: ["#F5F2E8", "#DED6C5", "#CBBBA1", "#998773", "#665347"],
  3: ["#D5AD79", "#B18C9C", "#827DA8", "#50687C", "#273A4E"],
  4: ["#994B32", "#EFE2C7"]
};

const n = x => Number(x.toFixed(3));
const pt = (x, y) => n(x) + " " + n(y);
const rectStr = (x, y, w, h, fill, extra = "") =>
  '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" fill="' + fill + '"' + (extra ? " " + extra : "") + "/>";
const pathStr = (d, fill, stroke = "none", width = 1, opacity = 1, extra = "") =>
  '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + n(width) + '" opacity="' + opacity + '"' + (extra ? " " + extra : "") + "/>";
const svgWrap = (w, h, body, label) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + label + '">' + body + "</svg>";

function starPath(x, y, a, b) {
  return Array.from({ length: 16 }, (_, i) => {
    const t = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 2 ? b : a;
    return (i ? "L" : "M") + pt(x + r * Math.cos(t), y + r * Math.sin(t));
  }).join("") + "Z";
}

function curvedEdgePath(cx, cy, z, bow) {
  let d = "M" + pt(cx, cy - z);
  const rot = (x, y, k) => {
    for (let j = 0; j < k; j++) [x, y] = [-y, x];
    return pt(cx + x * z, cy + y * z);
  };
  for (let k = 0; k < 4; k++) d += " C" + rot(1 / 3 + bow, -2 / 3 - bow, k) + " " + rot(2 / 3 + bow, -1 / 3 - bow, k) + " " + rot(1, 0, k);
  return d + "Z";
}

// Preserved Act I square specimens (I-B missing-center & displaced-center controls).
function act1SquareAssembly(displaced = false) {
  const p = PALETTES[1];
  let out = rectStr(0, 0, 180, 180, p[0]);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const center = r === 1 && c === 1;
      if (center && !displaced) continue;
      const x = 34 + 56 * c + (center ? 10 : 0);
      const y = 34 + 56 * r - (center ? 9 : 0);
      out += pathStr(starPath(x, y, 26, 19), p[1]);
      out += pathStr(starPath(x, y, 14, 10), p[0]);
      out += rectStr(x - 4, y - 4, 8, 8, p[1], 'transform="rotate(45 ' + x + " " + y + ')"');
    }
  }
  for (const x of [62, 118]) {
    for (const y of [62, 118]) {
      out += pathStr("M" + (x - 7) + " " + y + " H" + (x + 7) + " M" + x + " " + (y - 7) + " V" + (y + 7), "none", p[1], 3);
    }
  }
  return svgWrap(180, 180, out, "Sijilmasa square assembly (" + (displaced ? "displaced" : "missing center") + ")");
}

// Preserved Act II unrotated controls (monochrome beds & optical-plane control) + 04 lateral alternate metadata.
function act2Control(mode = "beds", uid = 1) {
  const p = PALETTES[2];
  let out = rectStr(0, 0, 320, 248, p[0]) + rectStr(0, 0, 320, 32, p[2]);
  const weights = Array.from({ length: 28 }, (_, i) => 0.35 + 2.5 * (0.5 + 0.5 * Math.sin(2.17 * i)) ** 2);
  const sum = weights.reduce((a, b) => a + b, 0);
  const cycle = [2, 3, 1, 0, 2, 4, 1, 0, 3, 2, 0];
  let y = 32;
  weights.forEach((w, i) => {
    const h = (w * 105) / sum;
    const x = 192 + 12 * Math.sin(0.45 * i);
    out += pathStr("M0 " + n(y) + " H" + n(x) + " l14 4 H320 V" + n(y + h + 4) + " H" + n(x + 14) + " l-14 -4 H0Z", p[cycle[i % cycle.length]]);
    y += h;
  });
  out += rectStr(0, 137, 320, 15, p[3]) + rectStr(0, 152, 320, 55, p[1]) + rectStr(0, 207, 320, 13, p[4]) + rectStr(0, 220, 320, 28, p[2]);
  for (let x = 25; x < 320; x += 25) out += pathStr("M" + x + " 152 v55", "none", p[2], 1);
  if (mode === "optical") {
    const id = "sr4-res-plane-" + uid;
    out += '<defs><clipPath id="' + id + '"><path d="M92 48L237 48L273 130L117 130Z"/></clipPath></defs>';
    out += '<g clip-path="url(#' + id + ')" opacity="0.69">';
    for (let x = -100; x < 440; x += 7.5) out += pathStr("M" + n(x) + " 0 v248", "none", p[4], 1.15);
    out += '<g transform="rotate(-19 160 124)">';
    for (let x = -100; x < 440; x += 8.025) out += pathStr("M" + n(x) + " 0 v248", "none", p[0], 1.2);
    out += "</g></g>";
  }
  return svgWrap(320, 248, out, "Taghaza unrotated control (" + mode + ")");
}

// Preserved Act III T12C/D 300-degree reconstructions & square T13A/B references.
function act3Trajectory(variant = "T12C") {
  const p = PALETTES[3];
  const parallel = variant === "T12C";
  const count = parallel ? 36 : 48;
  const spread = parallel ? 75 : 65;
  const asym = parallel ? 35 : 20;
  const taper = parallel ? 45 : 60;
  const size = parallel ? 75 : 70;
  const align = parallel ? 0.95 : 0.85;
  const rot = parallel ? 1 : 2;
  const xy = (t, k) => {
    const a = ((t - 0.5) * 300 * Math.PI) / 180;
    return [186 - (105 + k * spread * 0.19) * Math.cos(a) + asym * 0.4 * (t - 0.5), 170 + (105 + k * spread * 0.14) * Math.sin(a) + asym * 0.21 * Math.sin(Math.PI * t)];
  };
  let out = rectStr(0, 0, 340, 340, p[0]) + '<g transform="rotate(' + (parallel ? -30 : -15) + ' 170 170)">';
  for (const k of parallel ? [-1, 0, 1] : [0]) {
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const a = xy(t, k);
      const l = xy(t - 0.0001, 0);
      const r = xy(t + 0.0001, 0);
      const angle = (Math.atan2(r[1] - l[1], r[0] - l[0]) * 180) / Math.PI * align + (i - (count - 1) / 2) * rot;
      const scale = (size / 100) * (1 - (taper / 100) * 0.75 * (1 - Math.sin(Math.PI * t))) * (parallel ? 0.85 : 0.65 + 0.55 * t);
      out += '<g transform="translate(' + pt(a[0], a[1]) + ") rotate(" + n(angle) + ") scale(" + n(scale) + ')" opacity="' + (parallel ? 0.24 : 0.29) + '">';
      out += parallel
        ? rectStr(-23, -34, 46, 68, p[(i + k + 5) % 5])
        : pathStr("M-35 -45 L0 " + n(-31 + 9 * t) + " L35 -45 V31 L0 " + n(45 - 7 * t) + " L-35 31Z", p[Math.min(4, Math.floor(5 * t))]);
      out += "</g>";
    }
  }
  return svgWrap(340, 340, out + "</g>", "Tisarahla " + variant + " 300-degree reconstruction");
}

function act3SquareRidges(night = false) {
  const p = PALETTES[3];
  let out = rectStr(0, 0, 280, 280, p[night ? 4 : 0]);
  for (let i = 0; i < 40; i++) {
    let d = "";
    for (let j = 0; j < 80; j++) {
      const t = j / 79;
      const a = (t - 0.5) * 3.9;
      const k = (i - 19.5) * 1.65 * Math.sin(Math.PI * t);
      d += (j ? "L" : "M") + pt(152 - (89 + k) * Math.cos(a), 140 + (100 + k * 0.55) * Math.sin(a));
    }
    out += pathStr(d, "none", p[night ? 3 - Math.floor(i / 10) : 1 + Math.floor(i / 10)], i % 7 === 0 ? 2.3 : 0.85, 0.75);
  }
  for (let i = 0; i < 25; i++) {
    const t = i / 24;
    const a = (t - 0.5) * 3.9;
    out += '<g transform="translate(' + pt(152 - 88 * Math.cos(a), 140 + 100 * Math.sin(a)) + ") rotate(" + n(90 - (t - 0.5) * 225 + i * 0.8) + ") scale(" + n(0.4 + 0.6 * Math.sin(Math.PI * t)) + ')">';
    out += pathStr("M-20 -25 L0 -16 L20 -25 V16 L0 25 L-20 16Z", p[night ? 4 - Math.floor(i / 5) : Math.floor(i / 5)], "none", 1, 0.26);
    out += "</g>";
  }
  return svgWrap(280, 280, out, "Tisarahla square T13 " + (night ? "nocturnal" : "daylight") + " reference");
}

// Preserved Act IV alternatives: square transformed enclosure (pos/inv), 60% crystal-module 3x3 (pos/inv), and PR #80 curved hierarchy (pos/inv).
function act4SquareEnclosure(inverse = false) {
  const p = PALETTES[4];
  const ink = p[inverse ? 1 : 0];
  const paper = p[inverse ? 0 : 1];
  let out = rectStr(0, 0, 180, 180, paper);
  out += pathStr(curvedEdgePath(90, 90, 77, 0.19), ink);
  out += pathStr(curvedEdgePath(90, 90, 66, 0.19), paper);
  out += pathStr(curvedEdgePath(90, 90, 61, 0.16), "none", ink, 1.25);
  for (const [x, y] of [[90, 51], [129, 90], [90, 129], [51, 90]]) {
    out += pathStr(curvedEdgePath(x, y, 21, 0.15), ink);
    out += pathStr(curvedEdgePath(x, y, 16, 0.15), paper);
    out += pathStr(curvedEdgePath(x, y, 11, 0.12), "none", ink, 1.1);
    out += rectStr(x - 4, y - 4, 8, 8, ink, 'transform="rotate(45 ' + x + " " + y + ')"');
  }
  out += rectStr(86, 86, 8, 8, ink, 'transform="rotate(45 90 90)"');
  return svgWrap(180, 180, out, "Walata square four-edge enclosure" + (inverse ? " (inverse)" : ""));
}

function act4CrystalModules(inverse = false) {
  const p = PALETTES[4];
  const ink = p[inverse ? 1 : 0];
  const paper = p[inverse ? 0 : 1];
  let out = rectStr(0, 0, 180, 180, paper);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = 34 + 56 * c;
      const y = 34 + 56 * r;
      for (let j = 0; j < 4; j++) {
        const z = 27 - 6.6 * j;
        const q = 0.592 * z;
        out += pathStr("M" + pt(x, y - z) + " Q" + pt(x + q, y - q) + " " + pt(x + z, y) + " Q" + pt(x + q, y + q) + " " + pt(x, y + z) + " Q" + pt(x - q, y + q) + " " + pt(x - z, y) + " Q" + pt(x - q, y - q) + " " + pt(x, y - z) + "Z", j % 2 ? paper : ink);
      }
      out += rectStr(x - 4, y - 4, 8, 8, ink, 'transform="rotate(45 ' + x + " " + y + ')"');
    }
  }
  return svgWrap(180, 180, out, "Walata 60%-derived 3x3 crystal modules" + (inverse ? " (inverse)" : ""));
}

function act4CurvedHierarchy(inverse = false) {
  const p = PALETTES[4];
  let out = rectStr(0, 0, 180, 180, p[inverse ? 0 : 1]);
  for (let i = 0; i < 4; i++) {
    const z = 72 - i * 16;
    const q = 0.592 * z;
    out += pathStr("M90 " + n(90 - z) + " Q" + pt(90 + q, 90 - q) + " " + n(90 + z) + " 90 Q" + pt(90 + q, 90 + q) + " 90 " + n(90 + z) + " Q" + pt(90 - q, 90 + q) + " " + n(90 - z) + " 90 Q" + pt(90 - q, 90 - q) + " 90 " + n(90 - z) + "Z", p[(i + (inverse ? 1 : 0)) % 2]);
  }
  out += pathStr("M90 82 L98 90 L90 98 L82 90Z", p[inverse ? 1 : 0]);
  return svgWrap(180, 180, out, "Walata curved hierarchy control" + (inverse ? " (inverse)" : ""));
}

// Preserved from PR #80 (INT-04): per-attempt 300-degree Act III radial traversal-record projection.
function projectAct3Attempts(days) {
  const result = { halt: [], attempts: [], other: [], pending: [] };
  let attempt = null;
  let pending = [];
  let previous = "";
  for (let i = 0; i < days.length; i++) {
    const d = { ...days[i], day: i + 1 };
    switch (d.stage) {
      case "Tisarahla stop":
        result.halt.push(d);
        break;
      case "Rest at Tisarahla":
        pending.push(d);
        break;
      case "Tisarahla → meeting point":
        if (previous !== "Tisarahla → meeting point") {
          attempt = { rest: pending, out: [], wait: [], back: [], arrival: [] };
          pending = [];
          result.attempts.push(attempt);
        }
        attempt.out.push(d);
        break;
      case "Waiting for the water party":
      case "Return to Tisarahla":
      case "Water party → Walata": {
        if (!attempt) throw new Error("Crossing entry without departure");
        const bucket = {
          "Waiting for the water party": "wait",
          "Return to Tisarahla": "back",
          "Water party → Walata": "arrival"
        }[d.stage];
        attempt[bucket].push(d);
        break;
      }
      default:
        result.other.push(d);
        break;
    }
    previous = d.stage;
  }
  result.pending = pending;
  return result;
}

function renderAct3AttemptArc(attempt, attemptNumber) {
  const p = PALETTES[3];
  const ang = t => ((-240 + 300 * t) * Math.PI) / 180;
  const xy = (t, r) => [170 + r * Math.cos(ang(t)), 170 + r * Math.sin(ang(t))];
  const arc = (a, b, r) => {
    let d = "";
    for (let i = 0; i <= 20; i++) {
      const pxy = xy(a + ((b - a) * i) / 20, r);
      d += (i ? "L" : "M") + pt(pxy[0], pxy[1]);
    }
    return d;
  };
  const mark = (d, a, b, r, kind) => {
    const w = 2 + d.vigor / 18;
    const dash = d.water === null ? "1 4" : d.water === 0 ? "2 4" : d.water <= 3 ? "7 4" : "none";
    const color = p[{ out: 3, wait: 2, back: 1, arrival: 4, rest: 2 }[kind]];
    return "<g><title>Ledger day " + d.day + " · " + d.stage + " · water " + (d.water === null ? "untracked" : d.water) + " · camel " + d.vigor + "</title>" +
      pathStr(arc(a, b, r), "none", color, w, 1, 'stroke-linecap="round" stroke-dasharray="' + dash + '"') + "</g>";
  };
  let out = rectStr(0, 0, 340, 340, p[0]);
  for (const [entries, kind] of [[attempt.out, "out"], [attempt.arrival, "arrival"], [attempt.back, "back"]]) {
    entries.forEach((_, i) => {
      const start = kind === "out" ? i / 7 : kind === "arrival" ? (5 + i) / 7 : (5 / 7) * (1 - i / 3);
      const end = kind === "out" ? (i + 1) / 7 : kind === "arrival" ? (6 + i) / 7 : (5 / 7) * (1 - (i + 1) / 3);
      const r = kind === "back" ? 77 : 112;
      for (let j = -5; j <= 5; j++) {
        out += pathStr(arc(start + 0.008 * Math.sign(end - start), end - 0.008 * Math.sign(end - start), r + j * 2.6), "none", p[kind === "back" ? 1 : 2], 0.55, 0.42);
      }
    });
  }
  const cp = 5 / 7;
  out += pathStr(arc(0, 1, 112), "none", p[4], 0.8, 0.55, 'stroke-dasharray="2 5"');
  attempt.out.forEach((d, i) => { out += mark(d, i / 7 + 0.006, (i + 1) / 7 - 0.006, 112, "out"); });
  attempt.wait.forEach((d, i) => { out += mark(d, cp - 0.012, cp + 0.012, 99 - i * 12, "wait"); });
  attempt.back.forEach((d, i) => { out += mark(d, cp * (1 - i / 3) - 0.006, cp * (1 - (i + 1) / 3) + 0.006, 77, "back"); });
  attempt.arrival.forEach((d, i) => { out += mark(d, (5 + i) / 7 + 0.006, (6 + i) / 7 - 0.006, 112, "arrival"); });
  attempt.rest.forEach((d, i) => { out += mark(d, 0, 0.012, 98 - i * 10, "rest"); });
  for (const [t, label] of [[0, "Depart"], [cp, "Checkpoint"], [1, "Walata"]]) {
    const [x, y] = xy(t, 145);
    out += '<text x="' + n(x) + '" y="' + n(y) + '" text-anchor="middle" font-size="9" fill="' + p[4] + '">' + label + "</text>";
  }
  const total = attempt.out.length + attempt.wait.length + attempt.back.length + attempt.arrival.length + attempt.rest.length;
  out += '<text x="170" y="165" text-anchor="middle" font-size="12" fill="' + p[4] + '">ATTEMPT ' + attemptNumber + "</text>";
  out += '<text x="170" y="184" text-anchor="middle" font-size="10" fill="' + p[4] + '">' + total + " recorded days</text>";
  return svgWrap(340, 340, out, "Attempt " + attemptNumber + ": 300-degree radial crossing record");
}

const exported = {
  PALETTES,
  act1SquareAssembly,
  act2Control,
  act3Trajectory,
  act3SquareRidges,
  act4SquareEnclosure,
  act4CrystalModules,
  act4CurvedHierarchy,
  projectAct3Attempts,
  renderAct3AttemptArc
};
if (typeof module === "object" && module.exports) module.exports = exported;
else root.SR4_PRESERVED_SPECIMENS = exported;
})(typeof window === "undefined" ? globalThis : window);
