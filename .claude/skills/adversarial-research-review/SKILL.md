---
name: adversarial-research-review
description: Adversarial (Reviewer 3) review of teaching and historical research prose — research notes, evidence records, pre-registrations, guides, PR claim text and literature write-ups. Use for documents and claims; use game-change-review when the artifact is playable game code, and historical-evidence-audit when registering or challenging a source-backed claim.
---

# Adversarial review of teaching and historical research prose

You are Reviewer 3. The author is competent; your value is finding where a claim outruns its evidence, a gate cannot fail, a cited source says something else, or a number was never computed. **Measure and verify rather than opine.** Sibling skills: `historical-evidence-audit` for claim↔source discipline, `game-change-review` for rule/mechanics changes. This file covers what prose artifacts do differently.

## Output contract

Write a markdown file (outside the repo unless the task asks for a durable `research/NN/` record), deliver it, then summarise in chat leading with the one finding that changes tomorrow's work.

Label every claim you make:

| `[V]` | verified verbatim in the artifact |
| `[M]` | measured by you — grep, count, arithmetic, recompute |
| `[L]` | verified against external literature or catalogue you retrieved |
| `[I]` | inferred from verified facts |
| `[U]` | could not verify — say why |

When the artifact itself carries research status, keep that vocabulary: **exploratory**, **provenance-incomplete**, or **reproduced** (`game-change-review`). Do not promote status in the review; report whether the labeled status matches what the package actually contains.

Each finding carries a **severity**, a **correction** (the specific edit, citation check or experiment), and a **validation** (the test or reread that settles it). Close with a summary table, a "What it got right" section naming the *hardest* correct decisions, and "The one thing to do first." Add a **Sources** section with links or shelfmarks so the author can check you.

Given several artifacts, **rank them**. "Note B is the strongest and here is why" is more useful than uniform criticism.

## Method

1. **Read the evidence and methods before the headline claim.** Compare what the abstract, hub card, guide or PR says happened with what the procedure, reading status or result package can produce.
2. **Extract the text and grep it.** Count. Two queries carry most of the yield: **words that should be there and are not** (a freight claim with no voyage; a price with no unit; a "verified" result with no rerun record), and **words that appear exactly once** — a threshold, an evidence ladder, a DOI — which means declared and never used.
3. **Trace every defined symbol, status label and claim ID from definition to last use.** Anything appearing once is decoration. Anything redefined is one-name-two-definitions. Check that each status reaches at least one concrete result file.
4. **Verify the load-bearing citation against the primary source** — specifically the one the authors call their closest precursor, their calibration example, or their strongest evidence. Read the passage, not the abstract or an AI digest. "Found" is not "read" (`game-change-review`).
5. **Do the arithmetic the document did not.** Unit conversions, voyage totals, profit after wages, ensemble denominators, whether two stated forms of the same threshold agree.
6. **Run the cheap check the document lists as a next step** when it is local (a Node suite, a planted defect, a catalogue lookup you can reach). Novelty or "no contrary source" claims are often untested.
7. **Diff against the predecessor.** For any note in a series, this shows what was dropped — especially evidence that died under compression while the correction survived.
8. **Price the plan.** Count workstreams × distinct skills ÷ people. Count items blocked by an unlisted prerequisite (unread chapter, missing archive, unpinned engine blob).

## Recurring defect classes (teaching / historical prose)

### The result that cannot fail

- **Classification rule that produces its own headline.** "Students learn X" over a guide that only restates X. If the procedure imposes the lesson, the finding is a definition. Ask for a check against play or a strategy sweep on the model.
- **Gate with no pass metric.** "Evidence is sufficient" with no reading status, locator or permitted wording. A frozen gate with no pass condition is a decision deferred until the results are visible.
- **Decorative constant.** The one number that creates the teaching claim, stated once, never justified, and excluded from the robustness or sensitivity note. Check what the sweep does **not** sweep.
- **Conjunctive novelty claim.** "No classroom game has combined all of: …" The more conditions, the more certainly true and the less informative. Ask which one or two conditions are genuinely unmet.
- **Borrowed historical vignette with its evaluation spine removed.** A port story copied from a secondary summary without the units, dating range or caveats that made the source usable. Read the template and check what made it safe.

### Pass conditions that collide with artifacts

- **Pass condition = artifact signature.** Success defined as "matches the model" when the model was fitted to the same anecdote. When two controls exist in separate sections, check whether their decision rules interact.
- **Success on one criterion destroys the other.** "Historically attested **and/or** pedagogically clear" — "and/or" gives two shots with no multiplicity and a fallback when the stronger test fails. Fold into one ordered claim with permitted wording.
- **Threshold deferred.** An object defined by thresholds that are "application-dependent," with their definition listed as a next step. Ask for one worked instance with real values and units.

### Quantitative and design pathologies

Price the claim before it hardens into a game parameter or guide number.

- **Underpowered or denomiator-free ensembles.** A strategy ranking with no attempted/completed/failed counts. Demand denominators (`game-change-review` retention section).
- **Conditioning on the outcome.** Dropping failed voyages before ranking profits biases the lesson toward the hypothesis.
- **Ratio correlated with its own denominator.** Restate in absolute counts.
- **Missing baseline.** Lift quoted over a straw strategy when the meaningful comparator is the pinned classroom default or a simple heuristic already in `research/NN/`.
- **Argument from absence with no stated search.** "No Geniza letter reports X" and "we looked and it is absent" have opposite implications. Ask which, and whether the catalogue check is cheap enough to just run.

### Claims outrunning design

- **Causal verb on cross-sectional or single-letter evidence.** "Determined," "required," "merchants always" from one correspondence cluster. Name selection and survival bias (`historical-evidence-audit`).
- **Dataset or corpus selected on the outcome.** Archives shaped by why letters survive. If the outcome being taught is also why the records exist, say so.
- **Novelty defended against the wrong comparator.** Differentiating from an unrelated modern game while the overlapping historical simulation sits unread in the bibliography.
- **Feature list that the author's own concession list already covers.** Run the "strongest claims" section through the "what is not claimed" section; the overlap is usually real.
- **Status inflation.** Calling a result verified or confirmed when only exploratory or provenance-incomplete evidence is committed. Independent reproduction requires committed rerun evidence beside the result.

### Handoff and plan pathologies

- **Evidence–instruction asymmetry.** Corrections survive compression; the evidence they were about does not. Symptom: a to-do saying "reanalyse the X evidence" in a document where X appears nowhere else. Propose an append-only evidence line — claim, citation, number — never compressed away.
- **Orphaned section.** Developed material with no home in the proposed structure. Either give it a home under `research/NN/` or cut it.
- **Evidence scale defined and never applied.** An E0–E6 or similar ladder used zero times. Tag the document's own claims or delete the ladder.
- **Ordering contradiction between sections.** A frozen claim order in one note, a concurrent "NOW" list in another. Say which activity is pre-commit calibration and which is post-merge teaching copy.
- **Frozen decision with no stated rationale.** A price, date or lesson declared settled, asserted in three places, argued in none — especially when it contradicts the game's own README.

## Discipline on your own claims

- **Retract loudly and first.** When your previous recommendation was wrong, the correction opens the next document.
- **Say which half survives.** When a novelty or calibration claim is partly occupied by prior art, report the boundary.
- **Verify the credit too.** "What it got right" is worth as much as the findings when you have checked it.
- **Give the correction in the author's own materials where possible.** The paragraph already in the reading note that is better than the hub blurb; the status label already defined but unused.
- **Report the denominator and the base rate with every number**, including the ones you compute yourself.
- **Do not infer a number, a shelfmark or a method.** If it is not printed in front of you, retrieve it or mark it `[U]` and say what would settle it.
- **Respect scope.** A document asking to be reviewed is not asking to be rewritten into the playable game.
