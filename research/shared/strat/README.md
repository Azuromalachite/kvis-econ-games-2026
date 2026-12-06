# STRAT — Economic regime atlas v0

Open [index.html](index.html) from a checkout or local static server. Research only; no playable game changes.

- **Status:** Exploratory research atlas (retrospective slices for Weeks 2–3; hypothetical conditional feasibility sweep for Week 4). Initial execution ran in connector V8 (exact version unrecorded); reproduced via `node research/shared/strat/reproduce.cjs` on **Node `v24.22.2`** with pinned-input verification and browser verification (details below).
- **Pre-registered protocol:** [protocol.md](protocol.md), committed at `5616d05` before the new Week 4 conditional sweep (base `c006dbb9c83bc3a048bcc6282f04438ff23d128b`).
  - *Protocol clarifications (post-execution, without altering `5616d05`):* (1) Week 3's 2% relative-lead near-tie band `(junk − dhow) / max(|junk|, |dhow|, 1)` is a bounded relative-lead diagnostic exception to the line-6 absolute-tolerance rule (all 144 tested values are positive dinars). (2) `index.html` does not execute `projects/04/campaign.js` at runtime—it loads `assets/theme.css` and precomputed `atlas.js`, while `reproduce.cjs` runs the local engine.

## Scope & STRAT milestone index

`STRAT` is the cross-game strategic regime diagnostics arc:

| Code | Scope | Status in v0 |
| --- | --- | --- |
| `R01` | Diagnostic contract (native-unit outcomes, regret, dominance, feasibility) | Established ([protocol.md](protocol.md)) |
| `R02` | Retrospective cross-week synthesis & native-unit maps | Complete (`index.html`) |
| `R03` | Near-optimal policy ensembles, behavioral disagreement & compression frontier | Partial (candidate counts in panels; no common held-out ensemble or frontier yet) |
| `R04` | Conditional regime boundaries | v0 (Week 4 wait-first Copper grid) |
| `R05` | Parameter / counterfactual regime slices | Partial (retained grid slices; no new causal parameter sweeps) |
| `R06` | Mechanism selection from historical evidence & sensitivity | Deferred (gated on dated source registers + pre-registration) |
| `R07` | Classroom learning & behavior validation | Deferred (requires consented classroom data, not synthetic counts) |
| `R08` | Approved design interventions | Deferred (follows `R06` & `R07`; preserves Week 2 freeze and Week 3 upstream build) |

## Pinned sources & SHA-256 manifest

Retained cells live in compact row-tuple form in [atlas.js](atlas.js) and are verified by [reproduce.cjs](reproduce.cjs) (`node research/shared/strat/reproduce.cjs`, CWD-independent, LF-normalized):

| File | Git blob (SHA-1) | SHA-256 (LF-normalized) |
| --- | --- | --- |
| [research/02/results/2026-11-19-plant-late.md](../../02/results/2026-11-19-plant-late.md) | `6d2398028954922d55162119ada7f4a0284c90a0` | `21f84ab53607229c57043ee532cef976106d33d4961709add82fa5128ef1f61c` |
| [research/03/results/2026-11-24-depth-liquidity/depth.csv](../../03/results/2026-11-24-depth-liquidity/depth.csv) | `4ee6e0f6af8834f5264e9b2610072a5d37878978` | `b11337357218d998690e77aeabbdebd733383ab8c0540b7aeefc392c386d194c` |
| [projects/04/campaign.js](../../../projects/04/campaign.js) | `a8f4f9a2f25789e59791d9628744274103e3dbae` | `728c92f7f2c5919f2321c8baf57bf6ef7558b523ad0b58808ce8c5298e476a72` |
| [protocol.md](protocol.md) | — | `c586e33cb7c911915495ac5555a9f76dadd1c360915e5f5c54614a06db656332` |
| [atlas.js](atlas.js) | — | `db3ce8198fd0167a15234adfb8462b3b40cab3b01ebcfbb7423551b2ead61eec` |
| [index.html](index.html) | — | `265aff2eefaeaa6473d3d0b7d4f144dad189c923d3c6582d66d83c889e80d854` |
| [reproduce.cjs](reproduce.cjs) | — | `b1a0e8888bde40e3e9ff9a0067215711876448eb1a26f1b1a64d33214fa305f2` |

## Results

### Week 2 — Frost & Silver (24 late-planting holdout cells)

Extracted from [2026-11-19-plant-late.md](../../02/results/2026-11-19-plant-late.md) (`320` held-out seeds under `ADVANCE_PLAN`; baseline never-late `20.63` mean hunger deaths):

| Lowest mean deaths among tested policies | Cells (of 24) |
| --- | ---: |
| `signal` (late when hazy) | 17 |
| `never` (never late) | 4 |
| `always` (always late) | 3 |

*Caveats:* Retrospective extraction under `ADVANCE_PLAN` (not the default plan). All 4 `never` wins (`15/12`, `20/8`, `20/10`, `20/12`) lie outside the original 14-cell pre-registered analytic band.

### Week 3 — Monsoon Navigator (144 S2 pooled hard-cap cells)

Extracted from [depth-liquidity results](../../03/results/2026-11-24-depth-liquidity/results.md) and [depth.csv](../../03/results/2026-11-24-depth-liquidity/depth.csv) (`144` `S2 / pool / hard` rows out of `1,024`, where `S2` caps all five ports, `pooled` shares one tonnage cap across goods, and `hard` imposes a strict tonnage ceiling; metric is best tested planner expected net profit `scored E-net` in dinars):

| Difficulty / Allowed wait | Dhow ahead | Junk ahead | Exact tie |
| --- | ---: | ---: | ---: |
| `normal` / wait `0` months | 18 | 18 | 0 |
| `normal` / wait `2` months | 0 | 36 | 0 |
| `hard` / wait `0` months | 18 | 18 | 0 |
| `hard` / wait `2` months | 1 | 35 | 0 |

*Caveats:* Allowing two months to sell largely eliminates the dhow advantage; the sole `hard / wait 2` dhow win (`cap 60 t`, recovery `0.1`, `-1.66%` signed lead) falls inside the 2% near-tie band. Values are deterministic, hazards-off, perfect-foresight, 10-lot-block planner lower bounds (not proven global optima). **Upstream source status remains exploratory, provenance-incomplete**; running `reproduce.cjs` verifies CSV extraction only, not the upstream Week 3 simulation.

### Week 4 — Salt-Road Apprentice (858 hypothetical Copper halt cells)

Conditional sweep on the named deterministic campaign seed `copper` (`missed` first rendezvous, `late` second) across `cash` `0..50` step `2` coins, `vigor` `45..95` step `5`, and `salt` `0/1/2` (`286` cells per slab count), testing the 6 UI options (`water` `7/8/10` nights × `rest` `yes/no`, guide + *takshif* on) under **wait-first Attempt-1 plans only** (no Night-5 preemptive return):

| Salt slabs | `×` No departure | `D` Depart only | `W` Wait/return, no retry | `R` Successful retry | Min sampled cash for `R` by vigor (`45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95`) |
| ---: | ---: | ---: | ---: | ---: | --- |
| `0` | 126 | 9 | 76 | 75 | `—, —, 38, 38, 36, 36, 34, 34, 34, 34, 34` |
| `1` | 126 | 9 | 76 | 75 | `—, —, 38, 38, 36, 36, 34, 34, 34, 34, 34` |
| `2` | 126 | 9 | 85 | 66 | `—, —, —, 38, 38, 36, 36, 34, 34, 34, 34` |

*Exact boundary witnesses (`reproduce.cjs`):*
- **Cash & wait (`1` slab, vigor `65`):** `14` coins → `0` legal plans; `15` coins → `1` legal plan (`8`-night water, cannot wait); `17` coins → `1` wait-and-return plan (`10`-night water).
- **Vigor (`1` slab, `17` coins):** vigor `52` → `0` legal plans (even with `+12` rest); vigor `53` → `1` legal plan.
- **Wait-first retry (`2` slabs, vigor `95`):** `34` coins reaches Walata on Attempt 2; `33` coins does not under **wait-first Attempt-1 plans**. *(Engine caveat: in `campaign.js`, departing Attempt 1 with 8-night water and retreating directly at Night 5 without waiting lowers this 2-slab vigor-95 retry threshold from 34 to 32 coins.)*
- **Capacity (`MAX_LOAD = 160`):** `2` slabs + `10`-night water = `144` units (allowed); `3` slabs + `10`-night water = `163` units (blocked as overloaded).

*Caveats:* Counts are grid frequencies, not arrival probabilities; hypothetical injected states need not be reachable (reachable Attempt-1 `copper` states lie in `vigor >= 74` and `cash` `42–53` for `0` slabs, `37–48` for `1` slab, `32–43` for `2` slabs). Grid stepping (`+2` cash, `+5` vigor) shifts odd/intermediate thresholds slightly (`15 → 16`, `17 → 18`, `53 → 55`). `0`-slab and `1`-slab grids are identical because `HEAVY_LOAD = 130` triggers only at `2` slabs (`144` vs `125` units). Because `water = 10` is uniquely required to wait, successful plan pairs (`<= 4`) and 2-coin near-optimal counts vary only over `{rest1, rest2}`.

## Cross-week diagnosis

- **Week 2:** Structural robustness holds across 72–88% of 500 parameter settings across four structural variants; late planting exhibits a useful conditional strategy; the herd experiment rejected a breeding-core strategy (`0/18` cells best with a positive floor). See [structural results](../../02/results/2026-11-18-structural-robustness.md) and [herd results](../../02/results/2026-11-19-herd-store.md).
- **Week 3:** Scale and market depth interact; the tested waiting option changes the ranking region. The baseline's scale advantage is not evidence that large vessels always dominated historical trade. See [economy skeleton](../../03/results/2026-11-22-economy-skeleton/results.md).
- **Week 4:** Hard feasibility thresholds and policy compressibility are different phenomena. On `main`, the companion Week 4 studies are now merged (none are runtime dependencies of v0): [current policy atlas](../../04/current-atlas/README.md) (#78), [resource values & rule compression](../../04/current-atlas/resource-rules.md) (#79), [reachable-state & belief audit](../../04/current-atlas/resource-beliefs.md) (#88, superseding #81), [insurance vs. information decomposition](../../04/current-atlas/insurance-information.md) (#82), and the optional Act III [departure feasibility aid](../../../projects/04/feasibility.js) (#84). This v0 slice tests one fixed event sequence, not global dominance or policy optimality.
- **STRAT-B companion extension (`R03A/B`, `R04A/B`):** See [structure.html](structure.html), [structure-report.md](structure-report.md), and [structure-protocol.md](structure-protocol.md) for the 256-template policy family, nonforced behavioral diversity, and conditional resource/joint-unlock topology (including the Night-5 early-retreat 32-coin boundary).

## Verification

- `node research/shared/strat/reproduce.cjs` (Node `v24.22.2`, run from repo root and from `research/shared/strat/`): **PASS** (`24 + 144 + 858` cells match, `8` guard witnesses + UI DOM contract pass, SHA-256 manifest recorded above; planted 1-cell mutation in a temporary copy failed as expected).
- `node tests/floor-guard.mjs --base origin/main`: **PASS** (`floor-guard: clean`).
- Browser smoke check (`http://127.0.0.1:8788/research/shared/strat/index.html` at `1440×900` desktop and `375×812` phone): **PASS** (`0` console/page errors, `24`/`36`/`286` interactive buttons, `aria-pressed` selection, dinar/coin units, `44px` controls, horizontal scroll contained inside `.wrapmap`). Print CSS was audited in source (`@media print` rules) rather than via a printed PDF capture.
- No playable game files were modified.
