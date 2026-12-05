# Salt Road — Decision Atlas

**Status:** Research-only interactive prototype, awaiting independent review. Open [index.html](index.html) from a checkout (or a static HTTP server). No dependencies, network requests or student records; the explorer does not use session storage or change the game. It depends on the expanded four-act campaign in PR #71, initially inspected at `b573f2d2a947b947eed0322930d546724f63d420`.

## Scope and controls

Expand a node to reveal its children; select its label to inspect its path and ledger. Toggle blocked proposals, reset the tree, or jump to the matched financing node. Nodes distinguish settings, choices, mandatory/automatic transitions, blocked proposals and terminal outcomes. The selected path is marked as well as the selected node. Blocked proposals show the guard and the unchanged parent ledger; choose a sibling to revise. Apprenticeship candidates also show planned payload and purse. Early water is untracked, not zero. The inspector intentionally reveals the scenario event and is not intended as a student-facing hint system.

The model enumerates successful Act I loadouts and rejected alternatives; Act II water/salt proposals, emergency purchase and safe cache return; Act III guide, messenger, water and rest choices, waiting, retreat, repeated paid attempts and safe closure; and Act IV open sales, contract honor/release, local closure and onward funding. The Malli branch is a prospective investment decision, not realized proceeds. Same-seed comparison changes only the agreement, replays the selected action prefix, and stops at the first blocked or unavailable action. Contract-specific sale decisions are not identical actions, so the comparison stops at Walata arrival rather than inventing a substitute policy.

Dialogue alternatives are grouped because they do not change the economic transition; free-text reflections, rejected-proposal revision loops, practice/direct entry, browser reload and new campaigns are excluded. The explorer unfolds repeated paid attempts rather than imposing an arbitrary retry limit; positive costs bound the number of valid attempts in this model. Automatic arrivals are represented as explicit nodes for inspection. The tree retains distinct histories rather than merging economically equivalent states. Its paths are not probabilities, unique economic states or independent observations.

## Source of truth and drift control

`model.js` invokes the checked-out [campaign engine](../act-1/campaign.js) directly, cloning each parent state before mutation. It never saves campaign data. Act I's loadout guard is currently inline in [act-1.html.txt](../act-1/act-1.html.txt); the small adapter mirrors it. UI-level menus and guards (including allowable proposal values and the timing of terminal settlement) are represented in the explorer. Recheck them against [chapter.js](../act-1/chapter.js) whenever the campaign changes. The regression check compares every Act I proposal with the actual inline evaluator and checks branch and settlement invariants. See [tests/04](../../../tests/04/README.md).

The node counts on the pinned expanded campaign are 30,625 total, 20,317 rejected proposals, 6,925 internal nodes and 3,383 accepted terminal paths. No explored nonterminal node lacks a feasible continuation. Of the terminal paths, 2,130 settle at Walata, 580 reserve onward funds, 653 close at Tisarahla, and 20 return to the cache. Counts include distinct sequences and settlement variants; do not compare raw terminal counts by agreement as arrival rates.

These are deterministic structural checks, not a strategy sweep or a historical inference. Browser rendering and keyboard/mobile checks still require a live browser pass before approval.

## Decision-quality analysis (TREE-07, 09–14, 16)

The analytical view and downstream inspector use a single bottom-up traversal in [analysis.js](analysis.js). The tree remains an unfolded path tree: equivalence classes are measured, not merged in the displayed graph.

- **TREE-07 / TREE-10:** text-labelled color modes for arrival reachability, best local net cash, Pareto status and arrival-critical choices. A state is arrival-reachable if any accepted continuation reaches Walata; positive cash counts require net cash > 0 at an arrival settlement (including onward commitments, without future proceeds).
- **TREE-09A:** conservative behavioral equivalence classes require identical scenario, agreement, stage, economic ledger (including time, condition, cargo, obligations, attempts and event), market selection and recursively identical labeled successors, including rejected proposals and reasons. This is not minimal bisimulation; differing reported time or agreement may prevent otherwise equivalent future actions from merging. Blocked proposals are excluded from the class counts. Terminal vector equivalence uses the six objectives below, scoped by scenario, agreement and terminal goal.
- **TREE-09B:** maximize net cash, delivered cargo, unsold cargo, camel condition, negative elapsed days and available cash. Compare only within the same scenario and terminal goal (local settlement, each onward route, cache return or Tisarahla closure separately). Global terminal frontiers also hold agreement fixed. A sibling dominates another if its attainable frontier weakly covers every vector of the other's frontier and the reverse coverage fails. Compare agreements at the financing choice deliberately; do not pool scenarios. No scalar utility or historical value for unsold salt is assumed.
- **TREE-11:** count accepted choice nodes with a binary arrival or positive-net-arrival flip between alternatives, and best local cash spread conditional on at least two alternatives allowing local settlement. These are structural, perfect-foresight measures; no probability weighting.
- **TREE-12:** group engine guard messages; a blocked proposal can violate multiple guards. Counts measure the enumerator's proposal menu, not how often students make errors.
- **TREE-13:** normalize arrival/early-ending action sequences by removing only the financing choice. Compare both feasible, independent-only and advance-only sets, with a separate salt-carrying arrival comparison. First-block counts combine arrival and early-ending sequences. Contract-specific settlement branches excluded. Counts are exact histories, not distinct policy functions.
- **TREE-14:** maximize net cash among local Walata settlements for each fixed scenario and agreement. The inspector links to a witness and reports tie counts. Perfect knowledge of future events is assumed; no recommendation for a player with limited information. Malli commitments are excluded.
- **TREE-16:** game-balance interpretation belongs in the PR discussion, not the game rules. No changes to the actual game.

### Exploratory snapshot (expanded campaign b573f2d)

| Metric | Value |
| --- | ---: |
| Accepted nodes (internal + terminal) | 10,308 |
| Conservative behavioral classes | 6,797 |
| Classes with multiple histories | 1,975 |
| Histories beyond one per class | 3,511 |
| Distinct terminal goal/objective vectors, scoped by scenario and agreement | 2,246 |
| Terminal histories on scoped Pareto frontiers | 210 |
| Internal path nodes with no arrival continuation | 429 |
| Arrival terminal histories with positive net cash | 159 |

| Matched premarket sequences | Both | Independent only | Advance only |
| --- | ---: | ---: | ---: |
| Walata arrival | 232 | 172 | 530 |
| Walata arrival with salt | 232 | 0 | 530 |
| Early closure | 253 | 140 | 27 |

| Best local net cash (trial coins) | Independent | Advance |
| --- | ---: | ---: |
| Cedar | 16 | 17 |
| Flint | -5 | 7 |
| Copper | 24 | 20 |

These are exploratory outputs from the checked-out deterministic engine, not independently reproduced results. The summary is recomputed in the browser rather than loaded from a stale exported dataset. Run both checks in [tests/04](../../../tests/04/README.md) to reproduce the counts. TREE-15 (information-constrained robust policy optimization) is outside this package.
