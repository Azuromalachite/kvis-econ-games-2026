# XFER-R06D/R06E/R08D — Event, support and resource ablation

Exploratory follow-up stacked on #117 (c9319b775918bab5a79f016f74911f618619aeda). Previously seen all 31 unique world representatives and both prior classification results. No fresh holdout or human data. Reuse pinned engine, atlas, grammar and aligned replay, 448 × 31 = 13,888 accepted paths; 334 first development-path representatives. Fail on cohort, alias, terminal, baseline partition or feature drift. No changes to playable files or earlier analysis. #110 finite sweep: one registered grid, max 200 replay actions per path, at most 334*335/2 cached resource pairs per view, external native timeout 120s, no automatic retries/tuning. Author tests not independent review.

R06D: on existing stage and recovery aggregated descriptors, partition channel indices into event (stage 0,1,2; recovery 0,1,2,3,9,10) and measured resource (remaining indices). Event arm uses original coverage-aware distance on event channels only (presence, count, duration, forced/missed/retry fractions), equal channel and slot weighting. Support arm uses only absolute coverage differences on all channels, equal slot weighting. Full arm unchanged. Decompose original full distance exactly into event contribution, resource coverage contribution, resource value contribution, with original denominators (all 13 channels per slot). Report sums and shares over all unordered representative pairs; verify additivity and report mean distance, not causal variance explained. Event arm includes conditional event coverage; not purely event counts. Structural arm = event + resource coverage, original denominator, no resource magnitudes.

R06E: resource-only comparison **on the same worlds**, not conditional means from different subsets. For each pair of policies, compare only finite resource cells at the same world, slot and channel. Equal weight per jointly measured cell (different from full arm equal slot weighting). Report shared cells, union cells, jointly represented worlds and mean absolute value difference. A distance is unavailable unless at least 2 worlds, 3 cells and shared/union >= .25; do not zero impute. Self-ineligible policies unassigned; if no comparable leader inside radius create a new leader (report incomparability; not a novel phenotype). Cache pair distances; test symmetry and self. Explicitly compare support and resource arms at fixed .075 primary and .15 sensitivity, additionally .025 predeclared fine-scale resource diagnostic only (not selected to maximize agreement). Report pair comparability, support distribution, groups and unassigned counts. No triangle inequality or universal comparability claim. Compare resources with support/event only on common eligible IDs. Do not call differences a pure causal removal of event effects: resources are downstream of events and feasibility.

R08D: reconstruct behavioral and aligned baseline assignments exactly; verify original counts, contingency and group sizes against #117 receipt. For each view/radius compare all arms to behavior and full, and stage/recovery correspondence for same arms. On jointly assigned IDs compute empirical label entropy H(B), H(B|structural), H(B|resource), H(B|structural,resource), report directional incremental reductions and exact joint contingency-derived pair split counts (structural-same/resource-different and reverse). Also quantify pairs with exactly identical aggregate event/support profile but nonzero matched-world resource distance. These are descriptive label information in a finite dependent ensemble, not validated mutual-information estimates or a ground-truth classification. More groups mechanically reduce conditional entropy; report group counts and retain negative results. Previously seen 4-world panel is replayed for parity/coverage only, no new OOD claim. No threshold selection from evaluation. Compact aggregate receipt, deterministic witness, no full matrix in Git. Synthetic tests: shared world vs mismatched worlds, absent vs zero, threshold and symmetry, distance additivity, conditional entropy and paired splits; individual planted mutations. Native suite/floor/marker and independent artifact-only review pending.


## Executed results

Protocol registration 63c4e56. [Runner](ablation.cjs), [numerical receipt](ablation-receipt.json). Native reproduction: `timeout 120s node research/04/strategy-phenotypes/ablation.cjs` (or equivalent supervisor); then `node --test tests/04/current-atlas.test.mjs` and canonical floor/marker guards. Connector V8 execution completed 13,888/13,888 replay paths, 334 distinct development representatives and 55,611 unordered off-diagonal pairs per view. Existing behavior leaders/sizes and aligned full group sizes/contingencies match pinned receipts exactly at both radii. Alias-level per-world features match on development. First execution stopped because the witness variable was declared const; corrected only its mutability (360ba3a), manually reran unchanged registered analysis, no threshold or metric edits. Earlier partial run not used as a result. Evaluation paths were replayed and their aggregate coverage computed transiently; no separate evaluation coverage result retained or evaluated. This is a development-cohort descriptive ablation, not fresh validation.

### R06D — Decompose the original distance

| View | Mean full distance | Event contribution | Resource observation coverage | Resource magnitude |
|---|---:|---:|---:|---:|
| Stage | .148500 | 9.27% | 84.58% | 6.15% |
| Recovery | .211867 | 48.26% | 49.60% | 2.14% |

These shares are ratios of sums of the additive distance components over the same pairs, not explained variance, information fractions or causal effects. Event includes event-channel coverage. The support-only arm instead measures coverage on all 13 channels. Under this exact metric the structural part accounts for 93.85% and 97.86% of summed stage/recovery distance. The original common-coverage multiplier downweights conditional magnitudes in sparse slots; physical normalization and relative channel weights also matter. This does not show that economic resources are unimportant.

At primary radius .075 (334 representatives):

| Arm | Stage groups | Stage ARI vs behavior | Recovery groups | Recovery ARI vs behavior | Stage vs recovery ARI |
|---|---:|---:|---:|---:|---:|
| Full | 5 | .1624 | 7 | .1742 | .8368 |
| Event only | 2 | .0639 | 8 | .1985 | .4204 |
| Coverage only | 3 | .1510 | 5 | .1646 | .9324 |
| Structural | 3 | .1510 | 7 | .1742 | .8524 |
| Matched-world resources | 2 | .0022 | 3 | .0207 | .0460 |

Recovery structural labels reproduce the full partition exactly at .075 (ARI 1); stage structural/full ARI .8415. Stage/recovery support-only correspondence exceeds full correspondence at .075, but declines to .5579 at .15 (full .9561). Thus strong agreement is consistent with shared event/observation topology, not invariant to distance threshold. Fixed-radius comparisons across different metrics are descriptive, not complexity-matched trials.

### R06E — Resource differences on truly common observations

| View | Comparable pairs | Mean shared cells | Mean overlap | Mean common-world distance (comparable pairs only) |
|---|---:|---:|---:|---:|
| Stage | 55,611/55,611 | 908.54 | .7153 | .03435 |
| Recovery | 42,460/55,611 | 99.74 | .5133 | .04819 |

Recovery excludes 13,151 pairs (23.65%) solely under the .25 overlap threshold in this cohort. Means of shared cells/overlap include all unordered pairs. Every representative is individually eligible; incomparable pairs may generate separate leaders, not proof of a distinct type. At radius .075 the recovery resource assignment encountered 115 incomparable leader comparisons. At predeclared .025 the resource arms yield 11/17 stage/recovery groups (ARI with behavior .0940/.0868); at .15, 1/2 groups. No tuning or claim that more groups imply better classification. Common-cell distance changes weighting relative to original distance and remains a nonmetric dissimilarity when support varies.

There are 2,568 stage and 6,483 recovery pairs with exactly equal aggregate structural descriptors under the registered metric; every such pair passes the common-support guard and has nonzero resource-only distance. Witnesses: policies 0/8 share identical stage structure, all 998 resource cells jointly measured on 27 worlds (distance .009965); policies 0/4 share identical recovery structure, all 135 common cells on 27 worlds (distance .036741). These witnesses isolate equal aggregate structure, not necessarily equal per-world event history. They establish measurable residual differences, not economically important effect sizes or causal effects.

### R08D — Complementary label information

At .075, H(behavior) = 4.6912 bits on 334 equally weighted development representatives.

| View | H(B given structural) | H(B given resource) | H(B given both) | Resource increment given structure | Structure increment given resource | Joint groups |
|---|---:|---:|---:|---:|---:|---:|
| Stage | 3.1394 | 4.6071 | 3.0598 | .0796 | 1.5474 | 6 |
| Recovery | 2.8972 | 4.2060 | 2.5639 | .3333 | 1.6421 | 14 |

Stage structural-same/resource-different splits: 757 pairs (722 behavior-different); recovery 6,637 (5,874 behavior-different). Reverse splits 35,653 / 17,551. Joint labels refine the separate partitions mechanically; entropy reductions are empirical finite-cohort label descriptions, not bias-corrected or out-of-sample information estimates. Resource groups can encode incomparability as well as value differences. The 30 behavioral labels are not truth classes. At .15, stage incremental resource reduction is zero, recovery .1697 bits. Both resolutions retained.

### Implications

Keep structural/event topology and economic resource evolution as separate views in a future atlas. Do not infer resource dynamics from the old joint distance alone. For a genuinely new protected panel, predeclare scenario signatures and consider a fixed common-event design (paired policies matched by actual episode sequence and world) with channel-specific normalization and support accounting. Avoid optimizing ARI as a quality target. More informative evaluation may use independently defined economic equivalence or observed student comprehension; neither was attempted here.

Three new durable test callbacks passed in connector V8 with assertion adapters. Five individually planted defects detected: erase coverage, treat absent as measured, ignore overlap, ignore shared-world threshold, ignore joint label partition. Native CLI/full test suite/floor/marker and independent artifact-only review not run. No full per-run matrix committed, no gameplay change or evidence promotion. Stack on #117 until reviewed/merged; retarget main afterward.
