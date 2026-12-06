import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const srcDir = fileURLToPath(new URL("../../projects/04", import.meta.url));
const testsDir = fileURLToPath(new URL(".", import.meta.url));

const DEFECTS = [
  {
    name: "hard-coded hex colour in campaign.css",
    file: "campaign.css",
    mutate: s => s + "\n.bad{color:#123456}\n",
  },
  {
    name: "remote CDN script added to act-1.html",
    file: "act-1.html",
    mutate: s => s.replace("</head>", '<script src="https://cdn.example.com/x.js" defer></script>\n</head>'),
  },
  {
    name: "shared theme unlinked from index.html",
    file: "index.html",
    mutate: s => s.replace('<link rel="stylesheet" href="../../assets/theme.css">', ""),
  },
  {
    name: "inline <script> added to act-2.html",
    file: "act-2.html",
    mutate: s => s.replace("</body>", "<script>window.leak=1;</script></body>"),
  },
  {
    name: "global namespace changed from KVIS04 to SaltRoad",
    file: "campaign.js",
    mutate: s => s.replace("window.KVIS04 =", "window.SaltRoad ="),
  },
  {
    name: "2-slab Malli breakEven omits 15-coin discount",
    file: "campaign.js",
    mutate: s => s.replace("(immediate + route.cost + discount) / unsold", "(immediate + route.cost) / unsold"),
  },
  {
    name: "Act III heavy-load threshold set back to dead 145",
    file: "campaign.js",
    mutate: s => s.replace("const HEAVY_LOAD = 130;", "const HEAVY_LOAD = 145;").replace("const MIN_VIGOR = 65;", "const MIN_VIGOR = 55;"),
  },
  {
    name: "sessionStorage.removeItem removed from clear()",
    file: "campaign.js",
    mutate: s => s.replace(/sessionStorage\.removeItem\(.*?\);/g, ""),
  },
  {
    name: "WebP asset budget exceeded (> 1,750,000 bytes)",
    file: "sahara-opening.webp",
    binaryMutate: target => appendFileSync(target, Buffer.alloc(20_000, 0)),
  },
  {
    name: "Act I inline source note removed from act-1.js",
    file: "act-1.js",
    mutate: s => s.replace('sourceNote.className = "sr4-source-note";', 'sourceNote.className = "note";'),
  },
  {
    name: "broken research/04 link in projects/04/README.md",
    file: "README.md",
    mutate: s => s.replaceAll("source-register.md", "missing-source-register.md"),
  },
  {
    name: "Act I impossible decoy reintroduced (heavy mass 58 > 160)",
    file: "campaign.js",
    mutate: s => s.replace("mass: 50,", "mass: 58,"),
  },
  {
    name: "prototype-key Object.hasOwn removed from PRESETS lookup",
    file: "campaign.js",
    mutate: s => s.replace("if (Object.hasOwn(PRESETS, s)) {", "if (PRESETS[s]) {").replace("if (Object.hasOwn(PRESETS, s) && n <= PRESETS[s].draws.length)", "if (PRESETS[s] && n <= PRESETS[s].draws.length)"),
  },
  {
    name: "out-of-phase guard removed from arrive()",
    file: "campaign.js",
    mutate: s => s.replace('if (s.phase !== "meeting" || (s.event !== "on-time" && s.event !== "late")) return false;', ""),
  },
  {
    name: "sessionStorage read leaked into feasibility.js",
    file: "feasibility.js",
    mutate: s => s.replace('"use strict";', '"use strict"; const leak = typeof sessionStorage !== "undefined" && sessionStorage.getItem("kvis04:main");'),
  },
  {
    name: "feasibility.js loaded before campaign.js in act-3.html",
    file: "act-3.html",
    mutate: s => s.replace('<script src="campaign.js" defer></script>\n<script src="feasibility.js" defer></script>', '<script src="feasibility.js" defer></script>\n<script src="campaign.js" defer></script>'),
  },
  {
    name: "geometric threshold omitted from Act IV",
    file: "act-4.html",
    mutate: s => s.replace('data-sr4-art="4"', 'data-sr4-art="0"'),
  },
  {
    name: "first recorded day omitted from expedition strata",
    file: "artwork.js",
    mutate: s => s.replace("days.entries()", "days.slice(1).entries()"),
  },
  {
    name: "chromatic interference clip detached from its mineral bed",
    file: "artwork.js",
    mutate: s => s.replace('path(clip, band.d, "currentColor");', 'path(clip, bands[0].d, "currentColor");'),
  },
  {
    name: "Walata central diamonds shrunk below original module size",
    file: "artwork.js",
    mutate: s => s.replace('width: 8, height: 8, transform: "rotate(45 " + x + " " + y + ")", fill, "data-center-diamond"', 'width: 4, height: 4, transform: "rotate(45 " + x + " " + y + ")", fill, "data-center-diamond"'),
  },
  {
    name: "sessionStorage read leaked into artwork.js",
    file: "artwork.js",
    mutate: s => s.replace('"use strict";', '"use strict"; const leak = typeof sessionStorage !== "undefined" && sessionStorage.getItem("kvis04:main");'),
  },
  {
    name: "dialogue skip fails to reveal choices",
    file: "dialogue.js",
    mutate: s => s.replace('const skip = button("Skip to choices", () => complete(true));', 'const skip = button("Skip to choices", () => render());'),
  },
  {
    name: "dialogue replay relocks economic choices",
    file: "dialogue.js",
    mutate: s => s.replace("if (finished) { index = 0; finished = false; render(); }", "if (finished) { index = 0; finished = false; controls.hidden = true; render(); }"),
  },
  {
    name: "student audit incorrectly allowed for practice",
    file: "classroom.js",
    mutate: s => s.replace("!run || run.practice || !run.classroom", "!run || !run.classroom"),
  },
  {
    name: "student audit retains stale identified report after edits",
    file: "classroom.js",
    mutate: s => s.replace('input.addEventListener("input", invalidate)', 'input.addEventListener("input", () => { status.textContent = ""; })'),
  },
  {
    name: "classroom module loaded after Act I",
    file: "act-1.html",
    mutate: s => s.replace('<script src="classroom.js" defer></script>\n<script src="act-1.js" defer></script>', '<script src="act-1.js" defer></script>\n<script src="classroom.js" defer></script>'),
  },
  {
    name: "EDU trace drops accepted wait decision",
    file: "chapter.js",
    mutate: s => s.replace('Campaign.trace.append(run, "wait");', ''),
  },
  {
    name: "EDU trace accepts mismatched scenario seeds",
    file: "trace.js",
    mutate: s => s.replace('a.trace.model!==b.trace.model||a.trace.seed!==b.trace.seed', 'a.trace.model!==b.trace.model'),
  },
  {
    name: "EDU trace accepts arbitrary extra top-level data",
    file: "trace.js",
    mutate: s => s.replace('Object.keys(v).length===keys.length&&', ''),
  },
  {
    name: "unknown crew water incorrectly shown as zero",
    file: "playability.js",
    mutate: s => s.replace("water:last?.water??null", "water:last?.water??0"),
  },
  {
    name: "terminal ledger retains pre-sale resources",
    file: "playability.js",
    mutate: s => s.replace("host.hidden=true;", "host.hidden=false;"),
  },
  {
    name: "return reference drops early-closure counts",
    file: "classroom.js",
    mutate: s => s.replace("returned: rows.reduce((n,r)=>n+r.bins[i][0],0)", "returned: 0"),
  },
  {
    name: "student target silently preselected",
    file: "act-1.js",
    mutate: s => s.replace('function syncMode() {','function syncMode() {\n  target.value = "0";'),
  },
  {
    name: "seed change retains stale prediction",
    file: "act-1.js",
    mutate: s => s.replace("syncSeedUI();\n  resetPrediction();\n  renderReference();","syncSeedUI();\n  renderReference();"),
  },
  {
    name: "journey retreat drawn outward instead of reverse",
    file: "journey.js",
    mutate: s => s.replace('take(["Return to Tisarahla"],3,2,1,0', 'take(["Return to Tisarahla"],3,2,0,1'),
  },
  {
    name: "journey ignores pointer cancellation",
    file: "journey.js",
    mutate: s => s.replace('"pointerup","pointercancel","lostpointercapture"', '"pointerup","lostpointercapture"'),
  },
  {
    name: "packing composition accepts a mismatch with engine",
    file: "journey.js",
    mutate: s => s.replace('if(parts.reduce((n,p)=>n+p.units,0)!==plan.mass)', 'if(false)'),
  },
  {
    name: "cinematic phase completion callback lost",
    file: "dialogue.js",
    mutate: s => s.replace("if (cinematic) options.onComplete();", ""),
  },
  {
    name: "SVG cargo hidden property instead of attribute",
    file: "camel.js",
    mutate: s => s.replace('.toggleAttribute("hidden", !show)', '.hidden = !show'),
  },
  {
    name: "meme mode ignores original rendering preference",
    file: "camel.js",
    mutate: s => s.replace("if (meme) return;", ""),
  },
];

let caught = 0;
for (const d of DEFECTS) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "kvis04-defect-"));
  try {
    cpSync(srcDir, tmp, { recursive: true });
    const target = path.join(tmp, d.file);
    if (d.binaryMutate) {
      d.binaryMutate(target);
    } else {
      const orig = readFileSync(target, "utf8");
      const mutated = d.mutate(orig);
      assert.notEqual(mutated, orig, `Mutation had no effect for: ${d.name}`);
      writeFileSync(target, mutated, "utf8");
    }
    let failed = false;
    try {
      execFileSync(process.execPath, ["--test", path.join(testsDir, "page.test.mjs"), path.join(testsDir, "engine.test.mjs")], {
        env: { ...process.env, WEEK4_DIR: tmp },
        stdio: "pipe",
      });
    } catch {
      failed = true;
    }
    assert.equal(failed, true, `Defect NOT caught: ${d.name}`);
    console.log("caught ", d.name);
    caught++;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
console.log(`all ${caught} planted defects caught; projects/04 unchanged`);
