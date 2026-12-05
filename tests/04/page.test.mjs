import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const DEFAULT_DIR = fileURLToPath(new URL("../../projects/04", import.meta.url));
const dir = process.env.WEEK4_DIR || DEFAULT_DIR;

const HTML_FILES = ["index.html", "act-1.html", "act-2.html", "act-3.html", "act-4.html"];
const JS_FILES = ["campaign.js", "act-1.js", "chapter.js"];
const ASSETS = ["sahara-opening.webp", "act-1-art.webp", "act-2-art.webp", "act-3-art.webp", "act-4-art.webp"];
const TEXT_FILES = [...HTML_FILES, "campaign.css", ...JS_FILES];

test("all Week 4 text files are LF-only", () => {
  for (const f of TEXT_FILES) {
    const raw = readFileSync(path.join(dir, f), "utf8");
    assert.equal(raw.includes("\r"), false, `${f} contains CR/CRLF`);
  }
});

test("all local WebP art assets exist beside index.html", () => {
  for (const a of ASSETS) {
    assert.equal(existsSync(path.join(dir, a)), true, `missing asset ${a}`);
  }
});

test("every HTML page links ../../assets/theme.css before campaign.css, loads no remote scripts, and uses defer scripts only", () => {
  for (const f of HTML_FILES) {
    const html = readFileSync(path.join(dir, f), "utf8");
    const themeIdx = html.indexOf('href="../../assets/theme.css"');
    const gameIdx = html.indexOf('href="campaign.css"');
    assert.ok(themeIdx > -1, `${f} missing ../../assets/theme.css`);
    assert.ok(gameIdx > themeIdx, `${f} must link ../../assets/theme.css before campaign.css`);
    assert.equal(/<style[\s>]/i.test(html), false, `${f} should not contain inline <style>`);

    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const [, attrs, body] of scripts) {
      assert.equal(body.trim(), "", `${f} must not contain inline <script> body`);
      assert.ok(/\bdefer\b/i.test(attrs), `${f} script tag must use defer: ${attrs}`);
      assert.equal(/https?:\/\//i.test(attrs), false, `${f} must not load remote script: ${attrs}`);
    }
  }
});

test("campaign.css and all JS files contain zero hard-coded colours", () => {
  const css = readFileSync(path.join(dir, "campaign.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.equal(/#[0-9a-f]{3,8}\b/i.test(css), false, "campaign.css contains hex colour");
  assert.equal(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i.test(css), false, "campaign.css contains rgb/hsl colour");
  assert.equal(/:\s*(?:white|black)\b/i.test(css), false, "campaign.css contains named white/black colour");

  for (const f of JS_FILES) {
    const js = readFileSync(path.join(dir, f), "utf8");
    assert.equal(/#[0-9a-f]{3,8}\b/i.test(js), false, `${f} contains hard-coded hex colour`);
  }
  assert.ok(readFileSync(path.join(dir, "chapter.js"), "utf8").includes('"beforeprint"'), "chapter.js must expand daily table on beforeprint");
});

test("all JS files parse cleanly and campaign.js exposes only window.KVIS04", () => {
  for (const f of JS_FILES) {
    const code = readFileSync(path.join(dir, f), "utf8");
    new vm.Script(code, { filename: f });
  }
  const win = {};
  const ctx = vm.createContext({ window: win, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  vm.runInContext(readFileSync(path.join(dir, "campaign.js"), "utf8"), ctx);
  assert.deepEqual(Object.keys(win), ["KVIS04"]);
});
