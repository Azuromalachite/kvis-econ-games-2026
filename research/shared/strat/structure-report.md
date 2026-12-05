# STRAT-B — Strategy and constraint geometry

Companion extension to the [Economic Regime Atlas v0](index.html) ([README.md](README.md)) targeting Week 4 ([The Salt-Road Apprentice](../../../projects/04/README.md)), with zero playable game changes.

- **Status:** Exploratory research extension (synthetic cells and fixed evaluation seeds; not a confirmatory or classroom study).
- **Pre-registered protocol & revision record:** [structure-protocol.md](structure-protocol.md) was committed at `3ed3c9b` before execution (feature-branch commits preserved via standard merge: initial implementation `dc91408`, boundary assertion correction `8864696`, initial retained output `2902491`).
  - *Boundary correction (`8864696`):* The first run failed because it asserted v0's wait-first 34-coin boundary despite the protocol permitting early Night-5 retreat. Replacing that assertion with `30`/`32` cash witnesses and direct engine replay confirmed 32 coins suffices via early retreat; the protocol rules and policy family were unchanged.
  - *Post-review bugfix (`structure.cjs` + compact `structure-data.js`):* Independent EGM audit caught that `structure.cjs` recorded forced single-action phases (e.g., `returned` with only `close` legal) into shared decision histories, inflating `common` by 594 comparisons (`24,660 → 24,066` after restricting to `a.length > 1`, changing all-template disagreement from `3.11%` to `3.19%`). The fix also added protocol-required hand assertions for the joint-unlock witness (`32, 50, 1`) and `E.wait` water guard (`4` vs `5` nights), hardened the Pareto filter for `net === null`, added legal-setup-deduplicated diversity counts (`nearLegal`), and replaced the 233 KB single-line JSON blob with a compact lossless 44 KB multi-line UMD fixture (`structure-data.js`) so [structure.html](structure.html) works directly from disk (`file://`) or HTTP.
  - *Companion merges:* At protocol registration (`3ed3c9b`), `#79`, `#81`, `#82`, and `#83` were unmerged; on `main`, [current policy atlas](../../04/current-atlas/README.md) (`#78`), [resource-rules](../../04/current-atlas/resource-rules.md) (`#79`), [resource-beliefs](../../04/current-atlas/resource-beliefs.md) (`#88`, superseding `#81`), [insurance-information](../../04/current-atlas/insurance-information.md) (`#82`), [Economic Regime Atlas v0](README.md) (`#83`), and the optional Act III [feasibility aid](../../../projects/04/feasibility.js) (`#84`) are now merged.

## Definitions & formulas

- **STRAT-B milestones:** `R03A` (clause-budget complexity–performance frontier), `R03B` (near-optimal behavioral diversity on shared nonforced decision histories), `R04A` (conditional resource valuation under free gifts), and `R04B` (joint arrival-unlock constraint topology & meeting-point water extension). `R05`/`R08` (historical parameter ranges and approved interventions) remain open.
- **Utility accounting (`#78`):** `U = net + 100` on safe arrival at Walata; `U = net` on non-arrival settlement (closing at halt); `U = -200` on dead end.
- **Template ID schema (`kit:forage:taghazaWater:baseRest:clauseMask`):**
  - `kit` ∈ `{plain, dates, trade, heavy}`; `forage` ∈ `{0, 1}` (no/yes extra Sijilmasa forage);
  - `taghazaWater` ∈ `{10, 12}` (Taghaza target water nights); `baseRest` ∈ `{0, 1}` (default halt/returned rest preference);
  - `clauseMask` ∈ `0..7` (3-bit mask of optional conditional clauses: `+1` Taghaza `cash < 40` prefers `<= 1` salt slab; `+2` halt/returned `vigor < 75` forces rest; `+4` halt/returned `cash < 34` switches water to `8` nights).
- **Resource-gift contrasts (`R04A/B`):** Let `V(0)` be baseline conditional perfect-foresight utility, `V(c)` with `+2` cash, `V(v)` with `+12` vigor (capped at `100`), and `V(cv)` with both.
  - **Face-adjusted cash delta (`dcNet`):** `V(c) - V(0) - 2` (subtracts the 2-coin gift face value; can be `-2` when the gift does not change a dead-end outcome).
  - **Joint interaction:** `V(cv) - V(c) - V(v) + V(0)` (`+` complementary / superadditive; `-` substitutable / subadditive).

## R03A/B — Policy frontier & behavioral diversity

- **Family & seeds:** `256` deterministic observable templates evaluated on `32` training seeds (`stratfit-000..031`) and `64` fresh holdout seeds (`stratcheck-000..063`), yielding `16,384` held-out runs (`0` dead ends; all settled).
- **Frontier (`R03A`):** Every optional-clause budget `0–3` selects `heavy:1:12:0:0` (`train U = 95.4375`, `holdout U = 80.46875`, `55/64` arrivals, `-5.46875` net trial coins, `0` regret relative to best tested family mean—not an oracle). Because `heavy` + extra forage exceeds `MAX_LOAD = 160` (`172 > 160`), `decide()` falls back to `plain` with no forage; `heavy:1:12:0:0` beats the identical legal `plain:0:12:0:0` only because `"heavy:..."` sorts lexicographically before `"plain:..."`. Zero optional clauses does not mean zero decision logic (shared phase dispatch and legality guards remain active), and this finite 3-clause family does not bound all adaptive policies.
- **Behavioral diversity (`R03B`):** Within `5` utility units of the holdout best (`80.46875`):
  - **All templates (`13` IDs):** `12` IDs (`6` legal `plain:0:12:*` + `6` illegal `heavy:1:12:*` fallback twins) execute identical paths (`55/64` arrivals, `-5.46875` net, `U = 80.46875`); only `heavy:0:12:0:1` differs (`55/64` arrivals, `-9.875` net, `U = 76.0625`). Across `C(13,2) × 64 = 4,992` paired seed runs, `768/4,992` (`15.38%`) have distinct paths (`2` paired signatures); across `24,066` shared **nonforced** (`> 1` legal action) decision histories, `768/24,066` (`3.19%`) disagree.
  - **Legal-setup-deduplicated (`7` IDs, excluding the `6` illegal `heavy:1:*` fallback aliases):** `C(7,2) × 64 = 1,344` paired seed runs, `384/1,344` (`28.57%`) distinct paths (`2` signatures), and `384/5,679` (`6.76%`) shared nonforced decision-history disagreement.
  - **Pareto set** (minimizing dead ends, maximizing arrivals and settled net cash): the `12` identical `plain:0:12:*` / `heavy:1:12:*` IDs (`6` legal setups). Holdout near-set and Pareto set are descriptive only; no oracle or classroom claim is made.

## R04A/B — Conditional resource value & constraint topology

- **Halt grid (`858` cells = `26` cash `0..50` step `2` × `11` vigor `45..95` step `5` × `3` salt slabs `0..2`, fixed `copper` missed/late sequence, `<= 2` departures, early Night-5 retreat allowed):**
  - Arrival-unlock partition: `250` reachable without gifts, `14` cash-only (`+2` cash), `50` vigor-only (`+12` vigor, capped at `100`), `13` either independently, `19` joint-only, `512` neither (including joint).
  - Utility shift ranges: `dc` (`+2` cash) `0..180`, `dv` (`+12` vigor) `0..311`, joint interaction `-176..178`. Utility cliffs come from the `-200` dead-end penalty and `+100` arrival bonus and are not market shadow prices.
  - **Hand witnesses (`structure.cjs`):**
    - Joint-only unlock at `(cash 32, vigor 50, 1 slab)`: baseline and `+2` cash gift yield `U = -200` (dead end); `+12` vigor gift yields `U = -83` (close at halt, no arrival); joint gifts yield `U = 54` with arrival (`interaction = 137`).
    - Early-retreat cash boundary at `(cash 30 vs 32, vigor 95, 1 slab)`: `30` coins cannot arrive without gifts (`+2` cash unlocks arrival, `dc = 137`); `32` coins reaches Walata with `0` coins left via `8`-night Attempt 1 → Night-5 early retreat → `10`-night Attempt 2 (vs v0's `34`-coin wait-first boundary). This is a conditional perfect-foresight witness, not advice to retreat when the draw is unknown.
    - Direct `E.wait` water-guard witness: `4` nights at meeting rejected; `5` nights accepted.
- **Meeting-point water extension (`65` cells = `13` remaining cash `0..24` step `2` × `5` water levels `3..7`, fixed `vigor 95`, `1` salt slab, known missed Attempt 1):**
  - `+2` water unlocks `wait` in `26/65` cells, unlocks arrival in `0/65`, and changes optimal utility in `0/65` (`Δutility = 0`).
  - *Structural caveats:* Under perfect foresight of a known `"missed"` draw with `retreat` available, `wait` burns 2 water and 2 vigor for zero gain and is strictly dominated—so `Δutility = 0` is structural to this slice and does not contradict [resource-beliefs.md](../../04/current-atlas/resource-beliefs.md) (`#88`/`#81`), where the rendezvous draw is unknown. Also, at `1` slab and `water <= 7`, gifted load reaches at most `120 <= 160`, so `MAX_LOAD` never binds in this slice.

## Pinned sources, SHA-256 manifest & verification

Run from any directory: `node research/shared/strat/structure-run.cjs`. Open [structure.html](structure.html) directly from disk or any local static server.

| File | Git blob (SHA-1) | SHA-256 (LF-normalized) |
| --- | --- | --- |
| [projects/04/campaign.js](../../../projects/04/campaign.js) | `a8f4f9a2f25789e59791d9628744274103e3dbae` | `728c92f7f2c5919f2321c8baf57bf6ef7558b523ad0b58808ce8c5298e476a72` |
| [research/04/current-atlas/model.js](../../04/current-atlas/model.js) | `091457ea95c0688b8a9353c6f438f5f2c759519c` | `1ef33e8e4f2dfeebf3ba0bcc0261ff151187c946898ab1e7845613e2071de87c` |
| [structure.cjs](structure.cjs) | `deb12af771ba28b1064b74c704b73267ef6d105e` | `c0bce12bf8296eb83ef6a27e2dbea9aa2f532abeac280b28566d8222ac8db8b8` |
| [structure-protocol.md](structure-protocol.md) | — | `dfbbf3444e896daab21b0929d2426e89dd30c32b0a0a3efa334123c1918ff810` |
| [structure-data.js](structure-data.js) | — | `319e664376450547e111c4b2e6aa0457f223d40e422959f05ed41b2c7ed3350e` |
| [structure.html](structure.html) | — | `e92bc6c3f251060f17f98f13e86e20f6714465f76149018fad0b32eb9606c0a8` |
| [structure-view.js](structure-view.js) | — | `74562b05bfb0a8cc073c6c3f8dbb99b60fd8dcf8b01cc1cd476bbc0e72606169` |
| [structure-run.cjs](structure-run.cjs) | — | `995350e9d3b9538d691b9f069a81b1aabae87c7cea7b2ffb8ec2e5697790c176` |

- `node research/shared/strat/structure-run.cjs` (Node `v24.22.2`, run from repo root and `research/shared/strat/`): **PASS** (`256` templates, `858` halt cells, `65` meeting cells, `near` & `nearLegal` exact match, UI DOM contract pass; planted mutation `common: 24066 -> 24660` in a temporary copy failed as expected).
- `node research/shared/strat/reproduce.cjs`: **PASS** (companion v0 runner unaffected).
- `node tests/floor-guard.mjs --base origin/main`: **PASS** (`floor-guard: clean`).
- Live browser check (`http://127.0.0.1:8789/research/shared/strat/structure.html` at `1440×900` desktop and `375×812` phone): **PASS** (`0` console/page errors, `4` frontier rows, `13` near-optimal rows, `"13 (7)"` and `"3.19% / 6.76%"` KPIs, `286` halt + `65` meeting buttons, `44px` controls, 5-level magnitude layer shading, human-readable `yes`/`no` readouts, horizontal scroll contained inside `.wrapmap`). Print CSS was audited in source (`@media print` rules) rather than via a printed PDF capture.
