#!/usr/bin/env node
// Repo-wide conflict-marker (+ UTF-8) guard. Plain Node; no npm.
// Flags leftover merge markers at line start (<<<<<<<, >>>>>>>, |||||||).
// Bare "=======" is allowed (Markdown setext underlines); game 03's scoped
// packaging test remains stricter for that folder.
//
// Usage:
//   node tests/check-conflict-markers.mjs
//   node tests/check-conflict-markers.mjs --self-test
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const MIN_SCANNED = 15;
const MARKER = /^(<{7}|>{7}|\|{7})(\s|$)/;
const BINARY_SUFFIXES = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".pdf", ".gz", ".zip",
  ".woff", ".woff2", ".ttf", ".otf", ".ico", ".mp4", ".webm",
]);

const git = (args, cwd = REPO) => {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch {
    return null;
  }
};

const isDeclaredBinary = (rel, raw) => {
  const lower = rel.toLowerCase();
  const dot = lower.lastIndexOf(".");
  if (dot !== -1 && BINARY_SUFFIXES.has(lower.slice(dot))) return true;
  return raw.includes(0);
};

/** @returns {{ problems: string[], stats: { files: number, markers: number, not_git: number } }} */
export function check(root, { minScanned = MIN_SCANNED } = {}) {
  const listing = git(["ls-files"], root);
  if (listing === null) {
    return {
      problems: ["not a git work tree; refusing to report clean on unknown scope"],
      stats: { files: 0, markers: 0, not_git: 1 },
    };
  }

  const problems = [];
  let markers = 0;
  let scannedText = 0;

  for (const rel of listing.split(/\r?\n/).filter(Boolean)) {
    const path = join(root, rel);
    let raw;
    try {
      raw = readFileSync(path);
    } catch (err) {
      problems.push(`${rel}: unreadable tracked file: ${err.message}`);
      continue;
    }
    if (isDeclaredBinary(rel, raw)) continue;

    let text;
    try {
      text = raw.toString("utf8");
      // Node's toString replaces invalid sequences with U+FFFD; detect that
      // by comparing round-trip only when the buffer had high bytes.
      if (Buffer.from(text, "utf8").compare(raw) !== 0) {
        problems.push(`${rel}: tracked text file is not valid UTF-8`);
        continue;
      }
    } catch (err) {
      problems.push(`${rel}: tracked text file is not valid UTF-8 (${err.message})`);
      continue;
    }

    scannedText += 1;
    for (const [i, line] of text.split(/\r?\n/).entries()) {
      if (MARKER.test(line)) {
        markers += 1;
        problems.push(`${rel}:${i + 1}: leftover conflict marker: ${JSON.stringify(line.slice(0, 40))}`);
      }
    }
  }

  if (scannedText < minScanned) {
    problems.push(
      `scanned only ${scannedText} readable UTF-8 tracked text file(s), expected >= ${minScanned}; refusing vacuous pass`,
    );
  }
  return { problems, stats: { files: scannedText, markers, not_git: 0 } };
}

function selfTest() {
  const failures = [];
  const copyRoot = mkdtempSync(join(tmpdir(), "kvis-conflict-"));
  try {
    const listing = git(["ls-files"]);
    if (!listing || !listing.trim()) {
      console.error("SELF-TEST FAILED: host repository returned no tracked files");
      return 1;
    }
    const tracked = listing.split(/\r?\n/).filter((rel) => {
      try {
        readFileSync(join(REPO, rel));
        return true;
      } catch {
        return false;
      }
    });
    // Copy a bounded sample so self-test stays cheap; always include README.md.
    const sample = new Set(tracked.filter((r) => r === "README.md" || r === "AGENTS.md" || r === "LICENSE.md"));
    for (const rel of tracked) {
      if (sample.size >= 40) break;
      if (/\.(md|mjs|js|css|html|json|yml|yaml|txt)$/i.test(rel)) sample.add(rel);
    }
    for (const rel of sample) {
      const dst = join(copyRoot, rel);
      mkdirSync(dirname(dst), { recursive: true });
      copyFileSync(join(REPO, rel), dst);
    }

    execFileSync("git", ["init", "--quiet"], { cwd: copyRoot, stdio: "ignore" });
    execFileSync("git", ["add", "--", ...sample], { cwd: copyRoot, stdio: "ignore" });

    const clean = check(copyRoot, { minScanned: Math.min(MIN_SCANNED, sample.size) });
    if (clean.problems.length) {
      failures.push(`clean copy failed: ${clean.problems.slice(0, 2).join("; ")}`);
    }

    const readme = join(copyRoot, "README.md");
    const original = readFileSync(readme, "utf8");

    const plant = (label, mutated, shouldFail) => {
      writeFileSync(readme, mutated, "utf8");
      const fired = check(copyRoot, { minScanned: Math.min(MIN_SCANNED, sample.size) }).problems.length > 0;
      if (fired !== shouldFail) {
        failures.push(`${shouldFail ? "missed" : "false positive on"} ${label}`);
      }
      writeFileSync(readme, original, "utf8");
    };

    plant("full conflict block", `${original}\n<<<<<<< HEAD\na\n=======\nb\n>>>>>>> feat\n`, true);
    plant("orphan opener", `${original}\n<<<<<<< HEAD\n`, true);
    plant("orphan closer", `${original}\n>>>>>>> feat\n`, true);
    plant("diff3 base marker", `${original}\n||||||| base\n`, true);
    plant("setext heading", `${original}\nSection Heading\n===============\n`, false);
    plant("inline code mention", `${original}\nCheck \`<<<<<<<\` markers.\n`, false);

    // Non-UTF-8 tracked text must fail rather than be silently skipped.
    writeFileSync(readme, Buffer.from([0x23, 0x20, 0xc0, 0x01, 0x0a, 0x3c, 0x3c, 0x3c, 0x3c, 0x3c, 0x3c, 0x3c, 0x20, 0x48, 0x0a]));
    const utfProblems = check(copyRoot, { minScanned: Math.min(MIN_SCANNED, sample.size) }).problems;
    if (!utfProblems.some((p) => p.includes("not valid UTF-8"))) {
      failures.push("missed non-UTF-8 tracked text file");
    }
    writeFileSync(readme, original, "utf8");

    if (!check(copyRoot, { minScanned: 10_000 }).problems.length) {
      failures.push("min_scanned floor failed to reject small tree");
    }

    const emptyDir = mkdtempSync(join(tmpdir(), "kvis-conflict-empty-"));
    try {
      if (!check(emptyDir).problems.length) failures.push("empty non-git directory passed");
    } finally {
      rmSync(emptyDir, { recursive: true, force: true });
    }
  } finally {
    rmSync(copyRoot, { recursive: true, force: true });
  }

  if (failures.length) {
    console.error("SELF-TEST FAILED: " + failures.join("; "));
    return 1;
  }
  console.log(
    "self-test passed: clean tree passes, empty tree refuses, non-UTF-8 caught, 4 markers caught, 2 look-alikes allowed",
  );
  return 0;
}

function main(argv) {
  if (argv.includes("--self-test")) return selfTest();

  const { problems, stats } = check(REPO);
  if (problems.length) {
    for (const item of problems) console.error(item);
    return stats.not_git ? 2 : 1;
  }
  console.log(`ok: zero conflict markers across ${stats.files} tracked UTF-8 text file(s)`);
  return 0;
}

process.exit(main(process.argv.slice(2)));
