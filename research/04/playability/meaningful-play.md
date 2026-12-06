# Meaningful economic play — PLAY-R13/R14/R19

**Status:** exploratory source walkthrough and computational matched-choice audit; provenance incomplete until native reproduction and independent review. No human observations or learning-effect claim. [Registered protocol](../pre-registrations/2026-12-06-meaningful-economic-play.md) committed at `e7a2876b510bd57a0cff4931e97baa0565645ee7` before this sweep. Base main `c8c62d5769f2ead4eb2a601de7a8ba0f6e723735`; engine blob `a8f4f9a2f25789e59791d9628744274103e3dbae`, existing current-atlas adapter blob `091457ea95c0688b8a9353c6f438f5f2c759519c`. Complements [PLAY-R01/R02](foundations.md), [PLAY-R10–12](protocol.md), the [policy atlas](../current-atlas/README.md), and [overworld concept](../art-direction/caravan-overworld.md). No game changes.

## R13 — Meaningful agency and discernibility

Cardona-Rivera et al. (2014), [Foreseeing Meaningful Choices](https://scholars.uky.edu/en/publications/foreseeing-meaningful-choices/), distinguish consequences a player can anticipate from merely proliferating options. Clark et al. (2023), [Academically Meaningful Play](https://doi.org/10.1016/j.compedu.2022.104704), connect discernibility and integration of choice outcomes with academically grounded decisions and access. Habgood & Ainsworth (2011), [Intrinsic Integration](https://doi.org/10.1080/10508406.2010.508029), and Cutting & Iacovides (2022), [Learning by Doing](https://doi.org/10.1145/3549503), motivate grounding learning in the information necessary to play rather than only accompanying text. Reading scope here: accessible abstracts/repository records and framework descriptions, not systematic review or full validated instrument. These sources motivate the following **project-specific operationalization**, not validated psychometric scales:

1. Mechanical consequence: a legal intervention changes an economic outcome given a specified continuation and world.
2. Discernibility: the interface provides understandable evidence about an immediate trade-off before commitment; seeing a numerical difference is only a proxy.
3. Intrinsic learning: acting on the disciplinary principle is useful to accomplishing the task; a right answer alone does not prove understanding.
4. Experienced agency/access: a player understands what their action means and can act; needs separate observation, including expressive and embodied participation.

A constrained or forced action may teach a meaningful consequence of an earlier decision. Do not manufacture extra economic alternatives or treat a forced safe retreat as defective gameplay. Narrative replies, reflection, dialogue skip/replay and the proposed camel traversal can have expressive/experiential value without changing the economic state.

## R13/R14 — Decision–consequence–learning matrix

Inspected the merged `projects/04/act-1.js`, `chapter.js`, `playability.js`, `campaign.js` and design note at the pinned base. Preview fields describe what is shown, not what any learner understood. These are proposed learning objectives and transfer prompts, not participant results.

| Decision family | Observable affordance before commitment | Model consequence or constraint | Intended intrinsic economic idea | Gap / proposed transfer prompt |
| --- | --- | --- | --- | --- |
| Packing: kit and forage | Mass, funds, projected vigor; mandatory reserve water and guard reasons | Cargo competes with provisions, purse and condition; later demand changes sale proceeds | Scarcity, opportunity cost, liquidity vs expected return | A new trader has less capacity but a larger purse: what changes and why? Avoid making projected vigor a promised market outcome. |
| Taghaza load: 10/12 water, 0–2 slabs | Mass and cash after purchase; selected water and cargo | Capacity and contingency jointly limit load; extra water hedges heat, heavier salt strains camel | Feasible set, inventory, precautionary reserves | Explain why two plans with equal cash can differ in vulnerability; do not reveal heat before choice. |
| Camp-six emergency or cache return | Existing water purchase/return choice, visible current ledger; action descriptions | Purchase spends coins and continues; return spends water and closes | Contingency liquidity, insurance-like reserve, stopping | Compare retaining cash before departure to purchasing emergency water; no claim calibrated historical insurance. |
| Tisarahla agreement: water and rest | Mass, retained cash, condition after optional rest, both required contracts; guard reasons | Guide/takshif mandatory, paid distinct services; rest trades time/coins for condition; water determines safe option set later | Complements, transaction costs, working capital, option value | Why does spending on a messenger not replace the guide? Why might 10 water make a future choice feasible? |
| Absent water party: wait or retreat | Remaining water after each action; five-night checkpoint; fallback requirement | Wait may reach Walata or miss; return protects safety but consumes time/resources | Decision under partial information, downside constraint, opportunity cost | At the same known water level, explain both options without knowing party outcome; do not judge risk choice solely by realized result. |
| Returned halt: close or redepart | Existing current ledger and new departure plan | Previous costs sunk; current condition/cash may bar retry; new attempt has a different uncertain outcome | Sunk costs vs remaining resources, abandonment option | If prior expenditure is unrecoverable, which current resource should determine whether a new attempt is feasible? |
| Walata: local sale quantity | Revenue, cash, held salt; second slab discounted | Net cash subtracts funding; unsold salt does not count as cash | Marginal revenue, inventory vs realized profit | Explain why gross proceeds and cash return differ. Selling nothing need not be a rational local-cash strategy, but it remains a legal settlement. |
| Walata: funded onward commitment | Route reserve/available cash, break-even and modeled low/high comparison | Commitment and cash reservation only; no onward sale simulated | Liquidity lock-up, break-even, uncertainty | Compare two route fees and commissions without presenting unearned future sale as profit. |
| Mandatory checks and forced transitions | Required reserve, contracts, on-time arrival, missed-only return | Not independent strategic actions | Boundary conditions / consequences of previous choices | Ask which earlier commitment removed or created an option; avoid counting acknowledgement clicks as agency. |
| Narrative, artwork, map and classroom reflection | Context, speaker, optional replay, planned route interaction | No extra economic transition for display-only controls | Place, historical context, reflective explanation | Measure route understanding or explanation separately. Never grade mouse dexterity or infer historical knowledge from game score. |

The ledger is most useful if the player can connect **before-action resource cost → feasible subsequent actions → realized outcome**. The EDU replay/workbench already offers a suitable comparison mechanism; the next improvement should be a small neutral explanatory task, not another screen of optimal answers. Do not show hidden future draws, recommend a single "correct" strategy for every preference, or equate model safety with commercial success.

## R19 — Matched decision audit

The existing atlas enumerates every accepted local-settlement **history** (not the R12 deduplicated state space). For each nonterminal history, take all legal local alternatives, excluding automatic/mandatory transitions. Apply each alternative to a clone of the exact parent with the same seed, then use the same existing observable continuation rule (safety, liquidity, cargo separately), with no onward simulation. Compare every unordered pair once per parent. Local settlement includes legal early closures and all legal local sale quantities. At Walata, compare pairs involving funded onward commitments separately using current cash, reserve, available cash, cargo and commitment kind/route; no modeled Malli receipt. No player-visitation probabilities, weighting by frequency, causal learning effect, normative utility or oracle.

Economic core = (arrival, net cash, delivered slabs). Full = core plus days and attempts. Preview proxy = selected numeric input/preview differences documented in the protocol; close-vs-depart and camp-six contrasts have no common numeric projection and are unclassified. This does not use hidden heat or rendezvous outcomes to label visibility. No comparison of subjective salience, comprehension or complete observation histories. Every comparison shares its parent and world; continuation actions may change as resources/observations change. A realized difference can be unforeseeable at decision time, and a convergence under all three rules does not establish equivalence under every policy.

### Results (named preset enumeration)

| Parent phase | History nodes | Multi-option nodes | Unordered local pairs | Economic-core difference under ≥1 continuation | Safety continuation core differences | Liquidity continuation core differences |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Setup | 3 | 3 | 63 | 59 | 57 | 59 |
| Taghaza | 21 | 21 | 315 | 315 | 315 | 315 |
| Camp six | 42 | 42 | 42 | 42 | 42 | 42 |
| Initial halt | 126 | 126 | 756 | 712 | 682 | 705 |
| Meeting | 2730 | 965 | 965 | 882 | 881 | 882 |
| Returned | 2082 | 667 | 5238 | 5053 | 5049 | 5049 |
| Walata | 1613 | 863 | 1481 | 1481 | 1481 | 1481 |
| Missed | 84 | 0 | 0 | 0 | 0 | 0 |
| Total | 6701 | 2687 | 8860 | 8544 | 8507 | 8533 |

Cedar 1948 histories / 2532 pairs; flint 1542 / 2360; copper 3211 / 3968. 3198 singleton histories and 816 forced automatic/mandatory histories are excluded from pair denominators. At absent meetings, 1033 of 1998 histories allow only return; 732 on-time histories are automatic. This is history-weighted structural enumeration, not a student exposure rate. The returned phase contributes 5238/8860 pairs; do not generalize the pooled fraction to equally weighted decisions, unique states or first-time play.

| Continuation | Core difference | Full difference | Arrival difference | Mean absolute net gap (trial coins) | Largest absolute net gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| Safety | 8507 | 8826 | 3627 | 30.734 | 110 |
| Liquidity | 8533 | 8839 | 3620 | 30.698 | 110 |
| Cargo | 8507 | 8826 | 3627 | 30.734 | 110 |

Safety and cargo have the same aggregate contrasts here; they share later-stage decision rules after the matched initial action. They are not independent replications or evidence of player preferences. 8544/8860 (96.43%) core-different under at least one tested continuation; 316 pairs converge on the core under all three. At the absent-party decision, 882/965 (91.40%) core-different under ≥1 continuation, and 708/965 change arrival under each tested rule. The local Walata result measures current settlement cash, not future profitability or a trade-off between two equally desirable outcomes. Comparing pairs involving onward commitments separately: 1626 distinct current commitment/route contrasts; no onward travel/sale generated.

### Preview vs realized economic contrast

| Preview category | Pairs | Safety: core different / same | Liquidity: core different / same | Cargo: core different / same |
| --- | ---: | ---: | ---: | ---: |
| Different numeric preview | 6592 | 6239 / 353 | 6265 / 327 | 6239 / 353 |
| Equal numeric preview | 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Unclassified | 2268 | 2268 / 0 | 2268 / 0 | 2268 / 0 |

No equal-preview witness found under the defined numeric proxy; this cannot establish all choices are discernible or every relevant consequence visible. All unclassified contrasts are not evidence of invisibility; the existing text describes them, but no single common numerical preview was defined. The first deterministic convergence witness (cedar, initial packing, safety continuation) is plain/no forage vs dates/extra forage: mass/funds/projected vigor (108,20,97) vs (144,13,100). Both reach Walata with two slabs, 110 cash, +12 net, 58 days and one attempt. An intermediate trade-off can matter without a final core difference in this particular world. Preserve that nuance in UI/debrief.

## Implications and next validation

- Prioritize explaining the **option value of water and retreat** at Tisarahla: earlier water purchases create or remove the wait option, and the later decision can substantially affect arrival and settlement. This is not a request to tune the engine or force a prescribed answer.
- Treat mandatory requirements, safe closures and embodied travel separately from consequential economic alternatives. The observed pair differences do not justify adding more controls.
- Add a formative comparison only after approval under the existing observer protocol: hold seed/engine constant; ask learners to predict the immediate resource change and explain whether it changes a later feasible action, then compare two actual replayed strategies. A novel analogous problem tests transfer better than reproducing the best seed-specific route. Avoid leading hints or use of real student records without approvals. No new participant data in this PR.

## Reproduction and limitations

From repository root:

```sh
node --test tests/04/meaningful-play.test.mjs
node research/04/playability/run-meaningful-play.mjs > /tmp/week4-meaningful-play.json
```

Runner pins engine and adapter blobs, emits runtime and file hashes with complete phase/seed contrasts and deterministic first witnesses. The initial audit ran from exact connector-fetched sources in V8, two complete results identical. All three exact new test callbacks passed with assertion shim (including count reconciliation, no parent mutation, no onward simulation and preview boundary). Initial regression expectation had a transcription error (8584 vs actual 8544) and incorrectly assumed every seed reaches the missed phase; corrected assertions, reran, all passed. Native Node runner, floor guard, native test suites and independent review not executed in this environment. Existing tests unchanged. Browser/participant work not part of this research-only audit. No evidence-status promotion, new dependencies, game files or assets.
