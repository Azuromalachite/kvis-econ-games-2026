# XFER-R06B/R06C/R08B — Stage- and recovery-aligned trajectory views

Status **exploratory**. Registered before new calculations, after both Bundle A (#112) and Bundle B (#115, superseded #114) results were seen. Baseline main 34a11235ef84a627bbfcfe6f137ce3c53c77af05. Same local-only grammar and 31 exact scenario-tree representatives (27 development, 4 previously inspected compound-setback worlds); 448 policies, 13,888 paths. No fresh holdout, human data, reward optimization, historical calibration or playable changes. Follow merged #110 W1–W5: finite single sweep, no threshold tuning, fail on cohort/ledger/outcome drift or invalid feature, 200 replay transitions per path, max 448² pair comparisons per view, native CLI externally capped at 120 seconds, no silent retry. Independent synthetic controls and native artifact-only review required; author checks not independent review.

## R06B: stage-aligned multichannel view

Slots are accepted action episodes: pack, load, emergency, first-depart, wait, retreat, retry, arrive, cache. Local settlement and close are zero-duration terminal actions excluded from this view. A terminal cache return still contributes travel rows, not settlement cash. For each slot use presence (0/1), total recorded duration /180, count /20, and episode-mean of pre/post cash /200, signed cash change mapped (delta+200)/400, pre/post condition /100, minimum daily condition /100, first/last *known* daily water /24, within-stage adjacent signed water change mean (delta+24)/48, within-stage adjacent condition change mean (delta+100)/200. Setup has no pre-action purse or condition; unknown values are null. Water channels are missing if no known rows/pairs. Use the existing deltaRows to avoid bridging missing water, stage boundaries or action boundaries. Report episode counts and support. No interpolated days or daily cash reconstruction. Include wait that arrives as one accepted action with separate within-stage derivative calculation. No future hidden draw used for features.

## R06C: event-aligned recovery view

Identify each actual retreat and its next action (retry departure or close). Validate adjacency and same attempt counter before recovery decision; no inferred retry for missing event. Slot order first retreat, second retreat, third-and-later pooled (mean over episodes within slot; no truncation). Channels: presence, count /20, forced return fraction (legal action count one; distinguish from explicit adapter forced flag), retreat after missed phase fraction, cash and condition at pre-retreat and returned halt, pre-retreat water /24 (observable at meeting/missed), retreat duration /180, retry fraction, retry cash delta and condition delta (same scaling as above; net across optional rest plus outbound travel, not isolated rest effect). No-retry conditional deltas null. Recoveries with same count but different sequence can differ. Separately summarize observed forced/discretionary, missed vs immediate, retry/closure and exact returned-to-retry cost/duration by regime. No payoff or hidden scenario event in descriptors.

## R08B: correspondence, not ground truth

For every policy, aggregate each normalized channel over development worlds using (coverage fraction, conditional mean); absence of slot encoded only in explicit presence/count/duration (0), absent resource measurements remain null. Distance per channel = |coverageA−coverageB| + min(coverageA,coverageB)*|conditionalMeanA−conditionalMeanB| (second term 0 if either coverage zero). Mean over channels per slot, then equal-weight slot mean. Strict finite [0,1], no fitted scales/clipping. Support mismatch is a stated dissimilarity convention, not a physical quantity. Fixed leader assignment in policy enumeration order at .075 primary and .15 sensitivity, no tuning. Reconstruct Bundle A's exact behavior assignment from 334 first representatives and verify full cluster sizes/leaders; reconstruct Bundle B's all-448 coarse fine grouping with existing nested function and verify exact leaders/sizes. Primary correspondence on same 334 unique development-path representatives (fit new views on reps only); all-448 comparison assigns aliases to same representative labels and is a sensitivity denominator, not independent samples. Verify identical paths have identical reconstructed features on development. Report sparse contingency, adjusted Rand index (ARI), directional pair co-membership fractions (null if denominator zero), group sizes; compare behavior vs coarse, stage, recovery, and stage vs recovery. Include deterministic pair witnesses of behavioral disagreement with coarse and whether the new views separate them. No claim of improved quality based on number of groups or agreement; recovery-only representation deliberately omits expeditions without retreat beyond explicit absence. Previously seen evaluation cohorts: only report fixed-leader radius abstention (not independent OOD validation). Retain compact aggregate and witnesses, not path matrix.

Synthetic controls: missing support vs actual zero, action/day separation, no retry delta after closure, event ordering, ARI identical/crossed labels and denominator, immutable replay/terminal mismatch. Compare registered baseline receipt and current source pins. Review and native checks remain separate.


## Executed results

Source pins and full [aggregate receipt](aligned-receipt.json); runner [aligned.cjs](aligned.cjs). Registration commit ac739b2. Native command: `timeout 120s node research/04/strategy-phenotypes/aligned.cjs` (GNU timeout; use an equivalent supervisor on other systems), followed by `node --test tests/04/current-atlas.test.mjs` and repository floor/marker checks. Actual execution in connector V8, not native Node. All 13,888 policy-world paths completed with exact terminal/ledger parity, 334 unique development-path representatives; alias features identical on development. Reconstructed original behavioral leaders and all-policy group sizes exactly, and coarse fine leaders and group sizes exactly. No post-result threshold tuning, no new scenario population. Old results are preserved. All comparisons on the same 334 representative policy IDs, unless explicitly labeled all-448 sensitivity.

### R06B/R06C — stage and recovery observations

| Episode | Count (all 448 policies × 31 trees) |
|---|---:|
| Pack | 13,888 |
| Load | 13,888 |
| Emergency | 2,688 |
| First departure | 13,888 |
| Wait | 3,856 |
| Retreat | 15,545 |
| Retry | 5,528 |
| Separate arrive action | 1,400 |
| Cache | 0 |

Wait actions that succeed already include final travel; separate arrive counts are not total arrivals. The cache slot is included for completeness but never activated by this grammar on this cohort; no estimate for cache economics. Event counts include repeated events and policy aliases; not frequencies of students or independent trials. Return is forced **by available legal actions** in 11,111/15,545 events, including 1,385 after a missed meeting (the latter explicit adapter forced-return cases). Remaining 4,434 retreats have an alternative legal wait. Every return is followed by retry (5,528) or closure (10,017), verified by adjacency and attempt identity. Retry changes conditional on retry only:

| Heat / first draw | Return episodes | Forced by legality | Retries | Mean retry cash change (coins) | Mean retry condition change | Mean retry duration (days) |
|---|---:|---:|---:|---:|---:|---:|
| hot / late | 3614 | 2490 | 1226 | -16.22 | -3.39 | 5.37 |
| cool / late | 4993 | 3411 | 1784 | -16.33 | -3.44 | 5.39 |
| hot / missed | 2324 | 1762 | 772 | -16.38 | -3.65 | 5.33 |
| cool / missed | 4614 | 3448 | 1746 | -16.63 | -3.38 | 5.39 |

Means are net changes across accepted retry departure, including optional rest and five modeled travel nights. They are neither gross expenditures nor separate causal estimates of the rest effect. The first, second and pooled later return slots retain order at the first two events; later ordering is intentionally lost. Stage slots retain episode identity but not order within repeated episodes. Setup cash/condition before action unavailable, no daily cash imputation. Water first/last known within an action can span stages (descriptive endpoints only); derivatives use same-stage adjacent known rows only. Terminal cash excluded, cache post-cash excluded even if used. Full support by channel retained in receipt.

### R08B — aligned views compared on common policy representatives

| View | Groups (primary .075 for new views) | Sizes |
|---|---:|---|
| Behavioral baseline (original .15) | 30 | see receipt |
| Coarse trajectory baseline (original nested fine .075) | 2 | 190, 144 |
| Stage-aligned | 5 | 112, 96, 84, 27, 15 |
| Recovery-aligned | 7 | 112, 100, 84, 23, 11, 2, 2 |

The 334-representative denominator differs from the earlier coarse all-448 grouping sizes. Baselines retain their original grouping procedure and radii; this is correspondence, not a controlled comparison of clustering algorithms. ARI adjusts pair agreement for chance under fixed group sizes, 1 denotes identical partitions; low agreement is not proof of low quality.

| View pair | ARI at .075 new-view radius | ARI at .15 new-view radius |
|---|---:|---:|
| Behavior / coarse | .0521 | .0521 |
| Behavior / stage | .1624 | .1493 |
| Behavior / recovery | .1742 | .1529 |
| Stage / recovery | .8368 | .9561 |
| Coarse / stage | .4271 | .4331 |

At .15 the stage/recovery views yield 3/4 groups rather than 5/7. Both improve numerical correspondence with the behavioral baseline relative to the coarse view, but remain weak. At .075, 1866/2214 behavior-coassigned pairs are stage-coassigned and 1988/2214 recovery-coassigned; conversely only 1866/14718 stage-coassigned and 1988/14962 recovery-coassigned pairs share a behavioral group. Many different behavioral classes still collapse together. High stage/recovery correspondence is consistent with recovery exposure dominating these descriptors, but shared inputs and explicit presence/coverage terms may themselves drive the association; no causal attribution or superiority claim. Group membership is leader-relative: two members of different groups can lie within the stated radius of each other. The receipt retains full sparse contingency and all-448 alias-weighted sensitivity.

Deterministic examples (policy numbers are zero-based grammar indices): 0 vs 4 (only optional rest preference changes) differ in behavioral group but merge in both aligned views (stage distance .00384, recovery .00471). 0 vs 10 (departure water and wait preference change together) differ in behavioral group, share coarse group, but separate in both aligned views (.16281/.18914). These are illustrative paired descriptors, not single-action causal effects. Additional split/merge witnesses in receipt.

Evaluation nearest-leader distance at fixed .075: stage 199/334 abstentions (mean .08791), recovery 52/334 (.04520); at .15: 33/334 and 25/334. Only development representatives evaluated; previously seen four-world compound-setback panel; no blind evaluation. Coverage mismatch can inflate distances when stages absent/present in different cohorts; these are not calibrated OOD detectors. Earlier coarse 1/448 result uses different feature metric and denominator; do not claim improvement from abstention count alone. No threshold changes after observing results.

### Validation and next decision

Three new test callbacks passed in connector V8 with assertion adapters. Four individual mutants failed: erase coverage mismatch, collapse first/second return, ignore paired label identity, ignore terminal outcome mismatch. Actual named-seed replay test uses first 64 grammar policies for each named seed, verifies all daily rows and retreat/retry/closure counts, and tests forced and chosen returns. Full sweep independently checks baseline receipt parity internally, not independent external reproduction. Native Node CLI, full atlas suite, floor/marker checks and artifact-only reviewer not executed here. No playable files or economic rules changed. No status promotion.

The most useful next test is a **predeclared channel ablation** (presence/support only vs measured-resource values only on common support vs full alignment), followed by a new protected family panel; this would determine whether the high stage/recovery agreement is predominantly event occupancy rather than resource dynamics. Do not tune descriptors to maximize behavioral ARI: behavioral groups are not truth labels. Consider event-aligned visual traces as a separate descriptive deliverable.
