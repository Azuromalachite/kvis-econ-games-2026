# Resource values and interpretable policy audit — ORTH03 / POL-R01

**Status: exploratory, provenance-incomplete.** [Registered protocol](../pre-registrations/2026-12-06-resource-values-rules.md) committed before execution at 2830ad02a0218bda9f47d6a9257381411f807ff7. Informed follow-up to [PR #78](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/78) at 790a9e3af628ccdada2e523e0d327c515c35332a; that PR remains pending review. Current main c006dbb9c83bc3a048bcc6282f04438ff23d128b (#72 merged) has the same campaign blob a8f4f9a2f25789e59791d9628744274103e3dbae. No playable code, art, or baseline policy files changed.

## POL-R01 — Extract the rules

Fit the existing empirical history optimizer on train-000..031. Its 17 history-action entries reduce to six phase-specific trees (seven leaves, one split). Training decision support, not independent sample size:

| Phase | Extracted action | Training visits |
| --- | --- | ---: |
| Setup | Plain cargo, mandatory reserve, no extra forage | 32 |
| Taghaza | 12 nights of water, two slabs | 32 |
| Initial Tisarahla | Guide + takshif, 10 water, no rest | 32 |
| Night-five absence | Wait | 37 |
| Returned to halt | Retry with guide + takshif, 10 water, no rest if cash >8.5 | 8 |
| Returned to halt | Close if cash <=8.5 | 1 |
| Walata | Sell both slabs locally | 31 |

Returned training cash values were only 0 and 17: 8.5 is a classification midpoint, **not the actual affordability threshold**. Engine legality remains decisive; when a predicted action is illegal or phase unseen, fall back to the original safety heuristic. On-time arrival and mandatory retreat are forced, not learned decisions. No seed, hidden event, raw run or history is a feature of the compact rule policy. The tree fit used only the original training visits; no test-set tuning.

| Evaluation set | Teacher-visited decisions matched | History arrivals / 64 | Rules arrivals / 64 | Safety arrivals / 64 | History / rules mean net | Safety mean net | History / rules mean utility | Safety mean utility |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Training | 173/173 | — | — | — | — | — | — | — |
| Original test (prior outcomes known) | 371/371 | 55 | 55 | 37 | -6.53125 | -29.078125 | 79.40625 | 28.734375 |
| Fresh audit | 352/352 | 59 | 59 | 47 | 2.0625 | -14.234375 | 94.25 | 59.203125 |

All 384 closed-loop evaluations in these two lists settled (no exclusions or dead ends). Exact action paths and terminal outcomes of rules and history policies match on all 128 evaluation seeds; compact rules used zero fallback decisions versus teacher's six original-test and two fresh-audit fallback decisions. Fresh list: audit-000..063. Mean delivered slabs 1.84375 for rules/history versus 1.46875 safety; mean attempts 1.265625 versus 1.0; mean days 59.671875 versus 58.265625. These are fixed model seed results, not estimates of student behavior. Matching paths does not prove universal equivalence; training only encountered six phases and narrow state support. No policy optimization against audit outcomes.

## ORTH03 — Conditional resource marginal values

Use perfect-foresight continuation value V = net cash + 100*arrival (dead end -200), same local settlement restriction as #78. For a paired synthetic resource endowment, delta V = V(perturbed state)-V(original state), holding seed and prior history fixed. Cash premium = delta V minus gifted coins. Report actual net cash separately; utility is not monetary profit. Existence of an arrival continuation is computed over all branches, distinct from utility-optimal arrival. No hypothetical Malli proceeds, no stored game mutations or retroactively rewritten day logs.

Fresh audit lists, all visited nonforced decision states, grouped by policy and phase. These are visit-weighted summaries, not independent draws; returned visits may repeat within one seed. No Taghaza-short visits under these policies because both carry 12 water. Water intervention restricted to shortage or absent-party meeting, with load recomputed and capacity checked. Vigor interventions exceeding 100 excluded rather than clipped.

### Cash — mean marginal utility and retry reachability

| Policy | Phase | Visits | +1 mean delta V | +1 arrival reach gained | +5 mean delta V | +5 arrival reach gained |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Safety | Taghaza | 64 | 1 | 0 | 9.21875 | 4 |
| Safety | Initial halt | 64 | 1 | 0 | 5 | 0 |
| Safety | Meeting | 64 | 6.625 | 2 | 38.4375 | 12 |
| Safety | Returned | 17 | 22.17647 | 2 | 130.88235 | 12 |
| History | Taghaza | 64 | 2.890625 | 2 | 9.21875 | 4 |
| History | Initial halt | 64 | 1 | 0 | 5 | 0 |
| History | Meeting | 79 | 1 | 0 | 5 | 0 |
| History | Returned | 22 | 1 | 0 | 5 | 0 |

All cash pairs eligible; no reachability losses or negative utility changes. Arrival gain refers to any feasible arrival; in this sample optimal-outcome arrival flips equal reachability gains. On safety return states +1 opens 17 additional legal action instances in aggregate, +5 opens 68; history +5 opens 17 but creates no new reachable arrivals. Liquidity-adjusted mean utility on safety return states: +1 = 21.17647, +5 = 125.88235; on history return states both zero. This comparison is conditional on each policy's visited states, not randomized between policies and not a marginal causal effect of choosing a policy.

Example audit-044: safety has cash 14, vigor 84, two slabs after return. Original optimal continuation closes at halt (net -84, U -84). With five extra coins (cash 19, unchanged funding 98), oracle takes an 8-water no-rest departure; the second attempt is on time; sells two slabs (net +1, U 101). Delta U = 185, delta net = 85, of which 5 is gifted cash; extra 100 is the arrival bonus. The same increment may be worth exactly its face value elsewhere. At 14 coins no retry is funded; the engine's cheapest legal retry here costs 15, and 10-water no-rest costs 17. Oracle chooses with future knowledge, so this witness is not a prescription to take 8 water in uncertainty.

### Water, vigor and joint intervention

All eligible vigor +1/+12 pairs had delta U = 0 (including 43/64 safety initial-halt +12 pairs; 0/64 safety Taghaza +1/+12 and meeting +12; 0/64 history Taghaza +12; all other reported vigor groups eligible). Meeting water +1/+2 had zero marginal utility on all 64 safety and 79 history visits; baseline 5 nights already allows waiting with 3 reserved for fallback. No shortage visits. Joint cash +5/vigor +12 interaction was zero on all eligible initial-halt and returned visits (safety 43 and 17; history 64 and 22). No negative deltas in these sampled states. This does **not** establish that water or vigor is intrinsically worthless: they may bind in other states. Named-seed structural tests show water 3→5 enables waiting and vigor 64→65 enables no-rest departure. The studied policies have avoided these boundaries; conditioning on visited states matters. A next study should sample broader reachable state strata and optimize under partial information rather than simply extrapolate these oracle valuations.

## Reproduce and review

```sh
node --test tests/04/current-atlas.test.mjs tests/04/resource-rules.test.mjs
node research/04/current-atlas/run-resource-rules.cjs > /tmp/week4-resource-rules.json
```

Runner generates all exact history entries, tree definitions, training action support, fidelity/fallbacks, complete resource group summaries (eligibility, zero/negative/positive counts, min/max, legal actions, reachability, net/utility/premium, interaction), maximum-delta witnesses, and source SHA-256 manifest. Retain aggregates here, not large traces. Initial execution used connector-fetched committed source in V8; full aggregate/witness output identical on two runs. Six new test callback bodies passed with assertion shim, including an independent uncompressed recursive comparator on three named seeds and exact replay parity; a planted stale-load mutation was caught. Actual Node CLI, floor guard, base game suites, live browser and independent reproduction not run; initial execution lacks full SHA-256 manifest and exact V8 version. No release UI or historical claims. The runner supplies hashes for a subsequent independent rerun; review #78 first and retarget after it merges.
