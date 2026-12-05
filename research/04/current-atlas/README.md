# Current Salt Road — decision atlas and information-constrained policies

**Status:** Exploratory; research-only (Node CLI reproduction and browser smoke verified locally on Node v24.22.2; independent review completed prior to merge). See [game design note](../../../projects/04/README.md) and [playable game](../../../projects/04/index.html) for Week 4 rules and glossary (`takshif`, `Taghaza`, `Tisarahla`, `Walata`, `Malli`, `trial coins`). Engine pinned to [8b4fad7](https://github.com/Azuromalachite/kvis-econ-games-2026/commit/8b4fad77d67ec17ff3540ae8dd646c3d7309be3f) (#77), blob `a8f4f9a2f25789e59791d9628744274103e3dbae`. [Protocol](../pre-registrations/2026-12-06-current-policy-atlas.md) committed before execution at `ee001725b31898bb1d870a107ceb9c96e15eb74d` (pre-merge branch commit). Model/policy source for the first execution is at `023780fa3ee3212c89f4aff2dc1a06e6e002cdd6`. [Superseded pre-v3 atlas #73](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/73) remains untouched; its financing comparisons do not describe v3.

**Notation:** `ORTH01` / `ORTH02` are internal Week 4 study IDs (structural decision-atlas enumeration and nonanticipating policy comparison). *Nonanticipating* means a policy only uses observations available up to the decision point, with no peek at future draws. `EVPI` = Expected Value of Perfect Information. All cash figures are in game trial coins.

## Use

Open [index.html](index.html) in a checkout, choose a named or custom seed, inspect the current observation or separately reveal the researcher state, follow legal actions, step back, and inspect blocked proposals. Forced transitions are labelled and selectable for inspection. Onward choices are prospective commitments only. The browser explorer is a path navigator with sibling actions, not the prior expandable whole-tree visualization. The API also enumerates every fixed-seed history via walk(). The fixed-seed oracle and held-out policy table are accessible independently.

From repository root:
```sh
node --test tests/04/current-atlas.test.mjs
node research/04/current-atlas/run.cjs > /tmp/week4-atlas.json
```
The runner rejects engine drift by Git blob SHA and reports SHA-256 for loaded game assets and research modules; output stays outside the repo. No npm. No sessionStorage, student records, or changes to playable files. The browser explorer itself does not enforce the pin; use the registered revision for comparisons.

## ORTH01 — Fixed-seed structural results

| Seed | Accepted nodes including root/terminals | Blocked proposals | Settled terminal paths | Dead-end nodes |
| --- | ---: | ---: | ---: | ---: |
| cedar | 3531 | 19866 | 1583 | 0 |
| flint | 3024 | 6496 | 1482 | 0 |
| copper | 5562 | 30149 | 2351 | 0 |

Counts include all displayed menu proposals; no path weights or independent observations implied. Compared to old atlas, actual v3 packing, guide/takshif, rest, retry and settlement guards replace the old inline adapter and buyer contract. At Walata, local settlement does not depend on the onward route choice, so only one local-sale action is generated per slab count; both funded onward routes are retained. Initial halt has no UI closure; no invented settlement. Prior dialogue, notes, invalid revision loops, direct practice entry and replay excluded. The oracle best local net cash on cedar/flint/copper is 18/16/6 trial coins respectively (with the declared utility); all three oracle paths deliver two slabs (`run.cjs` emits `namedOracles` directly). These are not historical trade estimates.

## ORTH02 — Held-out policy results

Training seeds `train-000..031`, test seeds `test-000..063`, paired by market, heat, and crossing attempt number (FNV-1a + `mulberry32`, so attempt 1 faces the same meeting event regardless of calendar day). Named presets used for structural development only. The learner optimizes over observed history classes in its empirical training worlds, not future seed values; held-out fallback uses the safety heuristic. Utility adds 100 to realized net cash for arrival, with a -200 dead-end penalty; neither is part of game accounting. Walata settlement only, no modeled onward returns.

Fixed baseline heuristics:
- **Safety:** `plain` kit + extra forage, 12 Taghaza water, 10 Tisarahla water + rest when feasible.
- **Liquidity:** `plain` kit without extra forage, 10 Taghaza water, no rest + 10 Tisarahla water when feasible.
- **Cargo:** `heavy` kit without extra forage, 12 Taghaza water, 10 Tisarahla water + rest when feasible.

| Policy | Arrival / 64 | Settled / 64 | Delivered slabs / run | Net cash / settled | Mean utility | Days / run | Attempts / run | Oracle gap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Safety | 37 | 64 | 1.15625 | -29.078125 | 28.734375 | 58.421875 | 1 | 68.25 |
| Liquidity | 47 | 64 | 1.46875 | -17.875 | 55.5625 | 61.046875 | 1.421875 | 41.421875 |
| Cargo | 49 | 64 | 1.53125 | -12.375 | 64.1875 | 61.4375 | 1.296875 | 32.796875 |
| Trained | 55 | 64 | 1.71875 | -6.53125 | 79.40625 | 61.265625 | 1.421875 | 17.578125 |
| Oracle | 60 | 64 | 1.75 | 3.234375 | 96.984375 | 59.8125 | 1.390625 | 0 |

*Note:* **Settled** counts all completed runs, including early closures at cache/halt as well as Walata arrivals. **Net cash / settled** is ending cash minus initial funding (local Walata sales only, excluding unmodeled onward Malli trade); negative averages reflect unrecovered funding on failed crossings, not unprofitable Walata arrivals.

No dead ends or excluded runs among these 320 policy evaluations. Trained policy: training utility 103.65625, 17 selected history-action entries, six fallback decisions over held-out runs (not necessarily six distinct runs). All evaluated policies bounded per seed by the oracle; two reruns gave identical aggregate JSON. These are planner results, not student behavior. The oracle optimizes the specified utility, not arrival alone; 60 arrivals is not a proof that the other four seeds cannot reach Walata. The gap is a sample oracle gap, not exact Expected Value of Perfect Information (EVPI).

Interpretation: the particular safety heuristic has lower arrival and net cash than the other heuristics, despite provisioning and resting. It attempts exactly once per seed, consistent with liquidity/condition limiting retry options; a causal resource decomposition needs matched-state analysis. The trained policy improves over all three fixed heuristics on this held-out list, but is not a generally optimal policy. Results depend on chosen arrival bonus, seed population and finite training sample; do not tune the game from this sweep alone.

Implementation clarifications to protocol: safety and cargo prioritize 10 water then rest if feasible at departure, liquidity prioritizes no rest then 10 water; all prioritize maximum feasible salt before the preferred Taghaza water amount. These deterministic choices instantiate the named heuristics, not normative optimal decisions. Observable state uses actual sale for chosen kit, recorded elapsed days, known resource values and past crossing heat (`heatSeen`, which on 12-water crossings is inferred from the displayed Taghaza→Tisarahla vigor drop rather than a live day log); no hidden market label, seed, future event or raw run state. The player can see the seed string in the real game; this study deliberately excludes seed decoding/replay and is a restricted first-play model. The browser researcher view is explicitly omniscient.

## Verification and provenance

- Initial execution: committed source fetched via API and run in standalone V8 JavaScript without Node; six test callbacks passed with an assertion shim and an intentionally planted night-five leak failed.
- Local Node & browser reproduction (2026-12-06, Node `v24.22.2`): `node tests/floor-guard.mjs --base origin/main` passed (`clean`), `node --test tests/04/page.test.mjs tests/04/engine.test.mjs tests/04/current-atlas.test.mjs` passed, `node tests/04/planted-defects.mjs` caught all 14 planted defects, `node research/04/current-atlas/run.cjs` reproduced exact structural counts, named-seed oracles (`18/16/6`, 2 slabs), and held-out policy tables with full SHA-256 manifest, and `research/04/current-atlas/index.html` was smoke-tested in a browser at desktop (`1440×900`) and phone (`375×812`) widths. No game files changed.
- No large trace archive is committed; aggregate results and code are retained, and fixed seed lists regenerate runs deterministically (on Windows PowerShell, redirect `run.cjs` to `$env:TEMP\week4-atlas.json` instead of `/tmp/`).
- Previous snapshot results were already known before protocol registration; current held-out results were not run before protocol commit. This is exploratory evidence, not a confirmatory historical or pedagogical claim.

Future work: independent rerun, browser review, observation-history policy robustness to alternate utility/seed lists, state equivalence compression and matched-resource decomposition. Do not merge the old financing atlas as though current. Do not change game rules in this research PR.
