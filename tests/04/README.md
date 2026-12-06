# Checks for The Salt-Road Apprentice (`projects/04`)

Plain Node checks (no npm packages). Run from the repository root:

```bash
node tests/floor-guard.mjs --base origin/main
node --test tests/04/page.test.mjs tests/04/engine.test.mjs
node tests/04/planted-defects.mjs
```

- `../floor-guard.mjs`: diff-scoped guard for `CONSTRAINTS.md` (catches weakened thresholds, deleted/skipped tests, removed assertions, silenced checkers, unfinished stubs, and untracked exceptions).
- `page.test.mjs`: guards LF-only endings, `../../assets/theme.css` linked first on every page, zero remote scripts, zero hard-coded colours in `campaign.css`, `dialogue.css`, or JS files, `<script src defer>` with zero inline `<script>` blocks, single `window.KVIS04` global, local WebP asset existence and `<= 1,750,000`-byte budget ratchet, inline `.sr4-source-note` discipline on Acts I–IV decision cards, `projects/04/README.md` links into `research/04/`, Act III `feasibility.js` parity, isolation, lazy rendering, and reset contracts; B1 Geometric Threshold palette, zero in-game experimental dropdown, per-act recipes (Act I periodic absence, Act II 90° CCW rotated full-bleed bed-clipped strata, Act III daylight/nocturnal curves, Act IV repeated four-edge enclosures & `8×8` diamonds), preserved research specimens, and one-to-one expedition-strata ledger mapping; and Acts I & III dialogue sequence, skip/replay, preserved choice state, script order, and print/source boundaries.
- `engine.test.mjs`: guards keyed-PRNG & preset determinism (0% Attempt-1 `"on-time"`, prototype-key safety), Act I four-kit trade-off frontier & `extraForage` guards, container-inclusive load capacity, reachable Act III camel condition & Rest-day utility, dynamic `buyEmergencyWater()` load calculation, phase guards on `depart()`/`wait()`/`retreat()`/`arrive()`, load-dependent Walata pricing, exact 2-slab Malli break-even consistency, hardened `v3` `sessionStorage` invariants, and legacy `v2` key cleanup.
- `planted-defects.mjs`: copies `projects/04` to a temp directory, injects 40 deliberate defects (colour leak, CDN script, unlinked theme, inline `<script>`, changed global namespace, broken `breakEven`, dead vigor threshold, broken `sessionStorage` clear, WebP budget overflow, missing source note, broken `research/04/` link, reintroduced Act I decoy, removed `Object.hasOwn` prototype guard, removed `arrive()` phase guard, `feasibility.js` storage leak, misordered `feasibility.js` script tag, omitted chapter threshold, dropped first ledger day, detached mineral-bed clip, shrunk Walata diamonds, `artwork.js` storage leak, broken dialogue skip, dialogue replay relocking choices, Practice Ledger audit leakage, stale identified report, misordered `classroom.js` script tag, dropped EDU wait trace, mismatched EDU seed compare, arbitrary EDU extra trace field, unknown crew water shown as zero, stale terminal ledger, omitted early-closure counts, silently preselected prediction, stale prediction on seed change, journey retreat drawn outward, journey ignoring pointer cancellation, and packing composition accepting a mismatch), and verifies that the suite catches every one.

## Research-only atlas checks

`node --test tests/04/current-atlas.test.mjs` checks the v3 decision adapter, named-seed structural counts, observation boundary, parent immutability and policy invariants. See [current atlas](../../research/04/current-atlas/README.md) for the registered sweep and reproduction command. This does not replace the game release checks above.

`node --test tests/04/resource-rules.test.mjs` guards ORTH03/POL-R01: matched resource perturbations, threshold cases, oracle recursion, compact rules and exact replay parity. See [resource and rule audit](../../research/04/current-atlas/resource-rules.md) for the registered runner and findings.

`node --test tests/04/resource-beliefs.test.mjs` guards ORTH03-R02/R03: exhaustive reachable-state coverage, observation-only belief partition, finite-ensemble recursion, resource thresholds and oracle bounds. See [reachable-state and belief audit](../../research/04/current-atlas/resource-beliefs.md) for the registered runner and findings.

`node --test tests/04/insurance-information.test.mjs` checks R05/R01 matched information decomposition, deterministic belief sampling, actual provision prices and forced-action replay. See [insurance and information audit](../../research/04/current-atlas/insurance-information.md).

`node --test tests/04/risk-sensitive.test.mjs` guards POL-R03A/RISK-R01–R05 micro-contracts: fractional lower-tail utility, exact arrival-count convolution, unsupported nondominated points, observation-only policy replay and independent synthetic CVaR comparison. It does **not** call `R.evaluate()`; weight-100 parity, oracle bounds, frontier replay, signature grouping and aggregate tables are enforced only by `node research/04/current-atlas/run-risk-sensitive.cjs`. See [risk-sensitive policy study](../../research/04/current-atlas/risk-sensitive.md) for the registered reproduction command and limitations.

Classroom tests extend `page.test.mjs`: versioned prediction validation, Play Only and Practice Ledger separation, signed net cash comparison, explicit local audit validation and leading-zero identifiers, literal text rendering, invalidation on edit, clearing and unchanged engine state, script ordering and absence of storage/network APIs in the audit module. Browser flow and print checks remain required.

EDU checks in `page.test.mjs` replay accepted actions through cache closure, paid emergency water, halt closure, retry, automatic arrival and alternate Walata settlements. They check terminal/state parity, model blob pin, local-only schema, practice/legacy exclusions and malformed traces. Run the existing suite and planted defects. The guide uses the same engine and trace module, not copied formulas. Browser walkthrough/keyboard/mobile/print/file-import checks remain required; no student records needed.

PLAY-R04/05 page checks cover read-only resource snapshots, untracked water, terminal hiding, live engine guard messages and local script order. Two additional planted defects remove terminal hiding and misrepresent unknown water as zero. Browser and accessibility observations remain necessary.

Student setup checks reproduce named-seed and pooled cash-reference bins from the actual atlas and exercise mode/seed/prediction order, explicit target selection, seed validation and resets.

PLAY-R12B extends `current-atlas.test.mjs` with synthetic terminal-set/branch-depth checks and exact named-seed receipt parity. Run `node research/04/playability/opportunity-audit.cjs` for the full named/custom reproduction and source hash manifest; the test does not rerun the 16 custom seeds. See [opportunity protocol](../../research/04/playability/opportunity-protocol.md).

Package B page checks cover committed-row mapping, stationary/reverse motion, all pacing rates, pause/cancel/skip and one-shot continuation, immutable engine state, exact packing components and post-save local handoffs. Three new planted defects corrupt reverse direction, drop pointer cancellation, or permit a packing sum mismatch. Native browser, touch and print checks remain required.

PLAY-R15–R18 prospective human-playability materials: `node research/04/playability/learning-fixtures.cjs` checks pinned engine/adapter/journey sources and prints the four synthetic moderator fixtures (not participant data). The existing `current-atlas.test.mjs` suite checks matched closure/retry prefix, exact terminal/ledger budgets, reversal and rejection of illegal/truncated/tampered fixtures. See [study protocol](../../research/04/playability/protocol.md) and [moderator task cards](../../research/04/playability/learning-tasks.md). Human recruitment, browser rehearsal and validated learning measurement are separate approval gates.

Act I sequential-focus checks cover explicit cinematic continuation, arrow labels, replay preservation, all packing combinations and exact legacy renderer delegation; three additional planted defects remove the phase callback, use SVG hidden property, or ignore meme preference. Actual painted scene, responsive focus and full campaign browser verification remain required.
