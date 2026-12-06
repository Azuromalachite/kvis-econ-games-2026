# PLAY-R12B — Action-conditioned downstream opportunity

Registered before executing this follow-up. Exploratory, informed by the already-seen R12 results and ORTH03/resource-beliefs/risk-policy studies. Main snapshot c8c62d5769f2ead4eb2a601de7a8ba0f6e723735; engine Git blob a8f4f9a2f25789e59791d9628744274103e3dbae; existing atlas adapter blob 091457ea95c0688b8a9353c6f438f5f2c759519c. No gameplay changes.

## Questions and analysis

R12B-01: For every accepted action in the existing atlas tree, compute its downstream terminal opportunity set, with no scalar reward or selected policy. Include local settlement, cache/halt closure and funded onward commitment (no future Malli returns). Distinct signature: ending kind, arrival, delivered/sold/unsold, net cash, reserve, days, attempts. Deduplicate identical signatures, not paths. Record existential arrival and closure reachability, maximum realized net cash conditional on arrival, earliest arrival days, next branching decision (skip single-action continuations, including automatic/mandatory transitions) and whether a retry is reachable. A branch with only one action before a later choice is not equivalent to a dead end. Retain no probability estimate over paths.

R12B-02: Match actions at the exact same parent, holding seed and prior decisions fixed: extra forage off/on within kit; Taghaza 10/12 water at same salt count; Taghaza adjacent salt counts at fixed water; emergency purchase/cache return; Tisarahla 8/10 water at fixed rest, no-rest/rest at fixed water; wait/retreat. Pair only if both legal. Compare signed changes to immediate successor branching (after forced transitions), reachable retry, arrival, conditional net cash and distinct terminal signature set size. Report gains/losses/ties separately; conditional cash only when both reach arrival. Report strict set inclusion/equality/overlap (different costs or days may make signatures disjoint despite similar strategic consequences). All metrics separate; no composite agency score.

R12B-03: Summarize by phase and pair type for the named presets and separately 16 deterministic custom seeds play-opportunity-000..015 (new fixed sensitivity list, not a random historical sample). Count full accepted histories and distinct parent states separately. Primary pair denominator: deduplicated continuation-relevant parent per seed, including phase, kit, forage, cash, funding, salt, water, vigor, attempts, event, load, day count; if a repeated key yields a different paired opportunity profile, fail. For path-weighted sensitivity count all matched visits. No weighting by player behavior; hidden state/event used for researcher-side retrospective reachability only, not player advice. No inference that a player can foresee which branch will succeed.

R12B-04: Preserve deterministic first witness per contrast for arrival gain/loss, branching gain/loss, and report reproducible receipts. Check adapter engine pin, full named tree counts against registered atlas (3531/3024/5562 nodes; 1583/1482/2351 terminal paths), nonempty terminal supports, parent immutability, forced-chain handling, paired legality, dedup consistency. Compare synthetic small trees to independently obvious sets and intentionally break a metric. Report unexecuted checks. No participant evidence or release change.

Previous R12 counted 4,760 deduplicated post-load states (different key and terminal boundary); do not force parity with that denominator. This follow-up extends action effects, not resource gifts, policy optimization, or the existing information-constrained solvers. All output aggregate plus small witnesses; large transient paths stay out of Git.


## Results — executed after registration

Exploratory; not an independent replication. Protocol registration commit `0369dc3ed3394b452c9ef30eb4e25cfe006e1525`. [Runner](opportunity-audit.cjs) and [full aggregate receipt with deterministic witnesses](opportunity-results.json). Run from root:

    node research/04/playability/opportunity-audit.cjs
    node --test tests/04/current-atlas.test.mjs

The runner rejects model/adapter blob drift, emits SHA-256 of both inputs and itself, Node version, aggregate results and compact witnesses. First execution used the exact fetched engine/adapter and runner core in connector V8 (runtime version unavailable). Native Node CLI (`v22.23.5`) later reproduced named and custom aggregates byte-for-byte and recorded the SHA-256 manifest in the retained receipt; still exploratory, not an independent human replication. Both new test callbacks passed with assertion adapters; synthetic mutation replacing delayed branching depth by zero failed. Named tree parity and parent immutability passed; duplicate compressed parent fingerprints matched exactly (child IDs and full sorted terminal sets, including summary metrics). All denominator checks passed, no dead ends. All 19 seeds completed. No gameplay files changed. No human outcomes, historical calibration, or policy advice.

| Cohort | Nodes (incl. terminals) | Unique nonterminal parent keys |
|---|---:|---:|
| Named | 12,117 | 5,530 |
| Custom | 64,567 | 31,283 |
| Total | 76,684 | 36,813 |

Key retains kit and forage, day count and load as well as resources/events; counts therefore differ from R12's coarser post-load compression. Some custom seeds reproduce identical scenario trees: this is a sensitivity list, not 19 independent observations. The paired counts may exceed parent counts because multiple actions are matched at one parent. Full histories and deduplicated pairs are separate. Onward signatures preserve reserve/held salt without projecting future Malli revenue. Cash extrema and earliest arrival can arise from different continuations; no joint optimum implied.

### Arrival opportunity and economic trade-offs

Direction is A → B as named. Gains/losses mean change of existential arrival feasibility, not actual arrival probability. Ties include both unreachable and both reachable. Conditional max arrival net only compares pairs where both admit an arrival. Values are counts, not effect sizes in coins.

| Contrast | Named pairs | Named arrival + / − | Custom pairs | Custom arrival + / − | Custom conditional max arrival net + / − / tie |
|---|---:|---:|---:|---:|---:|
| Extra forage | 9 | 0 / 0 | 48 | 0 / 0 | 0 / 48 / 0 |
| Taghaza water 10 → 12 | 63 | 0 / 0 | 336 | 0 / 4 | 230 / 88 / 0 |
| Taghaza add slab | 84 | 0 / 0 | 448 | 0 / 13 | 419 / 0 / 0 |
| Cache return → emergency purchase | 42 | 42 / 0 | 231 | 230 / 0 | 0 / 0 / 0 (no jointly reachable pairs) |
| Initial halt water 8 → 10 | 252 | 8 / 5 | 1,344 | 310 / 42 | 614 / 295 / 0 |
| Initial halt add rest | 252 | 0 / 11 | 1,344 | 0 / 82 | 0 / 1,028 / 16 |
| Returned halt water 8 → 10 | 1,002 | 640 / 0 | 5,213 | 3,221 / 40 | 135 / 586 / 0 |
| Returned halt add rest | 981 | 0 / 25 | 5,153 | 0 / 81 | 0 / 2,133 / 13 |
| Retreat → wait | 859 | 609 / 0 | 5,176 | 3,092 / 2 | 577 / 3 / 305 |

Rest comparison is explicitly conditional on both no-rest and rest being legal: it excludes the states where rest is necessary for departure. Extra forage comparisons likewise exclude illegal heavy+forage configurations. These results cannot establish that rest or forage is globally useless, nor do they estimate what a first-time player should choose. The paired loss under rest is consistent with cash opportunity cost but causal decomposition of liquidity versus condition is a different experiment; ORTH03 already handles resource perturbations.

### Downstream agency is not a branch count

At the initial halt, increasing water to 10 raises arrival reachability in 310 custom pairs and removes it in 42. Yet the first future branching decision has fewer legal options in 1,229 of 1,344 pairs (32 gains, 83 ties). A plan with 8 water may lead to a forced retreat, then a branching retry menu, whereas 10 water allows a two-choice wait/retreat encounter immediately. More choices after a setback are not necessarily a better experience. At a returned halt, increasing water raises future branching cardinality in 4,263/5,213 pairs (183 losses, 767 ties). The metric counts alternatives at the next branching decision after skipping all singleton continuations; it does not equate that branch with the same stage or the same value across actions. The `steps` field records the number of singleton transitions, or null if no later branch. Closure-only endings can still be legitimate. Terminal support size mixes economic differences and duration differences, not independent narrative experiences. Exact support overlap is strict and often disjoint because costs/days differ. Neither support cardinality nor Jaccard-style overlap is a playability score.

### Concrete witnesses (full paths in receipt)

- `play-opportunity-001`, returned after `plain/no-forage → 10 water/0 salt → 8-water no-rest departure → retreat`: cash 31, condition 85. Retry with 8 water and no rest preserves an arrival continuation (earliest day 71, max arrival net −97); 10 water and no rest removes it. Same parent, adding rest to 8 water also removes it. Additional resource expenditure can exhaust a later retry opportunity.
- `play-opportunity-001`, night-five absence after heavy/no-forage, 10-water/0-salt load, first 10-water departure, wait, retreat, then second 10-water departure: cash 16, condition 68, water 5. Immediate retreat retains an arrival continuation (earliest day 73, max arrival net −97); waiting removes it. This is a fixed-world retrospective witness, not a player-visible forecast. It demonstrates why waiting is not a universally dominant action in the model.
- `play-opportunity-000`, returned with 28 cash, condition 81, zero salt after the specified first retreat: 8-water no-rest retry has no arrival path; 10-water no-rest retry allows one. Arrival itself and economic return remain distinct (net −87 on best reachable arrival).

## Implications for playability

1. Preserve the 8/10-water distinction, especially on retry; it is a consequential commitment under uncertainty, not merely a guard. Preview water after waiting/retreat and cash spent, never show the research oracle or hidden future draws.
2. Separate optional rest from mandatory rest. When both legal, communicate the +condition and cash/day costs; do not auto-recommend rest solely because it is safer in one dimension. A later uncertainty-constrained study can ask whether these costs are understandable in a blinded task.
3. Taghaza water and cargo decisions can change arrival reach and attainable net in opposite directions. The custom list exposes losses absent from named seeds. Keep success, cash and delivered cargo separate in audits.
4. Avoid optimizing branch counts or adding mandatory choices to inflate agency. Next follow-up R12C should align comparable decision stages, distinguish forced recovery from productive alternatives, and test outcome-relevant choices against observable information sets. R10/R11 are still required to assess perceived agency, enjoyment and comprehension.

No release recommendation or mechanic change from these exploratory counts.
