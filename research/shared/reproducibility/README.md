# Shared computational reproducibility foundation

REP-R01–R09 / EVID-R04. Independent of [the historical evidence foundation (#87)](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/87). Initial pilot baseline `9da907aa7649881d6c4ad18aa7b27e679fb750f6` (`pilots.json` for `w02-wage-food`); `atlas-pilot.json` refreshed to `c8c62d5769f2ead4eb2a601de7a8ba0f6e723735` for the 8 non-engine Week 4 UI/page/theme blobs while engine and `research/04/current-atlas/` blobs remain unchanged. No game, existing research result, claim status, test or quality-rule changes.

## Inventory and scope

| Week | Existing reproducibility convention | Integration |
| --- | --- | --- |
| 01 | [Monetary research and experiments](../../01/README.md), week-local tests and pinned scenarios | Future adapter; no completeness claim |
| 02 | [Wage-food retained package](../../02/packages/2026-11-23-wage-food/README.md), full native manifest, CSV, summary, source and context pins | Read native manifest directly, delegate to its original semantic and byte-level verifier |
| 03 | [Economy skeleton](../../03/results/2026-11-22-economy-skeleton/results.md), protocol, analytical Python model and JS engine checks | Future adapter; preserve distinction between generated game and analysis model |
| 04 | [Reviewed atlas](../../04/current-atlas/README.md), fixed seed lists, engine/blob guard, native Node runner and SHA-256 output | Pin all 20 runner-inventoried files and compare selected published/replayed aggregate fields |

Bounded inventory, not a complete audit of every study. The existing native records remain authoritative. The catalog registers only the two pilots; no placeholder entries that appear to have been verified. The Week 4 expectation is a compact executable regression fixture for the reviewed aggregate results, including named-oracle paths regenerated from the reviewed source; it is not a new outcome report or per-seed trace.

## Usage

Python 3.10+ standard library; Git with the pinned context commits available. Week 4 reproduction also needs Node (the reviewed run used v24.22.2); no npm, new game dependencies, PyYAML or #87 dependency.

From the repository root:

    python3 research/shared/reproducibility/rep.py verify w02-wage-food
    python3 research/shared/reproducibility/rep.py verify w04-current-atlas

Verification reads metadata, hashes working-tree input/output bytes, and checks historical context via git show at the pinned commits. It does not execute the study. Exit 0 = all checks available and passed; 1 = error or mismatch; 2 = pinned context unavailable. An archive without Git history can therefore verify working-tree file bytes but cannot claim complete provenance. Use exact checkout bytes (including LF line endings); do not normalize away drift. A changed source file requires a new versioned study contract or checkout of the pinned revision, not adjustment of the old expected hash. The pilot catalog is always `research/shared/reproducibility/pilots.json` under the selected `--root` (default: this repository), never the invoking script’s directory alone—so a foreign `rep.py` cannot ignore a corrupted or drifted catalog in the checkout under test.

For actual execution, use distinct empty directories outside the checkout (Windows: substitute your own temp paths):

    python3 research/shared/reproducibility/rep.py reproduce w02-wage-food --output /tmp/kvis-w02-rerun
    python3 research/shared/reproducibility/rep.py reproduce w04-current-atlas --output /tmp/kvis-w04-rerun

The wrapper requires complete pre-execution input/context checks, enforces `manifest['study_id']` and exact registered harness paths before creating output directories, runs only the explicitly registered native commands (no shell or arbitrary commands from a manifest), captures stdout/stderr, compares outputs, rechecks inputs, and compares `git status --porcelain=v1 -uall` before and after execution so unexpected writes inside the checkout fail `matched`. Each attempted native run writes receipt.json with exact command, UTC time, Python/runtime and stdlib hashes, Node version reported by the atlas on success, resolved contract and verifier SHA-256, pre/post input inventory, output file hashes, exit status when available and comparison errors. A receipt is a factual operator-run record, not independent certification. Preflight errors refuse execution without creating output directories; an interrupted or killed wrapper need not have a receipt. Nothing is written inside the checkout by the wrapper. Keep receipts/logs outside Git until an independent reviewer chooses a small, durable reproduction record.

Week 2 delegates execution to the original run.py reproduce, which also checks the retained draw-level accounting, quantiles, lifecycle and predictions. Shared verify is only integrity/metadata checking and does not replace the native verify. Week 4 compares its native stdout against the declared JSON projection and verifies its reported file SHA-256 against the preflight bytes. No browser execution or validation of student behavior.

Run the shared regression suite:

    python3 -m unittest discover -s tests/shared -p test_reproducibility.py -v

## Manifest contract v1.0

rep.py is the executable contract; atlas-pilot.json is the full example. pilots.json maps stable study IDs to paths. Native-byte adapter for the retained Week 2 manifest avoids duplicating its hashes, output inventory, lifecycle, metadata and prior predictions.

| Field | Meaning |
| --- | --- |
| schema_version, study_id, snapshot | Version, stable study identity and full Git revision |
| status, analysis_type, prior_results_known, gaps | Preserve source status and disclose retrospective work; no automatic promotion |
| runtime_reference | Original or reviewed runtime and dependency record, not the new receipt |
| randomness | RNG algorithm, event pairing semantics and explicit disjoint seed groups; one seed may generate many paired draws |
| counts | For each evaluation group, attempted = completed + failed + excluded; denominator <= completed; optional signed counts sum to denominator |
| metrics, accounting | Definitions, units, settlement/terminal interpretation and denominators |
| model, harness, files | Repository-relative paths; model and harness must be listed; each file has expected SHA-256 and/or exact Git blob and optional byte size |
| context | Role, repository-relative path, full commit and Git blob; protocol required, living documents checked at that revision |
| comparison | native-byte output paths with SHA-256, or json-fields expected projection and explicit optional absolute tolerances keyed by JSON pointer |

Pin Git blobs when a prior reviewed snapshot exists but the original raw-byte SHA-256 manifest was not retained; every new integrity report records actual SHA-256 and Git blob. Do not pretend a Git blob SHA-1 is a SHA-256 digest. File inventory must cover all loaded game/harness inputs as appropriate; source commit alone is not a file-integrity check. Coverage completeness, declared protocol chronology, interpretation of metrics, and scientific validity still require review.

The generic validate, check_integrity and compare functions can be reused for additional native adapters. New study execution commands require an explicit trusted-code registration, not arbitrary shell text in a JSON manifest. New manifests should include a reviewable small expected projection or retained output hashes; do not duplicate big result tables. JSON comparison is exact by default: array length/order and selected values must match, unselected object fields may differ. Numeric tolerances apply only at explicitly named paths, finite nonnegative absolute tolerances, no hidden default tolerance. Missing fields, unused tolerance paths, duplicate JSON keys, nonfinite numbers and boolean-versus-numeric substitution fail. This is not a universal JSON equality test; expected fields define what is compared. Large external datasets and dependency lockfiles can be pinned as files when locally available; archive retrieval and environment provisioning are not implemented.

## Pilot receipt, 2026-12-06

- **Week 2 direct model-level rerun (not the full native package command):** copied model text from connector at the baseline, checked actual Git blob d27d30fe900c9f812b42faa2ef2a9d938a1d2dc5 and SHA-256 b04123e4aeb1bc030df46f670d82bc12cbee03598656abb75ea4f18a8b9b6d56 against the existing manifest. Executed Python 3.13.5 on Linux, regenerated original model stdout and CSV via its lhs and dfood functions using the native package's CSV column order, LF and .17g serialization. 1,000 paired draws / 3,000 evaluations; positives mita 0, hired 34, mixed 0. Summary 2,826 bytes and draws 177,015 bytes, SHA-256 exactly match the retained manifest (summary 9c81ed34dee72c69b2e91551b506a602aa9a1aac52149d8aa6abba13c90f7aac; draws 0887d5874dcb71aa1e74ef8d887ef2eeefea7058ada51bd4e94fde29eb4c981b). This is useful cross-runtime agreement, not an independent reproduction of the complete native package or original environment. random.py SHA-256 39f53b25d84a27e1be0b9116d74497c9466d749660692a25a0d14687175a6db0; statistics.py 0f618d7c13e99f5289d5e2a20ba8b7340be27ab424f2bffb739ab3be291fe261.
- **Week 4 connector V8 run (initial baseline) and native Windows refresh:** loaded reviewed engine/model/policies, performed full named-seed traversal, oracle and policy evaluation; all 12,117 structural nodes, 56,511 blocked proposals, 5,416 settled histories and five 64-seed policy rows matched reviewed record. Training utility 103.65625, 17 entries; named oracle net 18/16/6. Regenerated expected paths and complete policy rows recorded in atlas-pilot.json. Initial 20 Git blob pins were recorded at `9da907aa`; before merge, `atlas-pilot.json` was refreshed to `c8c62d57` for the 8 evolved UI/page/theme blobs (`act-1.js`, `chapter.js`, `act-1..4.html`, `campaign.css`, `assets/theme.css`) with `campaign.js` and all `research/04/current-atlas/` blobs unchanged, and `rep.py verify w04-current-atlas` plus `rep.py reproduce w04-current-atlas` passed natively on Node v24.22.2 (`matched: true`).
- **Shared verifier:** initially nine Python unittest cases on Linux passed, expanded during pre-merge review to 12 unittest cases (including 14 planted metadata cases, raw input mutation, context mismatch vs missing commit, path escaping, comparison and duplicate JSON failures, `study_id`/harness pins, checkout write guard, and pure-Python synthetic native subprocess/receipt checks). All 12 pass natively without requiring `node` on `PATH`. No changes to either existing model, package, game, or research status.

Full native pilot verification/reproduction, floor guard and independent review still required before merge. Full checkout unavailable here because GitHub DNS resolution failed; connector access used for source and pins. Neither a clean integrity check nor matching selected outputs proves historical validity, full state-level equivalence or independent reproduction. Both source studies retain their exploratory status. No CI changes, no new hard-fail constraints or status upgrades.

REP-R01–R09 foundation implemented; next register additional studies only after pilot review and obtain independent rerun receipts (EVID-R11). Do not build an evidence-registry dependency into this tool.
