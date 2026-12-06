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
import { join, dirname, extname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const MIN_SCANNED = 15;
const MARKER = /^(<{7}|>{7}|\|{7})(\s|$)/;
const BINARY_SUFFIXES = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".pdf", ".gz", ".zip",
  ".woff", ".woff2", ".ttf", ".otf", ".ico", ".mp4", ".webm",
]);
const TEXT_SUFFIXES = new Set([
  ".md", ".mjs", ".js", ".cjs", ".css", ".html", ".htm", ".json",
  ".yml", ".yaml", ".txt", ".svg", ".csv", ".tsv", ".xml", ".toml",
  ".py", ".sh", ".bash", ".zsh", ".gitignore", ".gitattributes",
  ".editorconfig", ".nojekyll",
]);

const gitBytes = (args, cwd = REPO) => {
  try {
    return execFileSync("git", args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
  } catch {
    return null;
  }
};

const git = (args, cwd = REPO) => {
  const out = gitBytes(args, cwd);
  return out === null ? null : out.toString("utf8");
};

/** Split `git ls-files -z` output on NUL so quoted/Unicode/tab paths stay intact. */
const trackedPaths = (root) => {
  const buf = gitBytes(["ls-files", "-z"], root);
  if (buf === null) return null;
  const paths = [];
  let start = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 0) {
      if (i > start) paths.push(buf.subarray(start, i).toString("utf8"));
      start = i + 1;
    }
  }
  return paths;
};

const suffixOf = (rel) => {
  const base = rel.includes("/") ? rel.slice(rel.lastIndexOf("/") + 1) : rel;
  if (base.startsWith(".") && !base.slice(1).includes(".")) {
    return base.toLowerCase(); // e.g. .gitignore, .nojekyll
  }
  return extname(base).toLowerCase();
};

const isDeclaredBinary = (rel) => BINARY_SUFFIXES.has(suffixOf(rel));
const isRecognizedText = (rel) => TEXT_SUFFIXES.has(suffixOf(rel));

/** @returns {{ problems: string[], stats: { files: number, markers: number, not_git: number } }} */
export function check(root, { minScanned = MIN_SCANNED } = {}) {
  const listing = trackedPaths(root);
  if (listing === null) {
    return {
      problems: ["not a git work tree; refusing to report clean on unknown scope"],
      stats: { files: 0, markers: 0, not_git: 1 },
    };
  }

  const problems = [];
  let markers = 0;
  let scannedText = 0;

  for (const rel of listing) {
    const path = join(root, rel);
    let raw;
    try {
      raw = readFileSync(path);
    } catch (err) {
      problems.push(`${rel}: unreadable tracked file: ${err.message}`);
      continue;
    }

    if (isDeclaredBinary(rel)) continue;

    const hasNul = raw.includes(0);
    if (hasNul) {
      // Declared binaries already skipped; NUL in a known text suffix is damage, not "binary".
      if (isRecognizedText(rel)) {
        problems.push(`${rel}: recognized text file contains a NUL byte (damaged or misclassified)`);
        continue;
      }
      // Unknown suffix with NUL: treat as binary, skip.
      continue;
    }

    let text;
    try {
      text = raw.toString("utf8");
      // Node replaces invalid sequences with U+FFFD; round-trip detects corruption.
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
    const listing = trackedPaths(REPO);
    if (!listing || !listing.length) {
      console.error("SELF-TEST FAILED: host repository returned no tracked files");
      return 1;
    }
    const tracked = listing.filter((rel) => {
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

    // Non-ASCII path must be listed via -z and scanned.
    const unicodeRel = "docs/café-probe.md";
    mkdirSync(join(copyRoot, "docs"), { recursive: true });
    writeFileSync(join(copyRoot, unicodeRel), "# café probe\n", "utf8");
    sample.add(unicodeRel);

    execFileSync("git", ["init", "--quiet"], { cwd: copyRoot, stdio: "ignore" });
    execFileSync("git", ["add", "-A", "--"], { cwd: copyRoot, stdio: "ignore" });

    const listed = trackedPaths(copyRoot) || [];
    if (!listed.includes(unicodeRel)) {
      failures.push("NUL ls-files missed non-ASCII tracked path");
    }

    const minScan = Math.min(MIN_SCANNED, sample.size);
    const clean = check(copyRoot, { minScanned: minScan });
    if (clean.problems.length) {
      failures.push(`clean copy failed: ${clean.problems.slice(0, 2).join("; ")}`);
    }

    const readme = join(copyRoot, "README.md");
    const original = readFileSync(readme, "utf8");

    const plant = (label, mutated, shouldFail) => {
      writeFileSync(readme, mutated, "utf8");
      const fired = check(copyRoot, { minScanned: minScan }).problems.length > 0;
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
    const utfProblems = check(copyRoot, { minScanned: minScan }).problems;
    if (!utfProblems.some((p) => p.includes("not valid UTF-8"))) {
      failures.push("missed non-UTF-8 tracked text file");
    }
    writeFileSync(readme, original, "utf8");

    // NUL inside a recognized text suffix must fail (not silent binary skip).
    writeFileSync(readme, Buffer.from("ok\0<<<<<<< HEAD\n", "utf8"));
    const nulProblems = check(copyRoot, { minScanned: minScan }).problems;
    if (!nulProblems.some((p) => p.includes("NUL byte"))) {
      failures.push("missed NUL-damaged recognized text file");
    }
    writeFileSync(readme, original, "utf8");

    // Declared binary with NUL still skipped (no false positive).
    const pngRel = "assets/probe.png";
    mkdirSync(join(copyRoot, "assets"), { recursive: true });
    writeFileSync(join(copyRoot, pngRel), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x3c, 0x3c, 0x3c, 0x3c, 0x3c, 0x3c, 0x3c]));
    execFileSync("git", ["add", "--", pngRel], { cwd: copyRoot, stdio: "ignore" });
    const binProblems = check(copyRoot, { minScanned: minScan }).problems;
    if (binProblems.some((p) => p.startsWith(pngRel))) {
      failures.push("false positive on declared-binary PNG with NUL");
    }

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
    "self-test passed: clean tree passes, empty tree refuses, non-UTF-8 caught, NUL text caught, non-ASCII path listed, 4 markers caught, 2 look-alikes allowed",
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
