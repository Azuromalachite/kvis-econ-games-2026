# Arrival constraints and downside-sensitive policies — POL-R03A / RISK-R01–R05

**Status: provenance-incomplete.** [Registered protocol](../pre-registrations/2026-12-06-risk-sensitive.md) at 10e472466e323e4cec74375625f4d1369ce5a18c before the new sweep. Base main 9da907aa7649881d6c4ad18aa7b27e679fb750f6 (reviewed #78/#79); engine blob a8f4f9a2f25789e59791d9628744274103e3dbae. Earlier linear sweep and insurance outcomes known; risk-000..063 is a prior evaluation list, NOT new. Fresh risk2-000..063 held out of all fitting. Source at 778a93f875281534f2530e32487347b72a55af99. No game/scoring, evidence or existing test changes. No dependency on #87/#89 or closed #81.

## Methods

Enumerate common action/observation histories of 32 equally weighted training worlds, separating successor worlds only by adapter observations; 36,426 information-history nodes and 113 distinct reachable terminal cash/proxy values (-98 to +25). Fit 7 linear arrival rewards, 18 hinge loss penalties, 8 static lower-tail CVaR objectives. X is terminal net cash, or -200 for dead end (utility proxy, not coin accounting). Lower-tail CVaR of X is the fractional mean of the worst alpha probability mass, maximized, not the upper tail of profits. For static CVaR optimize at all reachable terminal X thresholds eta using eta - E[(eta-X)+]/alpha, then maximize across eta. This is a root-precommitted objective, not nested conditional CVaR. Same finite sample and deterministic engine-order tie handling; numerical eta tie tolerance 1e-9 in total utility. Pure tail objectives can be insensitive to improvements outside the tail; chosen representatives are not uniqueness claims.

The exact all-settled deterministic training frontier uses convolution across mutually exclusive observation successor groups: for each attainable integer arrival count retain maximal total terminal net cash. This avoids weighted-sum incompleteness for unsupported nondominated points. Reject dead ends in that frontier; all candidates in this evaluation settle. Evaluate a maximum-net policy for each attainable minimum arrival count, deduplicate selected exact counts. No randomized policies, no full cash/arrival/risk frontier, no population optimum.

Same seed groups and keyed event pairing as #78, common action within observed histories, safety fallback on unseen histories, local settlement only. Report terminal cash minus funding, arrival, net conditioned on settlement, risk proxy tail, negative-net count, elapsed days and attempts separately. Runners emit all per-seed terminal outcomes and paths for reproduction outside Git; do not commit traces. 37 candidate IDs (33 scalar objectives, one constraint representative, three heuristics), 224 worlds across four lists per ID, 8,288 completed evaluations, zero dead/excluded, not independent draws. Additive perfect-foresight bounds checked separately by enumerating all local terminal outcomes per seed. CVaR not assigned an additive oracle gap.

## Results

Weight 100 reproduces reviewed #78 paths and held-out aggregates (training U 103.65625; original oracle gap 17.578125). All 7 weights, 18 hinge configurations, 4 mixed mean–CVaR configurations and the constraint representative have the same paired action-path and terminal-outcome signatures on all four lists. Four pure CVaR configurations share one alternative signature. Including three fixed heuristics, five distinct path and five distinct outcome signatures per list; two among fitted candidates. Same initial kit plain, mandatory reserve, no optional forage for both fitted families. Only tested signatures, not equivalence on all possible histories.

| Candidate family | Train arrival /32 | Train net | Original arrival /64 | Original net | Prior risk arrival /64 | Prior risk net | Fresh arrival /64 | Fresh net |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mean / hinge / mixed CVaR / arrival constraint | 31 | 6.78125 | 55 | -6.53125 | 59 | 1 | 57 | -1.96875 |
| Pure CVaR | 31 | 2.75 | 55 | -8.4375 | 53 | -10.9375 | 54 | -8.8125 |
| Safety | 24 | -12.75 | 37 | -29.078125 | 43 | -20.171875 | 43 | -20.171875 |
| Liquidity | 29 | 1.28125 | 47 | -17.875 | 54 | -5.984375 | 51 | -10.609375 |
| Cargo | 26 | -5 | 49 | -12.375 | 58 | 1.78125 | 54 | -4.71875 |

| Family | Train lower 10% | Train lower 25% | Fresh lower 10% | Fresh lower 25% | Fresh worst | Fresh negative net /64 | Fresh attempts /run |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mean | -32.6875 | -14.875 | -98 | -44.5625 | -98 | 21 | 1.328125 |
| Pure CVaR | -32.6875 | -14.125 | -97.875 | -61.875 | -98 | 32 | 1.5 |
| Safety | -84 | -84 | -84 | -84 | -84 | 21 | 1 |
| Liquidity | -91.0625 | -37.25 | -97 | -79.125 | -97 | 21 | 1.328125 |
| Cargo | -91.125 | -67.375 | -95.8125 | -59.25 | -98 | 16 | 1.265625 |

All cash means here are among settled runs; tail includes all X (no dead ends in evaluation). CVaR alpha=0.1 uses fractional 3.2 training or 6.4 held-out observations, not ceil-tail averaging. Pure 10% CVaR ties the mean policy's training tail; pure 25% improves it by 0.75 at cost of 4.03125 mean coins. At fresh evaluation pure CVaR improves worst-10% mean by just 0.125, worsens worst-25% mean by 17.3125, lowers arrival by 3/64 and mean net by 6.84375. These are fixed-sample trade-offs, not confidence intervals. Prior list cargo has higher mean net but one fewer arrival than trained policy, so both are empirically nondominated there. On original/fresh cash-arrival objectives the main fitted signature dominates the other four tested signatures. Safety has better fresh worst cash and worst-10% mean, so cash/arrival dominance is not risk dominance.

The pure-tail policy differs from baseline on 12/32 training, 24/64 original, 22/64 prior and 17/64 fresh paths. Witness risk2-001, -044, -053: same plain kit and 12-water/two-slab Taghaza purchase; mean policy takes 10 water/no rest and waits, reaches Walata (net +14, one attempt); pure-tail takes 8 water/no rest, must retreat, retries with 10 water and fails, closes (net -96, two attempts). Pure-tail incurs one fallback each on these three fresh worlds; total fresh fallback decisions 4 vs baseline 1. Every recorded miss for both policies is the returned phase with singleton menu `close`, so the safety heuristic never chooses among alternatives (`pathsChangedBySafety=0`); the witness path and cash gaps are in-map (8-water vs 10-water) before that forced close. Do not treat the fallback counter as an independent cause of the held-out gap, and do not label pure-tail a uniquely rational risk-averse strategy. Training example train-002: same initial choices and 8-water departure/retreat, successful second attempt, net -1 rather than +14. The pure-tail criterion is not strictly increasing in every favorable outcome.

## Exact arrival frontier

All integer counts 0 through 31 of 32 are attainable; 32 is not attainable by a deterministic all-settled policy on these training worlds. The maximum net sum at 31 arrivals is 217 coins (mean 6.78125), greater than at every other exact count. Selected frontier representative achieves both maximal mean net and maximal training arrival. For any minimum count from 0 through 31 it is optimal (same representative); no solution to minimum 32. The runner reports all exact counts and best totals; selected illustrative points:

| Exact arrivals | Max total net | Mean net |
| ---: | ---: | ---: |
| 0 | -1761 | -55.03125 |
| 8 | -1181 | -36.90625 |
| 16 | -688 | -21.5 |
| 24 | -182 | -5.6875 |
| 28 | 40 | 1.25 |
| 29 | 107 | 3.34375 |
| 30 | 168 | 5.25 |
| 31 | 217 | 6.78125 |

This is a stronger finite-training statement than seven linear weights: no missed unsupported nondominated deterministic cash/arrival point in the all-settled training frontier. It is not a claim of unique policy or global optimality over every future seed. The proxy -200 is not realized debt. Fresh trained oracle gap under arrival reward 100 is 11.171875; information-constrained improvement may still exist. Evidence supports a narrow observed strategic regime, not balancing for its own sake or claims about medieval merchant risk preferences.

## Reproduction

```sh
node --test tests/04/risk-sensitive.test.mjs
node research/04/current-atlas/run-risk-sensitive.cjs > /tmp/week4-risk-sensitive.json
```

The six `node --test` cases cover fractional tail, synthetic frontier/CVaR and named-seed micro-contracts only. Full `R.evaluate()` guards (weight-100 parity, additive oracle bounds, frontier replay, signature groups, aggregate tables) run solely in the reproduction runner above—a green unit-test pass does not substitute for that run. Runner pins normalized Git blobs of model/engine/policies and records raw SHA-256 of 21 local game/assets, protocol, test and analysis files, plus Node/V8/platform/arch; complete per-seed runs, aggregate objectives, thresholds, bounds and signature groups. Initial connector-fetched V8 evaluation twice identical as JSON, all six test callbacks passed using assertion shim. Independent brute synthetic frontier convolution and precommitment CVaR checks, unsupported nondominated point, fractional tail, accounting and named-seed policy parity. Planted removal of fractional tail mass and max-instead-of-sum convolution both caught. Runner parsed. Actual native Node CLI, full source SHA-256, exact V8 version, floor guard and independent reproduction remain outstanding. No browser or release changes. Preserve findings as provenance-incomplete; no status promotion.

Next: lexicographic mean tie-break within optimal tail policies, independent training-ensemble sensitivity with fixed held-out sets, and economically motivated parameter/structural robustness rather than ever more utility weights. Compare #85 regime findings after review. Integrate with shared reproducibility contract only once #89 reviewed.
