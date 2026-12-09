# Issue 1 · Economic decisions across the four games

Draft proposal for review. Start with Week 4, then adapt each remaining game. This proposes a change to the end-only recording described in the [Portal submission design](portal-submission-flow.md). Before implementation, obtain owner agreement on the networked Student Mode and document its scope in the repository rules and the relevant game README.

## Decisions to record

| Week | Record the student's committed decisions | Record the context and outcome |
| --- | --- | --- |
| 1 · Silk Road | Route and destination, purchases and sales with quantities, currency exchanges, and spending on water, guides, and guards. | Location, posted price or exchange rate, cash and cargo changes, and travel-leg outcome. |
| 2 · Frost & Silver | Crew allocations across zones and any committed reallocation. | Harvest and phase, information visible at the time, allocation changes, frost outcome, harvest, and food per person. Preserve the existing teaching rules. |
| 3 · Monsoon Navigator | Vessel, departure timing, route, sailing or waiting, and accepted freight or trade. | Port, month, visible forecast, actual weather and hazards, cargo loaded and delivered, costs, and profit. Capture changes in the upstream game source where required. |
| 4 · The Salt-Road Apprentice | Packing, salt and water provisions, emergency water, guide and messenger plans, waiting or retreat, and settlement or onward commitment. | Cash, cargo, and water before and after the choice. Keep safe arrival, delivered cargo, and net cash return separate. A safe retreat is a valid ending. |

Record choices that commit resources, take on risk, or change the plan. Treat events such as frost or a missed rendezvous as context. Keep student reasoning separate as an optional reflection. Leave unavailable fields empty until the game can record them reliably.

## Shared record

Use versioned JSON with a server-issued run ID, game and rules version, start and finish times, completion status, and ordered decision events. Each event carries a sequence number, server receipt time, choice, relevant visible context, and resulting changes. Label any browser-reported active duration as an estimate. The server starts the run, validates each recorded choice in order against the game rules, and derives the final outcome from accepted decisions. The teacher's Results and Decisions views join by run ID.

The server binds the run to the authorized class assignment and initializes the resources and scenario using the pinned game rules. It owns the prices, random outcomes, visible options, and resulting balances. The browser sends the intended choice and step number. The server checks that choice against its current state and returns only the context visible at that step. It keeps future random outcomes private.

Record the accepted action and state transition together with one durable record per run and step. Identical retries return the recorded outcome. Reject changed choices for accepted steps and out-of-order actions. On timeout or refresh, let the authorized browser recover the last confirmed state and retry the pending step without applying it twice. If the service is unavailable, let the player retry or switch to a separate offline Practice Ledger. Practice records remain local and cannot be submitted as verified runs.

## Pilot and review

Start with the Week 4 emergency-water decision. Record what the student could see, whether they bought water or turned back, and the resulting balance. Test a purchase followed by a dropped response and refresh. Confirm that the server applies it once, restores the last confirmed state, and rejects a modified retry or browser-supplied balance. A run needs a valid ending before it can be submitted. Server records establish which actions the server accepted. Student identity and whether a person or a script made those choices are separate questions.

The final submission form, student identifiers, receipts, email retries, and operating budget belong to Issue 2.
