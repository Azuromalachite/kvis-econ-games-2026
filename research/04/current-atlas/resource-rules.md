# Resource values and interpretable policy audit — ORTH03 / POL-R01

**Status: exploratory; research-only** (Node `v24.22.2` CLI reproduction and `floor-guard` verified locally; independent review completed prior to merge). [Registered protocol](../pre-registrations/2026-12-06-resource-values-rules.md) committed before execution at `2830ad02a0218bda9f47d6a9257381411f807ff7` (pre-merge branch commit). Follow-up to merged [PR #78](README.md) ([browser explorer](index.html)) against [Week 4 game rules](../../../projects/04/README.md), pinned to engine blob `a8f4f9a2f25789e59791d9628744274103e3dbae`. No playable code, art, or baseline policy files changed.

**Notation:** `ORTH03` = orthogonal study 03 (paired resource counterfactuals); `POL-R01` = policy-rule distillation study 01. All cash figures are in game trial coins. Synthetic utility `U = net cash + 100 * arrival` (dead end `-200`), where `net cash = ending cash - funding` (local Walata settlement only, excluding unmodeled onward Malli returns).

## POL-R01 — Extract the rules

Fit the existing empirical history optimizer on `train-000..031`. Its 17 history-action entries reduce to six phase-specific trees (seven leaves, one split). These rules imitate a finite-sample automated planner under a synthetic utility objective; they are **diagnostic summaries, not recommended student strategy or game rules**. Training decision support is not independent sample size:

| Phase | Extracted action | Training visits |
| --- | --- | ---: |
| Setup | Plain cargo, mandatory reserve, no extra forage | 32 |
| Taghaza | 12 nights of water, two slabs | 32 |
| Initial halt (Tisarahla) | Guide + takshif, 10 water, no rest | 32 |
| Night-five absence | Wait | 37 |
| Returned halt (Tisarahla) | Retry with guide + takshif, 10 water, no rest if cash >8.5* | 8 |
| Returned halt (Tisarahla) | Close if cash <=8.5* | 1 |
| Walata | Sell both slabs locally | 31 |

\*Returned training cash values were only `0` and `17` trial coins (integer currency): `8.5 = (0 + 17) / 2` is a classification midpoint, **not the engine's affordability threshold** (`17` coins for a 10-water no-rest retry; `15` coins for the cheapest legal 8-water retry). Engine legality remains decisive; when a predicted action is illegal or a phase is unseen, fall back to the original safety heuristic. On-time arrival and mandatory retreat are forced, not learned decisions. No seed, hidden event, raw run state, or history is a feature of the compact rule policy. The tree fit used only the original training visits; no test-set tuning.

| Evaluation set | History-policy-visited decisions matched (in-support + fallback) | History arrivals / 64 | Rules arrivals / 64 | Safety arrivals / 64 | History / rules mean net | Safety mean net | History / rules mean utility | Safety mean utility |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Training | 173/173 (173 + 0) | — | — | — | — | — | — | — |
| Original test (prior outcomes known) | 371/371 (365 + 6) | 55 | 55 | 37 | -6.53125 | -29.078125 | 79.40625 | 28.734375 |
| Fresh audit | 352/352 (350 + 2) | 59 | 59 | 47 | 2.0625 | -14.234375 | 94.25 | 59.203125 |

All 384 closed-loop evaluations in these two lists settled (no exclusions or dead ends). Exact action paths and terminal outcomes of rules and history policies match on all 128 evaluation seeds; compact rules used zero fallback decisions versus the history policy's six original-test and two fresh-audit fallback decisions. Fresh list: `audit-000..063`. Mean delivered slabs `1.84375` for rules/history versus `1.46875` safety; mean attempts `1.265625` versus `1.0`; mean days `59.671875` versus `58.265625`. These are fixed model seed results, not estimates of student behavior. Matching paths does not prove universal equivalence; training only encountered six phases and narrow state support. No policy optimization against audit outcomes.

## ORTH03 — Conditional resource marginal values

Use perfect-foresight continuation value `V = max continuation U` (`U = net cash + 100 * arrival`, dead end `-200`), same local settlement restriction as [PR #78](README.md). For a paired synthetic resource endowment, `delta U = V(perturbed state) - V(original state)`, holding seed and prior history fixed. Liquidity-adjusted utility delta = `delta U` minus gifted coins (not monetary profit; report actual net cash separately). Existence of an arrival continuation is computed over all branches, distinct from utility-optimal arrival. No hypothetical Malli proceeds, no stored game mutations, and no retroactively rewritten day logs.

Fresh audit lists, all visited nonforced decision states, grouped by policy and phase. These are visit-weighted summaries, not independent draws; returned visits may repeat within one seed. No `Taghaza-short` (water shortage leaving Taghaza) visits occur under these policies because both carry 12 water. Water intervention is restricted to `Taghaza-short` or absent-party `meeting`, with load recomputed and capacity checked. Vigor interventions exceeding 100 are excluded rather than clipped.

### Cash — mean marginal utility (`delta U`) and retry reachability

*Units: synthetic utility `U` (`net cash + 100` per Walata arrival), not trial coins alone; values reflect perfect-foresight upper bounds conditional on visited states, not recommended game-balance changes.*

| Policy | Phase | Visits | +1 mean delta U | +1 arrival reach gained | +5 mean delta U | +5 arrival reach gained |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Safety | Taghaza | 64 | 1 | 0 | 9.21875 | 4 |
| Safety | Initial halt (Tisarahla) | 64 | 1 | 0 | 5 | 0 |
| Safety | Meeting | 64 | 6.625 | 2 | 38.4375 | 12 |
| Safety | Returned halt (Tisarahla) | 17 | 22.17647 | 2 | 130.88235 | 12 |
| History | Taghaza | 64 | 2.890625 | 2 | 9.21875 | 4 |
| History | Initial halt (Tisarahla) | 64 | 1 | 0 | 5 | 0 |
| History | Meeting | 79 | 1 | 0 | 5 | 0 |
| History | Returned halt (Tisarahla) | 22 | 1 | 0 | 5 | 0 |

All cash pairs are eligible; no reachability losses or negative utility changes. Arrival gain refers to any feasible arrival; in this sample optimal-outcome arrival flips equal reachability gains. On safety return states `+1` opens 17 additional legal action instances in aggregate, `+5` opens 68; history `+5` opens 17 but creates no new reachable arrivals. Liquidity-adjusted utility delta (`delta U` minus gifted coins) on safety return states: `+1` = `21.17647`, `+5` = `125.88235`; on history return states both zero. This comparison is conditional on each policy's visited states, not randomized between policies and not a marginal causal effect of choosing a policy.

Example `audit-044`: safety has cash `14`, vigor `84`, two slabs after return (initial expedition funding = `98`, so `net cash = ending cash - 98`). Original optimal continuation closes at halt (`net -84`, `U -84`). With five extra coins (`cash 19`, unchanged funding `98`), the oracle takes an 8-water no-rest departure; the second attempt is on time; sells two slabs (`net +1`, `U 101`). `delta U = 185`, `delta net = 85`, of which `5` is gifted cash; the extra `100` is the arrival bonus. The same increment may be worth exactly its face value elsewhere. At `14` coins no retry is funded; the engine's cheapest legal retry here costs `15`, and 10-water no-rest costs `17`. The oracle chooses with future knowledge, so this witness is not a prescription to take 8 water in uncertainty.

**Oracle-valuation caveats (important when interpreting the Cash table):**
- **Masked `33 → 34` cliff at `Initial halt`:** `Safety` arrives at `Initial halt` with `33` coins, yet shows zero oracle liquidity premium (`+1 mean delta U = 1`). Under perfect foresight, the oracle sees a missed Attempt 1 in advance, packs a throwaway `8`-water Attempt 1 (`15` coins), retreats, and funds a `10`-water Attempt 2 (`17` coins; `15 + 17 = 32 <= 33`). Under nonanticipating play (where Attempt 1 is never `on-time`), `33 → 34` is a sharp 1-coin retry cliff (`17 + 17 = 34` coins for two 10-water attempts).
- **Synthetic `0`-salt arrival-bonus artifact at `Taghaza`:** `History` at `Taghaza` (`cash = 44 → 45`) gains `2` arrivals (`+1 mean delta U = 2.890625`) because the omniscient solver dumps salt to `0` slabs purely for the synthetic `+100` arrival bonus (`0` revenue, negative monetary `delta net`): on `audit-040` (`heat: true`, Attempt 3 `on-time`), `salt:12:0` leaves `45` coins to fund `15 + 15 + 15 = 45` (`net -52 → -98`, `delta net = -46`, `delta U = +54`); on `audit-028` (`heat: false`, Attempt 3 `late`), `salt:10:0` leaves `47` coins to fund `15 + 15 + 17 = 47` (`net -67 → -98`, `delta net = -31`, `delta U = +69`).

### Water, vigor and joint intervention

All eligible vigor `+1/+12` pairs had `delta U = 0` (including `43/64` safety initial-halt `+12` pairs; `0/64` safety Taghaza `+1/+12` and meeting `+12`, and `0/64` history Taghaza `+12`, excluded because vigor was already at or near the `100` cap; all other reported vigor groups eligible). Meeting water `+1/+2` had zero marginal utility on all 64 safety and 79 history visits: baseline `5` nights already permits waiting with `3` reserved for fallback, and `projects/04/campaign.js` overwrites `s.water` on both `depart()` and `arrive()`, making water above `5` at `meeting` structurally inert. No `Taghaza-short` visits occurred. Joint cash `+5` / vigor `+12` interaction was zero on all eligible initial-halt and returned visits (safety `43` and `17`; history `64` and `22`). No negative deltas in these sampled states. This does **not** establish that water or vigor is intrinsically worthless: they bind in other states. Named-seed structural tests (`tests/04/resource-rules.test.mjs`) confirm `water 3 → 5` enables waiting and `vigor 64 → 65` enables no-rest departure. The studied policies avoided these boundaries; conditioning on visited states matters. A next study should sample broader reachable state strata and optimize under partial information rather than simply extrapolate these oracle valuations.

## Reproduce and review

```sh
node tests/floor-guard.mjs --base origin/main
node --test tests/04/page.test.mjs tests/04/engine.test.mjs tests/04/current-atlas.test.mjs tests/04/resource-rules.test.mjs
node research/04/current-atlas/run-resource-rules.cjs > /tmp/week4-resource-rules.json
```

(On Windows PowerShell, redirect to `$env:TEMP\week4-resource-rules.json`.)

The runner generates all exact history entries, tree definitions, training action support, in-support vs. fallback fidelity, complete resource group summaries (eligibility, zero/negative/positive counts, min/max, legal actions, reachability, net/utility/premium, interaction), maximum-delta witnesses, and the source SHA-256 manifest. Retain aggregates here, not large traces.

- Initial execution: committed source fetched via API and run in standalone V8 JavaScript without Node; six test callbacks passed with an assertion shim and a planted stale-load mutation was caught.
- Local Node reproduction (2026-12-06, Node `v24.22.2`): `node tests/floor-guard.mjs --base origin/main` passed (`clean`), all base game and research test suites passed (`tests/04/page.test.mjs`, `engine.test.mjs`, `current-atlas.test.mjs`, `resource-rules.test.mjs`, and `planted-defects.mjs`), and `node research/04/current-atlas/run-resource-rules.cjs` reproduced every aggregate table and witness with full SHA-256 manifest. No playable game, UI, or historical claims changed.
