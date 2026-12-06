# Exact nominal stochastic analysis — STOCH-R01–R06

Status: provenance-incomplete, research only. Protocol [registered](../pre-registrations/2026-12-06-exact-stochastic.md) at 74f46bbe90b8a2b428e644b28f8ed9bba40bedab before evaluation. Engine blob a8f4f9a2f25789e59791d9628744274103e3dbae, model blob 091457ea95c0688b8a9353c6f438f5f2c759519c; base dff5ce4 (merged #84). Earlier #78/#79/#88/#82 and pending #90 results known. No game edits. Restricted first-play observations, local settlement, utility U=net+100*arrival; dead-end utility -200 is not cash. Nominal independent categorical model, NOT exact distribution of native hashed seed strings or historical outcomes.

## Exact chance model and bounds

Use the same engine source, replacing only the pinned unitDraw return in an in-memory research copy. For native seeds use the original expression, for synthetic ideal-world IDs use an interior representative of the category. All physical transitions and guards remain in the original engine. Setup demand masses 3/4/3 out of 10, heat 13/7 out of 20, first late/missed 13/7 out of 20; later on-time/late/missed 1/2/1 out of 4 for each of attempts 2 and 3. The product consists of 108 worlds and integer weights summing to 64000. Unused draws are marginalized automatically. No truncation of probability mass. Enumerating all legal setup and salt choices across six market/heat cases yields 252 feasible initial halt histories (including emergency rescue where required), maximum halt purse 55. Every legal departure costs at least 15, and neither wait nor retreat increases the purse; hence at most floor(55/15)=3 attempts. The adapter fails if a fourth ideal draw is requested.

At each common observation history enumerate a common legal action, split successors by exposed observation only, and sum integer-weighted optimal continuations. A forced action is not stored as a policy decision. Use first engine order on ties; optimize U, not independent arrival/net or Pareto coverage. No empirical training or fallback for the exact policy within this support. 51,811 observation-history nodes examined, 18 policy map entries (not necessarily independent choices). Perfect-foresight value computed separately per complete product world. This is exact for the nominal product distribution and given restricted adapter/policy class; first-play seed exclusion and observations are inherited assumptions. Actual keyed PRNG may have correlations; no uniform distribution over arbitrary strings has been established.

## Outcomes

| Policy | Ideal arrival | Ideal mean net | Ideal U | Ideal regret | Actual held-out arrival /128 | Actual held-out net | Actual held-out U |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Exact | .9125 | -.2625 | 90.9875 | 0 | 114 | -3.4296875 | 85.6328125 |
| Original 32 empirical | .9125 | -.2625 | 90.9875 | 0 | 114 | -3.4296875 | 85.6328125 |
| New 64a empirical | .9125 | -.2625 | 90.9875 | 0 | 114 | -3.4296875 | 85.6328125 |
| New 64b empirical | .9125 | -.2625 | 90.9875 | 0 | 114 | -3.4296875 | 85.6328125 |
| Safety | .65 | -22.25 | 42.75 | 48.2375 | 75 | -28.3359375 | 30.2578125 |
| Liquidity | .79875 | -10.56375 | 69.31125 | 21.67625 | 99 | -14 | 63.34375 |
| Cargo | .83375 | -5.64875 | 77.72625 | 13.26125 | 105 | -7.6875 | 74.34375 |

Every evaluated world settles; no exclusion or dead end. 756 weighted-world evaluations (7 x108), 896 actual-seed evaluations (7 x128); not independent samples. Actual transfer uses stoch-test-000..127; original and new training banks explicitly in protocol/code. All three fitted policies have identical full paths to the exact policy on both lists. Mean fallback decisions per run: ideal exact 0, empirical32 .030625, 64a 0, 64b .056875; native exact 0, empirical32 .03125, 64a 0, 64b .078125. Fallbacks in these cases recover the same action, not evidence that all empirical policies generalize. Exact ideal mean days 60.4125, attempts 1.35; native 61.015625 and 1.4140625. Nominal perfect-foresight U 102.811734375, gap 11.824234375, not a historical value of information. All ideal policy values bounded by oracle and exact feasible optimum.

Chosen policy: plain/no forage, 12 Taghaza water/2 slabs, 10 water/no rest at first halt, wait. If missed, retreat and repeat 10-water/no-rest; on-time arrive or late wait and sell both slabs; second missed retreat and close. Four exact path classes: first success .65, retry on-time .0875, retry late .175, retry failure .0875. Thus .9125 arrival; no third attempt selected although a third is possible on other histories. The zero-regret result extends earlier finite-seed dominance findings to this probability model. It does NOT prove a unique optimal policy, maximal arrival independently of U, or dominance under risk/alternative economic models.

## Conditional matched-resource probes

All are the registered plain/no-forage, 12-water/2-slab history. Separate hot and cool observed groups (masses 41600 and 22400); both have the same results below. At first absent meeting, late and missed have identical observation; retreat before the event resolves does not reveal the next independent draw. No finite-sample depletion. Gift effects are diagnostic and do not alter funding. No intervention in playable rules.

| Group / gift | Baseline NA U | Gift NA U | Delta | Oracle before / after | Gap reduction |
| --- | ---: | ---: | ---: | --- | ---: |
| Initial halt cash34 +5 cash | 90.9875 | 95.9875 | 5 | 93.35 / 98.35 | 0 |
| Returned cash19 after 8-water retreat +5 cash | 50.25 | 55.25 | 5 | 55 / 60 | 0 |
| Same return +12 vigor | 50.25 | 50.25 | 0 | 55 / 55 | 0 |
| First absent 10-water departure (5 left) +2 water | 90.9875 | 90.9875 | 0 | 92.65 / 92.65 | 0 |
| First absent 8-water departure (3 left) +2 water | 50.25 | 92.9875 | 42.7375 | 55 / 94.65 | 3.0875 |

The last gift crosses the actual waiting guard: gross U rises 42.7375, not 42.7375 coins. A gift above that guard has zero value at the registered witness. This reproduces the qualitative water threshold without finite-ensemble belief collapse. Cash/vigor results here are specific to a comparatively well-funded history; not a replacement for #88/#82's broader state strata. Need exact nominal audits of liquidity-constrained histories and implementable information structures next; the oracle gap is not a priced signal.

## Reproduce

    node --test tests/04/exact-stochastic.test.mjs
    node research/04/current-atlas/run-exact-stochastic.cjs > /tmp/week4-exact-stochastic.json

Runner checks engine/model Git blob pins (normalized source for line endings), emits raw SHA-256 for six inputs incl protocol/test/runner, Node/V8/platform/arch, all worlds, weighted and actual seed-level outcomes and paths, conditional probes. Initial connector-fetched V8 execution: five test callbacks passed with assertion shim, including full native seed path/observation/legality parity on three named and two custom seeds, nominal marginals and joint mass, hidden draw test, attempt bound, optimal replay and water witness. Two complete outputs identical. Initial exact V8 version and raw SHA-256 unavailable; actual native Node CLI, floor guard and independent reproduction not run in this session. Review before merge, no status promotion. No dependency on #87/#89/#90/#91/#92.
