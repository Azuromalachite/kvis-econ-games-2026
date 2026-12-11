# Twelve Months at the Bank

## Decision

Propose an optional monetary-policy teaching trial. Leave the curriculum week unassigned. Start by linking to the upstream game and use a classroom debrief. A KVIS practice adaptation and an assessed Portal integration are separate decisions, gated below.

**Teaching question.** When should a central bank tighten if inflation is high today and earlier rate increases have yet to take full effect?

Run two strategies under the same starting conditions. For controlled comparisons, use one pinned 12-meeting configuration, rules revision and starting scenario. If the hosted version cannot reliably reproduce those conditions, use it for individual exploration and supply two prepared runs for comparison. Present inflation, unemployment and expectations as simulation outputs. Ask students to identify a choice, the evidence visible at that meeting, and a later change they can relate to the choice. Grade the explanation separately from the outcome. An unsuccessful run can still be a valid completion.

## Adoption paths

| Path | What it proves | Gate |
| --- | --- | --- |
| Linked teaching trial | Students can explain policy lags and trade-offs | Teacher reviews sample exit tickets against the three criteria above before committing to an adaptation |
| KVIS practice adaptation | The game works with a KVIS interface, a controlled scenario and local resume | Pin upstream code, preserve the MIT notice, review asset terms individually and create original KVIS visuals. Persist a versioned, game-only snapshot. If an older save cannot be safely restored, explain the mismatch and offer a new run. |
| Assessed Student Mode | Accepted actions can be recovered and submitted through Portal | Maintainers agree to the networked mode. A synthetic end-to-end pilot passes the checks below. Keep live Portal use on hold until separately authorized. |

## Assessed game contract

1. **Start and bind.** The teacher's weekly code authorizes the class assignment without school sign-in. The backend issues a run ID and a separate private resume credential. It pins the rules version and scenario configuration. The code does not verify the player's identity.
2. **Record under #123.** Before building the adapter, enumerate every committed action and stage in the pinned rules. Use the engine action and step as the recording unit, including a guidance action where the rules accept one. Leave animations, previews and uncommitted choices out. The server exposes the information and options visible at that step, validates the action and persists the accepted action and resulting state together. Keep unrevealed shocks and server state private. Record the meeting number, visible economic indicators, action and resulting changes. Pin the same rules revision throughout recovery.
3. **Recover play.** Refresh restores the last server-confirmed state using the authorization bound to the run. An identical retry returns the committed result. Changed or out-of-order retries cannot alter the run. If the service is unavailable, offer retry or a separate local practice run. Local saves remain practice records.
4. **Submit under #124.** At any valid ending, open the Portal form immediately and hand off only an authorized run reference. Portal collects student details and the exit ticket. The backend derives the outcome from the accepted record and applies the current deadline for a new save. Portal displays one receipt after the commit and sends the optional confirmation email independently. An authorized retry after closing recovers the original minimal receipt. The teacher can extend or reopen the assignment. Teacher Results and Decisions link by run ID.

**Multiple tabs and restart.** A restart creates a new run ID. If two tabs submit different choices for the same step, persist only the first valid action and have the other tab reload the confirmed state. Apply the same one-record rule to simultaneous final submissions for the same assignment and run. Keep student identifiers and exit-ticket text out of the game, handoff URLs and logs.

## Acceptance checks before assessed use

| Challenge | Pass condition |
| --- | --- |
| Rules drift | For fixed scenarios and a scripted sequence of valid actions, the pinned model and server adapter agree at every step, including the final outcome |
| Lost response mid-meeting | Drop the response after a committed action, refresh, and recover that stage with exactly one accepted event. An altered retry cannot replace it. |
| Concurrent tabs and restart | Submit conflicting choices from two tabs at the same step and verify that both can recover the same committed state. Restart obtains a new run ID. |
| Alternate endings | A successful run and an unsuccessful valid ending can submit. An unfinished run, a local practice save and a run for the wrong assignment cannot submit. |
| Deadline and receipts | Change the teacher's deadline and confirm the server applies it to new saves. Drop the response after a save, close the assignment, and recover one receipt with the authorized credential. Email failure leaves the result available. |
| Shared browser | Starting a new run or clearing the Portal form removes access to the previous student's identifying draft and recovery state. |
| Teacher review | Results and ordered Decisions match the same run ID. The exit ticket supports the rubric independently of the simulation outcome. |

## Source notes

- [Upstream monetary-policy game](https://github.com/HKUDS/Game-Anything/tree/main/games/monetary) · [Browser entry point](https://github.com/HKUDS/Game-Anything/blob/main/games/monetary/game/main.js) · [Rules](https://github.com/HKUDS/Game-Anything/blob/main/games/monetary/game/rules.js) · [Snapshot and restore kernel](https://github.com/HKUDS/Game-Anything/blob/main/games/monetary/game/ga-kernel.js)
- [MIT license](https://github.com/HKUDS/Game-Anything/blob/main/LICENSE) · [Asset provenance](https://github.com/HKUDS/Game-Anything/blob/main/games/monetary/design/art.md)
- [PR #123 · Shared economic play records](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/123) · [PR #124 · Direct submission and receipts](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/124)

The repository's current static game rules remain in force. Any assessed network mode requires an explicit maintainer decision and documented scope before implementation.
