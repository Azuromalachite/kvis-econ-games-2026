# AGENTS.md

Conventions for AI agents (and humans) working in this repo. Keep this file and
`README.md` minimal: durable, game-specific detail lives in each game's
`projects/NN/README.md`, not here.

## What this repo is

A static GitHub Pages site of browser economics games for the classroom. The playable
games have **no build step, package manager or linter**. Do not run `npm install` or
`yarn` for the games. Checks use plain Node and, for game 02, Python 3 (its evidence
checker needs PyYAML in a separate test environment — see `tests/02/README.md`). Test
dependencies are not game dependencies. There is no CI for game checks: run
them by hand (rule 5). The only workflows are PR linters (title, size warning) in
`.github/workflows/` — repo hygiene, not game code.

## Layout

- `index.html` — hub page. Links to games; when adding `projects/NN/`, add a card here.
- `assets/theme.css` — the repo-wide theme: design tokens (CSS custom properties),
  dark-mode overrides, base element styles and layout primitives (`.wrap`, `.top`,
  `.mark`, `.panel`, `.btn`, …). Every hand-written page links it first and adds only
  its own rules (inline `<style>` or a `.css` file in its folder). Its tokens originated
  in `projects/02`; the hub was consistent with them and now shares them.
- `projects/NN/` — one folder per game: `index.html` (the entry point), any further pages
  and `.js` modules (rule 1), plus `README.md` with that game's
  durable rules, decisions, licence notes and freeze policy. **Read the game's README
  before touching the game**; put game-specific rules there, never in this file.
- `research/NN/` — evidence, literature, pre-registrations and results for game NN;
  `tests/NN/` — its checks. Neither is needed to play, and neither belongs in `projects/`.
- `guides/NN/` — a student walkthrough for game NN: an `index.html` with any screenshots
  beside it. A guide is not a game, so rule 1 does not apply to it. It links to the game and
  never changes it. Guides are repository material (`LICENSE.md`); a screenshot also carries
  its game's credits and licence. Every number in a guide comes from the game: from its own
  text, from playing it with the plan recorded on the page, or from a result on `main` in
  `research/NN/results/` that the guide cites by path, with its status as the result records
  it (exploratory if it records none) and what produced it (e.g. a planner, not students).
- `.nojekyll` — required for GitHub Pages; do not delete.
- `LICENSE.md` — the only licence file. It covers the repository material
  (CC BY-NC-SA 4.0) and has a section for each game, with that game's licence
  reproduced verbatim. Each game's `index.html` also carries its own notice. When adding
  a game, add its section and a row to the table there.

## Rules

1. **Plain HTML, CSS and JavaScript, organised by game.** Each game lives in
   `projects/NN/`, entry point `index.html`. It may have several pages and separate
   `.js` files, one concern per file, loaded in order with plain `<script src defer>`
   (this works from disk; `type="module"` needs a server). Inline `<script>` blocks
   don't defer, so put code that needs the files in a `defer` file too. No frameworks, bundlers,
   transpilers, npm packages or build step: the files in the folder are what the browser
   runs. A game exposes at most one global (e.g. `window.KVIS04`). A third-party library
   may be vendored as a pinned file with its licence header, its version and SHA-256
   recorded in the game's README. Game CSS goes inline or in a `.css` file in the folder.
   Apart from fonts (rule 3), a game loads nothing outside its folder except
   `assets/theme.css` (rule 4).
   - **State between pages:** use `sessionStorage` only when a later page needs it, with
     keys prefixed by game (`kvis04:`). Treat missing, malformed or stale state as no
     state: wrap reads and `JSON.parse` in try/catch, check a version field, and clear
     the game's keys on restart and at the end. Don't store student names or IDs unless
     a later page shows them. No `localStorage`, cookies or server for game state.
   - **Splitting an existing game** means updating everything that reads it in the same
     PR (`tests/NN/`, `research/NN/` tools and evidence paths, the game's README), and
     showing the checks still pass and still fail on a planted defect. Game 02 is frozen
     and splits only by its authors' decision; game 03 changes only upstream (see each
     game's README).
   - **Exception (approved with PR #5, 2026-11-22):** Monsoon Navigator's
     `projects/03/index.html` is generated with its theme inlined (see
     `projects/03/README.md`).
2. **New games** go in `projects/NN/` (entry point `index.html`) using the next
   number (04, 05, …), link `../../assets/theme.css` from each page, describe their
   rules in a `README.md` beside them, and get a card on the hub page.
3. **Remote dependencies**: the hub and hand-written games load fonts from Google Fonts
   and no remote scripts. Generated or rollback pages follow their game's README (game 03's
   page loads nothing remote). Do not add remote scripts to any hand-written page.
4. **Follow the shared theme.** Use the tokens in `assets/theme.css`; do not hardcode
   colors and do not restate shared rules inside a page. Keep game-specific styling in
   the game's folder, as rule 1 says. An image may be embedded or sit as a
   file beside the game's `index.html`. Either way, record its creator, source and
   licence, and never reference a file that isn't in the repo.
5. **Verify game changes by opening the file** in a browser at phone and desktop
   widths; prove styling moves by comparing before/after renders (outside the repo, per
   rule 8) and by checking the game's script (inline or in its `.js` files) is unchanged.
   For a game with several pages, play the whole flow and also open each later page
   directly and in a fresh tab. For documentation-only
   changes, check links, scope and consistency; do not claim a gameplay test. For each
   game you touched, run the checks in `tests/NN/README.md` and report the result. Keep
   pinned baselines passing, or replace a pinned-defect test on purpose when you fix
   that defect, or move a baseline only where the game's README allows; say so in the PR.
   Do not promote evidence status merely to pass.
6. Keep the site fully static — no server code, no build artifacts. The only exception is
   the generated `projects/03/index.html` (see that folder's README).
7. Default branch is `main`. Use a feature branch and PR for nontrivial changes,
   including redesigns, mechanics, historical claims, audits and repository policy.
   Title PRs `feat|enh|fix|chore: <short title>` and follow the template in
   `.github/pull_request_template.md` for the description; keep commit messages
   short (one line, same style). Before merging, get a review from someone other
   than the author (a person, or an agent that didn't write the change). Push
   directly to `main` only for trivial fixes: typos, broken links, or wording
   that changes no rule or claim.
8. **Commit only what the repo needs.** Run scratch work — one-off experiments, ad-hoc
   harnesses, exploratory test cases, screenshots, logs, exported PDFs, `node_modules` —
   **outside the repository**, in a temp directory, and report results in the PR
   description. Commit a check only when it guards a durable contract (a pinned
   baseline, a planted defect, a packaging or evidence rule); extend that game's existing
   suite in `tests/NN/` instead of adding parallel copies, and keep committed fixtures
   small and inspectable. Documentation goes to its one home: game rules to
   `projects/NN/README.md`, evidence and research to `research/NN/`, checks to
   `tests/NN/`, task-local reasoning to the PR — never a new overlapping report.

## Game-specific rules

- **Frost & Silver (`projects/02`) is a frozen teaching baseline.** Only bugs,
  accessibility, classroom feedback, evidence corrections and author decisions change
  it; new mechanics and scoring do not. The full freeze and research policy is in
  [`projects/02/README.md`](projects/02/README.md).
- **Monsoon Navigator (`projects/03`) presents the Atlas art direction, and its page is
  generated; do not edit it by hand.** The design target, licence notes, packaging and
  rebuild procedure are in [`projects/03/README.md`](projects/03/README.md).

## Agent guidance

Quality bars and diff-level floor enforcement live in [CONSTRAINTS.md](CONSTRAINTS.md); run `node tests/floor-guard.mjs --base origin/main` alongside the game checks. Optionally run the repo-wide hygiene guard `node tests/check-conflict-markers.mjs` (and its `--self-test`) after merges or when touching many files — hand-run like other game checks; it is not CI.

[game-change-review](.claude/skills/game-change-review/SKILL.md) is the single workflow
guide for agents: changes, review, checks that can fail, lean commits (rule 8), and
research retention. Use the game code for current behaviour and linked evidence records
for provenance and decisions.

For these tasks, load the matching checklist alongside it; a checklist supplements
it and doesn't replace it:

| Task | Checklist |
| --- | --- |
| Deployment, visual redesign, browser/offline/print/accessibility checks | [game-release-validation](.claude/skills/game-release-validation/SKILL.md) |
| Source-backed historical claims, dates, quantitative assumptions, evidence and asset rights | [historical-evidence-audit](.claude/skills/historical-evidence-audit/SKILL.md) |
| Adversarial (Reviewer 3) review of teaching/historical research prose | [adversarial-research-review](.claude/skills/adversarial-research-review/SKILL.md) |

**Independent review** (rule 7; nontrivial PRs) must satisfy all four conditions — see
[game-change-review §Get an independent review](.claude/skills/game-change-review/SKILL.md#get-an-independent-review):
artifact-only scope, re-derive at least one claim, record unverifiable gaps, no author
self-certification.

**New guards:** any new `tests/*` hygiene or contract guard must ship a planted failing
case (`--self-test` or an equivalent planted-defect path) that exits non-zero on the
defect and zero on a clean tree. A check that cannot fail proves nothing.
