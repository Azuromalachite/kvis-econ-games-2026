# Reachable-state and information-constrained resource values — ORTH03-R02/R03

**Status: exploratory, provenance-incomplete.** [Protocol](../pre-registrations/2026-12-06-resource-beliefs.md) registered before execution at 5506f5028cd250c7e49d720296f8a09f2883a28e. Parent [#79](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/79) at 08c7bd29b9d9b075c38bc9379169c459f79c1712 and [#78](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/78) pending review; main c006dbb9c83bc3a048bcc6282f04438ff23d128b. Engine blob a8f4f9a2f25789e59791d9628744274103e3dbae; analysis source at ba79c7db807be61fe41feefb517d8fd894a16c9c. Prior results informed the protocol, but this ensemble was not previously evaluated. No gameplay or art changes.

## R02 — Full reachable-state strata

Traverse all accepted local-only histories on strata-000..031. Deduplicate continuation-state keys within seed, preserving first witness path. Exclude forced decisions, setup, Walata and terminals from valuation, not traversal. 49,155 raw decision visits, 42,828 distinct seed-states, 17 occupied strata, 215,201 eligible oracle intervention pairs. Counts are structural, not probabilities, player visits or independent samples. Earlier #79 conditioned on two particular policies; this broader support includes resource-starved alternatives.

| Phase | Distinct states | +1 cash mean delta U | +5 cash mean delta U | +5 cash new arrival-reachable states |
| --- | ---: | ---: | ---: | ---: |
| Taghaza | 224 | 1.915 | 9.040 | 11 |
| Shortage | 483 | 3.650 | 10.263 | 22 |
| Initial halt | 1344 | 2.641 | 8.938 | 42 |
| Absent-party meeting | 19024 | 2.649 | 13.487 | 1468 |
| Returned | 21753 | 3.494 | 17.353 | 2361 |

All cash pairs eligible. U includes the 100-unit arrival bonus, not coin profit; subtract gift size to obtain liquidity-adjusted utility. For example, after return +5 yields mean net improvement 6.499 trial coins (both-settled pairs), not 17.353 coins. Reachability independently maximized over branches. No negative utility or arrival-reach losses in these reported oracle groups.

### Water threshold

| Meeting stratum | +2 eligible | Positive delta U | New arrival reachability | Mean delta U |
| --- | ---: | ---: | ---: | ---: |
| Water <5, first attempt | 2688 | 1680 | 450 | 34.639 |
| Water <5, retry | 7295 | 4987 | 4854 | 94.375 |
| Water >=5 (both attempt strata) | 9041 | 0 | 0 | 0 |
| All absent-party meetings | 19024 | 6667 | 5304 | 41.084 |

+1 water yields zero delta U in all 19,024 meeting states (reachable starting water is 3 or 5; 3→4 does not satisfy the wait guard). +2 crosses 3→5. Among 9,983 underprovisioned meeting states, 5,304 (53.13%) gain an arrival continuation; 6,667 (66.78%) gain utility. This is a structural fraction, not a historical or population probability. Shortage water +1/+2 is zero in all 483 states because the current UI still requires emergency purchase or return even after free-water intervention; this is a model/menu limitation, not an economic valuation of real desert water. Water gifts recompute load and respect capacity, do not retroactively edit days.

Witness strata-000, path plain/no-forage → 10 water/2 slabs → emergency purchase → 8-water no-rest departure. At absent meeting: cash 18, water 3, vigor 76, 2 slabs. Oracle baseline retreat/close, net -80, U -80; +2 water permits wait and local sale, net +15, U 115. Delta U 195 = 95 coins plus 100 arrival bonus. The future event happens to be late; no player knows this at night five.

### Vigor and complementarity

+1 vigor has zero utility delta in every eligible state in this ensemble (not all hypothetical boundary states). +12 yields positive deltas at Taghaza 2/32, shortage 2/230, initial halt 4/710, meeting 57/12447, returned 100/16819. Returned +12 unlocks arrival in 24 states, meeting +12 in 15. Eligibility excludes vigor >100 after gift.

| Returned-state stratum, vigor 53–64 | +12 eligible | Positive | Arrival reach gained | Mean delta U |
| --- | ---: | ---: | ---: | ---: |
| Cash <15 | 1617 | 0 | 0 | 0 |
| Cash 15–16 | 51 | 12 | 12 | 27.804 |
| Cash 17–18 | 22 | 15 | 10 | 47.636 |
| Cash >=19 | 84 | 69 | 0 | 1.643 |

Cash shortage can mask the value of condition; abundant cash can buy rest, reducing incremental value. Witness strata-006: trade/no-forage, 12 water/2 slabs, 10-water no-rest departure, wait then retreat. Returned cash 15, vigor 63. Baseline close net -83/U -83; +12 vigor enables 8-water no-rest retry, on-time arrival, sell two, net -3/U 97. Delta U 180. Joint cash +5/vigor +12 interaction mean +1.020 at initial halt (710 eligible), +0.283 at return (16819 eligible). These averages do not imply complementarity at every state.

## R03 — Conditional nonanticipating resource valuation

For each common observed action history, optimize one legal action across equally weighted member worlds, then partition successors only by what the adapter exposes. Late and missed rendezvous are indistinguishable until observable outcomes differ. Max expected arrival is calculated by a separate recursion objective. Gift known to player, same worlds and weights before/after; terminal cash and utility distinct. Prior history is retained by traversal; memoization uses full current world support only as an evaluator cache, not as an observation or policy feature.

10,606 observed history groups, 8,178 with at least two worlds; registered first-two-per-stratum rule selects 33 groups across 17 strata (one stratum only one group), sizes 2–32, 159 eligible group-intervention pairs. These are exact values for those finite conditional ensembles, NOT a population-optimal POMDP or independent test of a learned policy. Early DFS sampling favors early action branches; groups are not representative or independent, do not compare these means directly with all-state R02 averages. Future work should increase coverage using a registered stratified sampling design.

| Intervention | Sampled groups eligible | Mean nonanticipating delta U | Mean oracle delta U on same worlds | Mean max-arrival probability change |
| --- | ---: | ---: | ---: | ---: |
| Taghaza +1 cash | 3 | 8.969 | 1.552 | 0 |
| Meeting +5 cash | 8 | 13.473 | 18.127 | +0.1359 |
| Meeting +2 water | 8 | 22.330 | 21.710 | +0.1993 |
| Returned +1 cash | 18 | 9.890 | 9.068 | +0.0647 |
| Returned +5 cash | 18 | 32.421 | 33.598 | +0.2231 |
| Returned +12 vigor | 17 | 9.551 | 9.985 | +0.0809 |
| Returned joint gift | 17 | 34.739 | 35.437 | +0.2362 |

Means equally weight groups, not worlds; max-arrival changes are fractions (e.g. +0.1993 = +19.93 percentage points), not the arrival of the utility-optimal policy. All individual values satisfy oracle >= nonanticipating and oracle reachability >= max nonanticipating arrival. But **marginal** oracle value is not an upper bound: delta V_NA = delta V_oracle + gap_before - gap_after. The gap may shrink or grow when a resource is added.

Example: first sampled underprovisioned meeting group (23 worlds), plain/no-forage, 10 water/0 slabs, emergency, 8-water no-rest departure; cash 28, water 3, vigor 84, night five absent. Before gift: common action retreat, mean U -13.087, max-arrival 17/23, oracle U -8.217. +2 water: common action wait, mean U 9.565, max-arrival 20/23, oracle U 11.957. Delta NA 22.652 > delta oracle 20.174 because information gap shrinks from 4.870 to 2.391. This group carries no salt, so the result is about arrival/continuation, not commercial profitability. No sampled mixed late/missed meeting group had divergent baseline oracle *first* actions; do not claim that pattern was observed. The synthetic two-world threshold test independently verifies that hidden late/missed worlds remain joined until observed waiting outcomes differ.

Returned +12 vigor is positive in 6/17 eligible groups; mean net gain 1.463 conditional on settlement, with remaining utility change arising from arrival. Joint interaction mean -8.846 on sampled return groups, compared with small positive all-state oracle mean on different states. Cannot attribute this contrast solely to information constraints; compare same-world deltas for information effects. Groupwise net delta compares conditional settled-world means, not a paired-world cash effect when settlement membership changes. The runner outputs all group records and witnesses; fields specific to one audit (e.g. oracle gaps for R02, raw reach-gain counts for R03) are unused zero placeholders, not substantive zero estimates.

## Reproduction and checks

```sh
node --test tests/04/current-atlas.test.mjs tests/04/resource-rules.test.mjs tests/04/resource-beliefs.test.mjs
node research/04/current-atlas/run-resource-beliefs.cjs > /tmp/week4-resource-beliefs.json
```

Runner rejects engine drift, records SHA-256 of engine/UI/assets and analysis, outputs coverage, all phase/stratum aggregates (eligibility, signs, min/max, net, utility, reachability, witnesses, new actions, joint interaction), all sampled belief members and action/observation histories. No large traces committed. Initial connector-fetched source executed in V8; two complete analyses compared byte-for-byte as JSON and matched. Six new test callback bodies executed via assertion shim: joint traversal vs independent enumeration, singleton/oracle parity, independent direct observation-partition recurrence, exact two-world water threshold, observation/legality mismatch and hidden late/missed grouping. Planted hidden-event partition defect detected. Actual Node CLI, floor guard, existing game suites, browser and independent reproduction not run. Exact runtime version and full initial SHA-256 manifest absent; runner provides these on subsequent reproduction. Await review of both parents; no merge/release authorization.

Next: stratified coverage of belief states beyond first DFS groups, cash/water/vigor joint frontier under partial information, and resource prices for actual purchasable actions rather than free endowments. Avoid changing engine thresholds from these exploratory findings alone.
