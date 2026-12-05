import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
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
];

let caught = 0;
for (const d of DEFECTS) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "kvis04-defect-"));
  try {
    cpSync(srcDir, tmp, { recursive: true });
    const target = path.join(tmp, d.file);
    const orig = readFileSync(target, "utf8");
    const mutated = d.mutate(orig);
    assert.notEqual(mutated, orig, `Mutation had no effect for: ${d.name}`);
    writeFileSync(target, mutated, "utf8");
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
