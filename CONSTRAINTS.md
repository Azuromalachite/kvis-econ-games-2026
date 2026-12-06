# Quality Constraints (`CONSTRAINTS.md`)

Written quality contract for `kvis-econ-games`. No rule lives here without a runnable command; tightening a threshold is silent, and loosening one requires a separate, justified exception rather than editing this file alongside a failing feature.

## Enforcement mode

- **Hard-fail mid-task:** Floor guard (`tests/floor-guard.mjs`) and all fast plain-Node suites (`< 2 s` total).
- **Measure-and-hold ratchet:** Week 4 WebP asset budget (`C2`) holds the measured baseline rather than allowing gradual bloat.
- **Warn mid-task, required pre-PR:** Browser playthrough & responsive/print smoke checks.
- **Optional hygiene (hand-run, not CI):** `node tests/check-conflict-markers.mjs` after merges or large multi-file edits; always prove new guards with `--self-test` or an equivalent planted defect (see below).

## Guard self-test discipline

Any new `tests/*` hygiene or contract guard must demonstrate a failing case: a `--self-test` (or planted-defect path) that exits non-zero on the planted defect and zero on a clean tree. Vacuous checks that only scan an empty scope, skip errors, or never assert are not allowed. Existing planted-defect suites (`tests/NN/planted-defects.mjs`) already follow this; extend the same norm to repo-wide tooling.

## Iterative-loop contract

Before a hillclimb, strategy sweep, parameter search or auto-fix loop, record answers to: (1) independent verification the loop does not optimise, (2) stop rule fixed in advance, (3) each pass adds information / plateau rule, (4) failures stay visible, (5) spend is bounded. Detail and rationale live in [game-change-review §Iterative loops](.claude/skills/game-change-review/SKILL.md#iterative-loops-before-a-hillclimb).

## Floor (always on, diff-scoped)

Command: `node tests/floor-guard.mjs --base origin/main`

- No weakened constraints: Never lower a minimum, raise a maximum, or delete a rule in `CONSTRAINTS.md` to make a change pass.
- No tests made easier: Never add `.skip`, `.todo`, `{ skip: true }`, delete a test file, or remove an assertion from an existing test without replacing it with an equal-or-stronger check.
- No silenced checkers: Never add inline lint/type/security suppression comments to bypass a check.
- No unfinished stubs: Never commit empty `catch {}` blocks, `TODO` markers, or `Not implemented` stubs in game or test code.
- No silent waivers: Any temporary exception must be logged as a dated row in `## Exceptions` with a reason and expiry date.

## Active constraints

| ID | Dimension | Threshold | Command | Scope |
| --- | --- | --- | --- | --- |
| C1 | Week 4 static-site & theme hygiene | at least 7 passing checks, at most 0 hardcoded colours or remote scripts | `node --test tests/04/page.test.mjs` | `projects/04/` |
| C2 | Week 4 WebP asset budget (ratchet) | at most 1750000 bytes total across local WebP assets | `node --test tests/04/page.test.mjs` | `projects/04/*.webp` |
| C3 | Week 4 historical evidence discipline | at least 4 inline source-vs-model notes across Acts I–IV decision cards, at most 0 broken `research/04/` links | `node --test tests/04/page.test.mjs` | `projects/04/` + `research/04/` |
| C4 | Week 4 engine invariants & storage hygiene | at least 12 passing invariant tests, at most 0 failures | `node --test tests/04/engine.test.mjs` | `projects/04/campaign.js` |
| C5 | Week 4 mutation / planted-defect gate | at least 14 planted defects caught, at most 0 uncaught | `node tests/04/planted-defects.mjs` | `projects/04/` + `tests/04/` |

> Measured baseline for `C2` (2026-12-05): `1,738,430` bytes across `sahara-opening.webp` and `act-1..4-art.webp` (hard ceiling under `2 MB`). Tighten `C2` whenever assets are recompressed.

## Pre-PR checks (warn mid-task, required before PR)

- Open `projects/04/index.html` and play through Acts I–IV at desktop (`1440×900`) and phone (`375×812`) widths with `0` console errors and `0` broken images.
- Open `act-2.html`, `act-3.html`, and `act-4.html` directly in a fresh tab (no `sessionStorage`) and confirm the labeled Practice Ledger loads cleanly.
- Verify print preview expands the Crossing Mosaic daily table (`beforeprint` + print CSS) and displays the closing letter cleanly.

## Exceptions

| ID | Rule | Reason | Expires |
| --- | --- | --- | --- |
