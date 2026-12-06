# VIAB-R01–R08 — Economic viability audit

Exploratory research; prior histogram and 448-policy/31-world results already inspected. Base cf247ee507c49310fb2c0f9a35d9b34c7444cfd2; engine a8f4f9a2f25789e59791d9628744274103e3dbae, atlas 091457ea95c0688b8a9353c6f438f5f2c759519c. No live mechanics, settlement rules, trace or evidence-status changes. Fixed single sweep, no parameter fit or optimization. Native run externally bounded to 120 s; report failures, do not silently retry. Independent author-external review required. Source pins and test mutations independent of chosen viability measures.

R01/R02: exact named-seed local terminal enumeration (histogram parity), 448 policies ×31 previously studied XFER representatives. Reconcile each accepted path with expense ledger (opening bundle 32, reserve 8, initial cargo cost and resale, forage, Taghaza 7 + water −5 + 5/slab, emergency 3, each departure road 3 + water −6 + guide 4 + messenger 6 + rest 2). Funding is financing, not earned revenue; terminal cash−funding equals receipts minus spending. Do not call the whole 32 equipment capital: its composition is unspecified. Terminal asset sensitivity: salvage 0/5/10 per retained slab and 0/10/20 total residual durable assets, additive illustrative wealth adjustment only, no liquidity effect, no evidence-based valuation, no personal debt/profit-share claim. Held inventory may be inaccessible on early closure; report conditional recovery assumption, not guaranteed value. R07: structural counts stratified by closure, zero sale, one slab, two slabs, include full-sale arrivals and exact ranges; no probability or player forecast. Propose a prediction-neutral presentation with feasible range and category counts separately; do not change live chart without owner review.

R03/R04: isolated offline source substitutions checked for unique anchors (never persist a modified game); first custom draw on-time probability 0/.25/.50, remaining probability split 65:35 late/missed (same keyed uniform draw, named presets unchanged; later draws unchanged); fee sharing group size 1/2/4, guide and messenger each rounded up per member (4+6,2+3,1+2). This changes legality and subsequent states; rerun real engine/adapter, not posthoc savings. Model hypothetical fixed group contract, not historical fee estimate. Fixed 48 original custom seed strings, same strings across arms, retain duplicates under a declared seed-list weight; not scenario-frequency estimates. Fixed eight grammar policies indices 59,27 (one-slab),58 (no retry),57 (retreat),63 (rest),171,299,235 (previously high mean); these are known diagnostic policies, not independent optimized estimates. 9 arms ×48 ×8 = 3456 runs; baseline 31 ×448 = 13888; exact named local tree walk max 20000 nodes/seed; no adaptive tuning. Report per-policy/arm arrival, net, positive fraction, mean attempts and paired outcomes; check original source baseline parity, same named profiles, no future draw supplied to policy. Later attempt events keyed by seed/attempt, not chronological exposure.

R05: extend canonical source register with inspected evidence; keep trial coins separate from mithqals; no profit-rate or hazard calibration without data. R06: price-only sensitivity on the fixed baseline settlement paths, actual sold revenue multiplied by 1/1.25/1.5; funding/decisions fixed, not a policy response. For each arrived path derive break-even total sale revenue and required price multiplier (null zero sale). Tabulate effects separately by one/two slabs, all runs, diagnostic policies, 0/1/2+ attempts if relevant. No single recommended tuned number. R08: onward horizon scenario sensitivity using actual engine quote, discount, commission, reserve, funds and unsold cargo. Enumerate legal onward commitments for baseline named trees, calculate hypothetical realized terminal net after selling all remaining slabs at each quoted price, no second subtraction of reserve, no claim of arrival or risk probability. Same-parent comparison to selling all locally; show absolute break-even (net≥0) vs incremental break-even. Include failed onward as explicit illustrative zero resale, route expenditure incurred, not estimated probability. Keep projected and realized cash separate.

Retain compact aggregate results, no large trace matrix, synthetic controls for accounting, offline anchor failure, fee sharing, risk mapping, inventory valuation and onward reserve, histogram parity. Existing atlas suite extended. Native suite/floor/marker, browser and independent review pending. No real student data or new historical rates.


## Executed audit

Registered d422887 before the new sensitivity sweep, with baseline results already known. [Runner](audit.cjs) and [aggregate receipt](receipt.json). Native reproduction: `timeout 120s node research/04/viability/audit.cjs` (or equivalent supervisor), compare results and source pins, then `node --test tests/04/current-atlas.test.mjs`, floor and marker guards. Actual execution in connector V8; runtime version unavailable. Exact aggregate reproduced author-side after adding the classroom source pin in the native wrapper; no numerical code or threshold changed. All 13,888 baseline and 3,456 sensitivity policy runs completed; no failed/excluded runs. All named local histogram bins matched the actual classroom snapshot; ledger reconciled on each named local/onward terminal and every policy run. No student data.

### R01 — What makes a local expedition unprofitable?

| Baseline group | Runs | Mean expenses | Mean initial cargo resale | Mean salt revenue | Mean net |
|---|---:|---:|---:|---:|---:|
| Closure | 10,017 | 91.68 | 8.04 | 0 | -83.64 |
| One slab sold | 2,045 | 91.88 | 8.04 | 52 | -31.84 |
| Two slabs sold | 1,826 | 95.28 | 8.21 | 95 | +7.92 |

All units fictional trial coins. Opening bundle and reserve cost 40 regardless of sales, 32 of which mixes fees, basic water, forage and skins (not separately valued durable equipment). A legal uncomplicated plain/12-water/10-water/two-slab expedition costs 81; net 14. One extra departure at that water/rest setting costs 17, removing the margin. One slab sale revenue is 52; its observed break-even requirement averages 83.84 (range 65–98), while two slabs average 87.08 (range 70–98). These conditional expenses reflect different selected trajectories and are not matched marginal cost estimates. In the 448-policy ensemble only four have positive mean returns (best 4.35); overall 1,318/13,888 profitable. The 31 worlds are prior deduplicated trees, not an empirical probability sample. Net cash is an expedition accounting outcome, not personal profit, return on invested capital, or welfare.

### R02 — Residual asset value does not repair the operating model

Illustratively add 10/slab retained and 20 in recoverable durable assets to cash net, without changing any action. Mean wealth-adjusted return changes -63.98 to -33.08; positive count 1,318→1,892. All 10,017 closure outcomes still negative (mean -48.53). This is an assumption-bound upper sensitivity, not an estimate or new cash available for retries; durable assets and inventory must actually be accessible and recoverable. No default salvage amount is justified, and no advance is treated as revenue. Recommend a separate terminal balance sheet with funding, consumption, actual resale, held assets with unknown value, liabilities/ownership if defined, not a relabeled cash profit.

### R03/R04 — Share coordination costs and examine timing separately

The offline counterfactuals change actual legality and state transitions, including retry options. Equal weighting of the same 48 custom seed strings and eight fixed diagnostic policies in each arm (384 runs, not the 31-tree baseline; selected policies include earlier high performers and weaker controls). No historical probability or optimal policy claim. Cost shares assume each guide/messenger fee rounded up separately: 10/5/3 coins per attempt. First-draw on-time probabilities 0/.25/.50 produce 0/15/24 on-time worlds in this finite list. Named presets and later draws unchanged. On-time arrival bypasses waiting only when party present; a real night-five checkpoint probability is not known.

| Shared fee participants | First draw on-time parameter 0 | .25 | .50 |
|---|---:|---:|---:|
| 1 | -17.43 | -10.65 | -6.76 |
| 2 | -6.90 | -1.43 | +1.96 |
| 4 | -.43 | +3.48 | +6.30 |

Mean net cash per arm. Baseline arrival 77.86%, four-participant/.50 arm 92.71%; positive outcomes 209→297/384. Four-participant/0 arm already improves all 384 paired cash outcomes and 39 arrivals; mean attempts rises 1.36→1.51, consistent with cheaper recovery enabling additional attempts. These are matched seed/grammar comparisons with changed exogenous first-draw mapping, not controlled historical effects. A four-participant fee share is a numerical sensitivity, not proof of historic equal sharing or recommendation to assume no extra coordination costs.

Policy 59 (plain, two slabs, 12 Taghaza water, 10 departure water, no optional rest, wait/retry) changes mean +2.40→+18.42, arrival 45→48/48, profitable 32→46/48 at four/.50. Matched one-slab preference policy 27 changes mean -32.92→-19.50, arrival 45→48/48, **zero profitable runs in every arm**. Improving safety alone cannot fix the one-slab economics. An isolated fee-only candidate is more interpretable than jointly retuning every risk/cost.

### R05 — Evidence and what it cannot identify

See canonical [source register S01, S10, S11](../literature/source-register.md). Re-read Ibn Battuta's route extract; Lydon 2019 paragraphs 18–20 supply medieval institutional context for partnerships and correspondence, and Lydon 2008 abstract provides later comparative contractual evidence. No historical probability of missed rendezvous, precise per-camel fee allocation, acquisition price, total costs, net margin, equipment depreciation or profit share was established. No new historical rate has been adopted. Retain original units and explicitly attribute reported prices; the 100-mithqal messenger payment reported for the travelling group cannot be turned into a per-camel charge without denominator. No simple equation between private merchant profit and social welfare given coerced salt production.

### R06 — Price-only sensitivity (frozen baseline paths)

| Walata revenue multiplier | One-slab mean net | One-slab positive / 2,045 | Two-slab mean net | Two-slab positive / 1,826 |
|---|---:|---:|---:|---:|
| 1 | -31.84 | 0 | 7.92 | 1,318 |
| 1.25 | -18.84 | 0 | 31.67 | 1,826 |
| 1.50 | -5.84 | 680 | 55.42 | 1,826 |

At 1.25 four one-slab paths break even, none profitable. At 1.50 overall positive runs 2,506/13,888 and mean -53.90 because closures do not earn salt revenue. One-slab observed break-even multipliers 1.25–1.8846; two-slab .7368–1.0316. No behavioral adaptation, price/quantity response, altered liquidity before sale, or calibration claim; this is arithmetic on fixed outcomes. Uniform price inflation enriches full-load paths far more than it resolves underloading. Do not simply inflate prices to make the opening histogram more positive.

### R07 — Proposed opening prediction UI (not applied to playable page)

Exact counts from named-preset local trees; all 4,909 terminal histories, 4,774 negative, 30 break-even, 105 positive. Category-specific counts and ranges are in the receipt.

| Outcome category | Cedar | Flint | Copper | Pooled feasible net range (coins) |
|---|---:|---:|---:|---:|
| Close before Walata | 771 | 168 | 1,185 | -98 to -43 |
| Arrive, sell zero | 367 | 620 | 626 | -98 to -67 |
| Arrive, sell one | 217 | 368 | 278 | -46 to -20 |
| Arrive, sell two | 78 | 125 | 106 | -3 to +18 |

Ranges for one-slab named enumeration: -46 to -20 (Cedar); -46 to -22 (Flint); -46 to -30 (Copper). For two slabs pooled range -3 to +18. Pooled closure includes both cache and halt closures. In the current raw opening histogram early closure and no sale account for 3,737/4,909 histories; counting every terminal does not give an outcome distribution under any specified policy. A successful no-sale outcome may be an inventory position, not a realized sale.

Candidate layout: headline "Possible net cash results (not chances)"; show local-settlement ranges separated by ending and number sold, with zero line and equal-size rows, no frequency-as-risk chart by default; display structural count table under an expandable "All legal histories" explanation. Do not label seed as difficulty or display a best action. Custom seed reference remains labeled pooled named scenarios, not guaranteed bounds. Keep arrival prediction and independently editable signed target, no default value; do not change student grading, trace or seed semantics. Trial cash excludes held assets and future proceeds; distinguish "no sale" and "closed before Walata". Test students' ability to interpret cash versus wealth and ranges versus probabilities using synthetic scenarios before approving release. This is a research design and data deliverable; UI/browser changes are deferred to a separate promotion PR.

### R08 — Extend the economic horizon, not realized cash

Current onward option is a commitment; projected salt sale is not realized in the game. Under existing route assumptions, use hypothetical full resale at each first-slab quote with second discount and commission. Deduct route expense once from cash (reserve remains cash at commitment). Compare to selling all at the same Walata parent. Across all legal named commitments: shared route 372, guided 135; these are structural paths, not probabilities. At low quote 72, shared incremental return always negative (-10 to -1), guided -26. At middle quote 108, shared +26 to +64, guided +10; at high 140 shared +58 to +128, guided +42. Absolute profit may still be negative when incremental return is positive (e.g. shared at 108, 11 negative and 10 zero among 372). Shared absolute break-even first-slab quote 55–110; incremental 73–82. Guided absolute 80–98; incremental 98 (only one remaining slab feasible in these named commitments). Illustrative failure with no resale and full route expense produces negative cash for every commitment; no probabilities or realized Malli returns inferred. This model suggests why Walata-only accounting can miss commercial incentives, but does not justify treating onward revenue as certain. Keep horizon, route days, downside, incremental comparison and cash/stock separate.

### Recommendation and review boundary

Start a subsequent candidate branch with fee allocation, operating versus recoverable capital, and more explicitly justified risk assumptions as separate interventions; preserve tradeoffs and solvable but risky one-/two-slab strategies rather than optimize positive outcome counts. Evaluate nonanticipating policy families on a newly registered finite exogenous scenario panel (R09C/R09D) and test a repeat-trade/asset-ownership horizon before changing money semantics. No selected numerical calibration in this PR. R07 and R08 are prototype design/analysis deliverables, not shipped gameplay. If engine changes later, regenerate all affected histogram/atlas receipts, trace version/pin, tests and guides rather than silently replay old traces under new rules. No new gameplay files or current economic rules changed.

Three new native-test callback bodies executed using connector V8 adapters against pinned engine; four independently planted mutations caught (omitted reserve, ignored fee sharing, double-counted onward reserve, erased inventory). Full native Node suite, floor/marker guards, real browser, independent artifact-only review and historical calibration remain pending. Source hashes are Git blob pins here; native wrapper emits SHA-256 and runtime; native receipt not yet produced.
