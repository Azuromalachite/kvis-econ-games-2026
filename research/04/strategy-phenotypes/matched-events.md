# XFER-R06F/R06G/R09B — Matched realized events and protected scenario panel

Exploratory. Base main cf247ee507c49310fb2c0f9a35d9b34c7444cfd2 (merged #117); #118 closed unmerged, results already seen, not a dependency. Prior XFER and atlas results seen. This protocol is registered before inspecting new seeds. No game changes, participant data, or causal claim about post-treatment matches. Finite fixed sweep, no optimization: 64 candidates xfer-fresh-000..063, fixed 163 reference seeds (cedar/flint/copper, xfer-world-000..047, play-opportunity-000..015, train-000..031, test-000..063). Exact ordered local-only observable decision-tree equivalence, using bottom-up interning of [observation, ordered (action ID,child ID)] (no hash collision or seed label). Compare all reference and candidate trees in one interning table, max 20,000 nodes per tree, 200 actions per path; if cap/invalid state, fail. Retain first candidate of each tree not in references; exclude duplicates with reason and first matching seed. Explicit reference inventory, not proof of novelty against all historic studies or daily-ledger equivalence. No additional candidates if sparse/empty; report gaps. Reference XFER tree counts must equal prior 31, grouping exactly checked. Fresh means not previously inspected in this analysis and disjoint from listed reference trees, not independently blind or novel mechanism family. Stratify by heat, first and second exogenous rendezvous draws (second can be unrealized; model-side labels only); also report demand distribution. All candidate filters predeclared and independent of policy outcomes other than tree identity. Fixed grammar all 448 policies and 1856 one-axis edges, same-world matched comparisons; reference 31 XFER unique trees, fresh novel representatives only. No fitting to fresh results; report reference vs fresh separately. At most 95 worlds ×448 replays and 95×1856 contrasts; native external timeout 120s (if fails report), no automatic retry. V8 runtime version unavailable, independent artifact-only review required.

R06F: chronological realized event signature per accepted path: ordered action categories (pack/load/depart strip parameters, local settlement strip sold amount), origin/destination phase, observed meeting present/absent at meeting entry, each action's full sequence of ledger stage labels (including rest); no cash/water/vigor/salt values, no raw hidden draw, no legality menu in key. Strict = exact signature incl rest/day count. Route-only sensitivity removes only 'Rest at Tisarahla' daily row, still matches action order, phases, observed meeting and all other daily stages. Forced retreat determined by legal count is not an event; report separate disagreement count within strict matches, not hidden in key. Strict subset of route. Different action sequence/encounter is unmatched; no causal interpretation since conditioning on realized outcomes. Identical action paths same world must have identical full record. Pair each one-edit edge per world once, even when preference overridden; report all pairs, strict, route-only nonstrict, unmatched, identical accepted paths and distinct accepted paths. No arbitrary path edits. Include rest effects in route-only sensitivity, do not pool it with strict. Record deterministic first differing resource witness per axis/cohort with actual policy IDs, seed, key and outcomes.

R06G: raw unit channels, not normalized or merged: preterminal post-action purse (coins) and salt held (slabs), daily known water (nights) and daily vigor (condition points), terminal net cash (coins) and recorded days as separate outcome contrasts. Compare only aligned action boundaries and daily rows with same stage within each action (route-only removes rest row for both); missing water is null, compare only joint known values; report each channel's comparable pairs, shared cells, signed B−A and mean absolute difference (first average within pair-world, then equal weight across comparable pairs), maximum observed cell difference, pairs nonzero, and distinct-path subset separate; orientation fixed enumeration not monotonic packing. Report exact terminal economic core difference (arrival, net, delivered, sold, unsold, reserve), arrival, net, days signed; no projected Malli revenue. Match strict and relaxed separately; identical route may differ in safety margins or profit. Additional per-channel fixed thresholds >=1 coin/night/condition point/slab at any matched cell (integer values; equivalent to nonzero), no claim of meaningfulness to students. Report full grammar aliases as dependent design comparisons, not independent players. Stratify matched counts and channel results by axis and fresh family; no statistical inference. Fixed eligibility no selection on effect sizes. Synthetic controls for event key stripping, rest distinction, phase/meeting mismatch, null water, exact tree dedup, pair denominators, within-pair averaging. Native checks/guards and independent review pending. No full tree or path matrix committed.


## Results

Protocol registered at 89c5b2d, runner [matched-events.cjs](matched-events.cjs), [aggregate receipt](matched-events-receipt.json). Actual exact-source connector V8 execution (runtime version unavailable); run from root with `timeout 120s node research/04/strategy-phenotypes/matched-events.cjs` or equivalent supervisor, compare the JSON results and input pins, then run `node --test tests/04/current-atlas.test.mjs` and floor/marker guards. CLI additionally emits actual SHA-256 input hashes and Node version; native receipts not yet produced. The old 48-seed tree grouping exactly matched the merged receipt (including representative/member order and node counts). Full ordered observation/action/child identity is interned without relying on digest collision assumptions. This reproduces the old local-tree equivalence contract, not equivalence of every latent engine variable or daily record.

### R09B: protected new panel — coverage shortfall is a result

| Item | Count |
|---|---:|
| Explicit earlier reference seed instances | 163 |
| Distinct local observation trees among references | 56 |
| New candidate seeds | 64 |
| Candidates excluded as reference-tree duplicates | 60 |
| Candidates excluded as within-new-panel duplicates | 0 |
| Retained disjoint trees | 4 |

| Retained seed | Demand | Heat | First draw | Second draw (possibly unrealized) |
|---|---|---|---|---|
| xfer-fresh-001 | steady | cool | late | missed |
| xfer-fresh-040 | steady | cool | missed | missed |
| xfer-fresh-041 | strong | cool | late | late |
| xfer-fresh-055 | strong | cool | late | missed |

All 41 hot candidates were duplicates, and 19 of 23 cool candidates were duplicates. The new panel represents only three heat/first/second-draw strata and two demand levels. There is no fresh hot or weak-demand stratum. Do not claim broad generalization or call these new mechanism families: this is a fixed fresh candidate list, filtered by exact local observable tree identity against the enumerated references only. Other historic studies could contain these trees; no exhaustive repository-wide prior-seed inventory was asserted. Four retained trees are not a statistically powered or independently blind evaluation. Do not replenish or tune the panel after seeing the result. The result suggests strong saturation of seed diversity in this finite model, not proof that the space is exhausted. If additional regime coverage is required, design a separate predeclared finite exogenous-event panel rather than silently increasing random seed count or altering the playable RNG.

### R06F: event-history matching

All 13,888 reference and 1,792 fresh policy-world replays completed with exact terminal and daily ledger parity, no failed or excluded policy runs. 1,856 one-edit grammar edges per world, 57,536 and 7,424 edge-world comparisons respectively. Strict matches align all accepted action categories, phase transitions, observed meeting status and each recorded daily stage, not selected resource parameters; route-only removes optional rest-day rows but no other events. In particular, a forced vs discretionary return is not matched on legality: differences in options are recorded separately. A latent absent party's late vs missed draw is not revealed until the model's observed transition. Same world controls keyed attempt draws; no inference from future events.

| Match category (exclusive) | Reference (31 worlds) | Fresh (4 worlds) |
|---|---:|---:|
| Strict event match | 32,892 | 4,668 |
| Of strict, identical accepted action path | 4,945 | 621 |
| Of strict, different accepted action path | 27,947 | 4,047 |
| Same route only, rest-day difference | 7,970 | 992 |
| Unmatched event histories | 16,674 | 1,764 |

Of strict matches with different accepted paths, 27,847/27,947 reference and 4,033/4,047 fresh pairs differ in terminal economic core (and terminal net cash). Every such pair has a nonzero matched purse difference. Within strict matches 3,314 reference and 442 fresh pairs differ in whether at least one retreat was forced by the available actions. Same realized itinerary need not imply same opportunity set. By construction all strict matches have the same arrival and day count. Route-only also preserves arrival but can change duration; a rest edit cannot appear in a strict match if an actual rest day is added. Wait and retry edits only produce strict matches when the actual accepted paths are identical; these actions change event topology when acted on. The match is post-policy, not randomized or a controlled direct effect; do not compare conditional strata as though interchangeable.

Terminal net absolute difference averaged across all strict pairs is 3.706/3.347 coins (reference/fresh, includes identical paths); route-only 3.094/2.482; unmatched 33.826/39.323. The much larger differences among unmatched histories are descriptive and partly reflect different arrival/closure outcomes, not a causal decomposition. The full receipt includes signed changes, counts and per-axis/family denominators.

### R06G: physical-unit resource differences on matched cells

Among strict matches **with different accepted action paths** (27,947 / 4,047, all comparable in these four channels):

| Channel | Reference mean absolute change | Fresh mean absolute change | Reference nonzero pairs | Fresh nonzero pairs |
|---|---:|---:|---:|---:|
| Post-action purse (coins) | 1.957 | 2.045 | 27,947 | 4,047 |
| Salt held (slabs) | .168 | .157 | 5,943 | 815 |
| Recorded daily water (nights) | .253 | .312 | 7,329 | 1,280 |
| Recorded daily camel condition (points) | 2.063 | 1.907 | 24,921 | 3,643 |

Pair means first average absolute differences across jointly measured aligned cells, then weight pairs equally. Cash/salt use nonterminal post-action snapshots; daily water/condition use the actual rows, not daily cash interpolation or unknown water treated as zero. Values have different units and denominators: do not rank channels by raw magnitude. Maximum observed single-cell differences in strict matches are 5 coins, 1 slab, 2 nights and 14 condition points in both panels. These are model integer-unit differences, not empirically established meaningful effect thresholds.

| One-axis edit | Strict different-path pairs (reference/fresh) | Reference/fresh mean signed terminal net delta (coins) | Reference/fresh mean absolute daily water delta (nights) |
|---|---:|---:|---:|
| Packing preference (enumeration direction) | 14,995 / 1,976 | +.074 / +.854 | .008 / .006 |
| Taghaza water 10→12 | 3,983 / 852 | −1.953 / −1.967 | .979 / .974 |
| Desired salt 1→2 | 5,943 / 815 | +7.135 / +3.874 | .010 / .003 |
| Departure water 8→10 | 3,026 / 404 | −2.739 / −2.871 | .987 / 1.034 |

Strict departure-water pairs have zero daily condition difference in both panels; additional water can preserve flexibility without changing the realized route or wear. In route-only rest matches (6,652 / 868), mean signed terminal net change is −2.537 / −2.641 coins, and mean absolute daily condition difference is 2.214 / 2.172 points. Optional rest preferences may also change downstream choices via fallback, so these are complete-policy comparisons conditional on matched event histories, not an isolated rest-day treatment effect. Unmatched water pairs may have large positive net differences: mean +45.776 / +56.907, consistent with the possibility of changing arrival rather than just spending more on the same route. Unmatched retry mean net direction reverses (+5.976 reference vs −16.306 fresh); retain this small-panel contrast, not a claim of robust reversal.

Witness: xfer-fresh-001 policies 0/8 change only the preferred departure water 8→10. Both close at Tisarahla on day 56 after one attempt, with identical observed event signature and daily condition. Purse 26→24 coins, net −72→−74, up to two extra recorded nights of water. One retreat changes from forced to discretionary. For the same world, policies 0/4 differ only in rest preference: route-only match, day 56→57, cash 26→24, up to seven points of daily condition difference after aligning nonrest rows. All witnesses include exact policy parameters, event signatures, outcomes and channel sums in the receipt. None implies that a player can foresee which route will occur.

### Validation and limitations

Four new durable regression callback bodies passed using actual pinned sources in connector V8 (assertion adapters). Six individual mutants failed: ignore tree observation, ignore observed meeting, ignore rest in strict key, treat missing as zero, cell-weight instead of pair-weight, ignore terminal mismatch. Actual engine replay test covers selected grammar policies on all named seeds; full sweep validates parent immutability, ledger prefixes, same-path equality, strict subset and denominators. No native Node CLI/full suite, floor/marker guards, browser checks or independent artifact-only review performed here. Research-only; no changed gameplay files or historical claims. Keep exploratory; fixed exact-tree exclusion is deliberately conservative, and small fresh panel cannot establish generalization across regimes. No per-run or tree matrix committed.
