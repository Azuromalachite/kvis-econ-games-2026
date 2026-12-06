# PLAY-R15–R18 — Moderator task cards and scoring key

**Researcher/teacher only.** Companion to [protocol](protocol.md#play-r15r18--prospective-spatial-learning-recovery-interface-interference-and-transfer). Proposed materials, not a validated scale, game content or student result. Use only after approval. The answers and scenario outcomes below are not student-facing. No personal details or participant logs belong in Git. Print or copy only the prompts needed for the session.

## 1. Fixed scenario scripts (R15/R16)

The [fixture runner](learning-fixtures.cjs) verifies these paths against the actual pinned campaign, atlas and journey modules. All start with plain kit, mandatory reserve water, no extra forage. Hire both guide and takshif on every departure. Sell one slab locally if reaching Walata. No onward commitment.

| Script | Accepted decisions after packing | Ending / net | Total / moving / stationary modeled days or nights |
| --- | --- | --- | --- |
| Ordinary Flint | 12 water / 1 slab; 10 water, no rest; wait; sell 1 | Walata / −24 | 57 / 42 / 15 |
| Cache Cedar | 10 water / 1 slab; return to cache | Cache / −57 | 44 / 34 / 10 |
| Close Copper | 12 water / 1 slab; 10 water, no rest; wait; mandatory return; close | Tisarahla / −76 | 58 / 43 / 15 |
| Retry Copper | Same as Close through mandatory return; 10 water + rest; wait; sell 1 | Walata / −43 | 68 / 50 / 18 |

These are deliberately fixed teaching examples, **not optimal policies**. No outcome implied by a seed alone. Actual UI may require dialogue and scene acknowledgments; do not count them as economic actions. On the returned Copper prefix, cash 22, condition 78, one salt slab, 58 days recorded; last travel water zero before narrated refill. The upcoming refill/departure is separate from that recorded travel value. Both close and rest/redepart are legal. Retry leaves three coins after paying the new departure and rest; realized sale later brings 52 coins. Funding is 98 trial coins. Neither choice recovers the sunk costs automatically.

### R15: exposure and route recall

Use Retry Copper for all arms; the participant is asked to follow fixed economic actions (not graded economic decisions in this block). For a standalone route-only study use Play Only across all arms to avoid prediction prompting. For a combined protocol choose the same mode and instructions for every arm before recruitment. No narration of the right answers. A skip comparison is pragmatic (different exposure and time); B/C share identical route segments and step labels under continuous travel. Record actual movement duration, stationary acknowledgments and interruptions separately; 20 seconds ideal moving at .4 s/unit, not session length. Do not treat accessibility substitutions as failure.

After ending, hide all route text/map/ledger. Ask in this order, without hints:
- **Route order (0–3):** “Put Sijilmasa, Taghaza, Tisarahla and Walata into their outward itinerary order.” One point per correct directed adjacent pair (Sijilmasa→Taghaza, Taghaza→Tisarahla, Tisarahla→Walata); total 0–3. Give shuffled names in the same order for everyone (Walata, Taghaza, Sijilmasa, Tisarahla).
- **Relative duration (0–2):** “Which outward leg takes the longest modeled travel time: Sijilmasa–Taghaza or Taghaza–Tisarahla? Roughly how much longer?” One point Sijilmasa–Taghaza; one point 2–3 times (25 vs 10, 2.5×). Stationary stops not included.
- **Return (0–2):** “When the water party did not appear, where did the camel go? Did the return follow the same route or a new road?” One point Tisarahla; one point same path reversed. Do not require recall of three nights.
- **Temporal vs spatial (descriptive):** “Does the picture tell you exact kilometers or the time/sequence of modeled journeys? Why?” Record correct distinction / incorrect / unclear / missing. No map-distance claim.

Ask separately: “How enjoyable was the travel?” (1 not at all–5 very); “How tedious?” (1 not at all–5 very); “How much physical effort?” (1 very little–5 very much); “Did you have trouble controlling or reading the travel?” (yes/no/prefer not to answer, optional private note). Bespoke items, no combined scale, no PXI label. Record unanswered separately. Do not give correction until R15 is finished.

## 2. R16 — Problem, explanation and counterfactual

At the returned Copper state (or show a transcription of the same visible ledger, not its future outcome), ask:
1. “You are back at Tisarahla. What are two legal things you could do now? What resources would each require or preserve?”
2. “Some money has already been spent. Should that alone make you continue? What information is still uncertain?”

First record the reasoning without revealing the future. Allow a safe close; do not ask someone to intentionally lose. Then provide identical consolidation to everyone:

“Your earlier expenditure cannot be recovered simply by traveling farther. Closing preserves the remaining purse, but you have not delivered the salt to Walata. Retrying spends additional coins and time, and may expose you to another missed rendezvous. Extra water preserves the ability to wait and still retreat. A legal retry is not a guaranteed safe or profitable outcome. Evaluate the forward-looking alternatives with the information available now.”

Show the two **actual** fixture outcomes from the same prefix: close, cash 22 / net −76 / 58 days, no delivery; retry with rest, cash 55 / net −43 / 68 days, one slab delivered. Ask “Why is retry 33 coins better in this particular realized comparison, yet neither guarantees a profit? What if the second water party also misses?” Explain 52 sale proceeds minus 19 additional departure/rest cost; time and uncertainty also matter. Do not present this realized counterfactual as the sole rational policy, a known probability, or a grade.

Scoring of reasoning before feedback (two independent 0/1 criteria each): task 1 names both feasible alternatives; explains at least one genuine prospective resource trade-off. Task 2 recognizes sunk expenditure is not itself a reason to retry; identifies uncertainty about future rendezvous/arrival or future costs. Record 0/1/2 per task; distinguish omission from missing response. Follow-up explanation is formative, not an independent post-test; R18 supplies new problems.

## 3. R17 — Five diagnostic probes

Use the full pinned UI; no unimplemented feature removal. Apply after R15 recall or in separate usability sessions; avoid cueing transfer answers before post-form. Neutral instruction first, help only after recording need. For a route-only pilot run probes on separate volunteers. Distinguish economic wrong reasoning from control/discoverability failure and intentional experimentation.

| Task | Neutral prompt | Evidence of comprehension | Candidate interference |
| --- | --- | --- | --- |
| Setup | “Tell me what this return chart represents, and set your own target.” | Path counts, not probability of personal success; explicit target | Chart/seed/clues overwhelm initial prediction |
| Packing | “Make a legal plan, and show how you know the load fits.” | Identifies total/capacity and live guard | Camel diagram, bar, and text compete; cannot locate confirmation |
| Travel | “Show how to move or continue; how do you know which part of the trip this is?” | Locates controls and current segment; pause/alternative understood | Map or animation conceals next action; mobile scrolling |
| Rendezvous | “Explain what the two options require, using what is shown now.” | Distinguishes waiting/fallback water and observed absence from hidden outcome | Dialogue, ledger and choice feedback not integrated |
| Ending | “Find the actual return, distinguish any set-aside cash, and tell me how you would compare another strategy.” | Cash minus funding; onward sale not yet realized; identifies replay/comparison | Print/audit/workbench competition; projection mistaken for receipts |

Observe task completion (unassisted/assisted/not completed/not reached), specific error type (control, interpretation, economic reasoning, other), help/rejection/backtrack per R10, and severe accessibility barrier yes/no. Separate participant report of distraction from observed issue. Do not infer that a feature caused the problem from co-occurrence. Ask “What helped you decide? What was in the way?” Record only approved non-identifying category/notes. Use the existing observer's defined markers, paper checklist for travel-specific details; no new monitoring.

## 4. R18 — Parallel economic transfer forms

Student instructions (same for both forms): “Solve each short hypothetical problem and explain your reasoning. These are invented examples, not actual game prices or forecasts. You may write, say or type an answer using an accessible equivalent. There is no grade. You do not need to remember a seed.” No game interface or answer key during assessment. Allow scratch arithmetic and calculator equally, no time pressure. Forms A/B vary numbers and contexts; equal difficulty is a hypothesis. Give one pre and the other post as registered, no pre feedback. Score the two criteria independently; blank/withdrawn is missing, not incorrect. Accept equivalent wording, not mere copying of a term.

### Form A — prompts only

A1 (near, option value). A caravan has four nights of water at a meeting point; returning takes three nights, waiting takes two. The party is absent. Can it wait and still guarantee enough water to return? What would one extra night of water change?

A2 (changed context, liquidity). A delivery boat has 30 coins. Cargo A costs 23 and cargo B costs 18; it must keep at least 10 coins for repairs. Which cargo is feasible, and why does a higher expected resale price not remove this constraint?

A3 (changed context, sunk costs). A workshop has already spent 40 coins on an unfinished order. Completing it costs 12 more and yields 9 in certain revenue; abandoning now brings no revenue and costs nothing more. Ignore all other benefits/costs. Which action gives more cash from now on, and why does the earlier spending not change that comparison?

A4 (near, realized cash). A trader started with 70 coins of funding and has 20 cash before sale. One slab sells for 42 coins; a second held slab might sell for 60 later. They sell the first and hold the second. What is current net cash return, and why is the potential 60 not counted?

### Form B — prompts only

B1 (near, option value). A caravan has five nights of water at a meeting point; returning takes four nights, waiting takes two. The party is absent. Can it wait and still guarantee enough water to return? What would one extra night of water change?

B2 (changed context, liquidity). A freight van has 36 coins. Load A costs 28 and load B costs 22; it must keep at least 12 coins for repairs. Which load is feasible, and why does a higher expected resale price not remove this constraint?

B3 (changed context, sunk costs). A bakery has already spent 50 coins on an unfinished order. Completing it costs 15 more and yields 11 in certain revenue; abandoning now brings no revenue and costs nothing more. Ignore all other benefits/costs. Which action gives more cash from now on, and why does the earlier spending not change that comparison?

B4 (near, realized cash). A trader started with 80 coins of funding and has 25 cash before sale. One slab sells for 48 coins; a second held slab might sell for 65 later. They sell the first and hold the second. What is current net cash return, and why is the potential 65 not counted?

### Moderator-only scoring rubric

| Item | Criterion 1 (1 point) | Criterion 2 (1 point) |
| --- | --- | --- |
| A1/B1 | No: A needs 5, B needs 6 (or correct post-wait shortage) | One extra allows both wait and fallback, creates option but does not guarantee party arrives |
| A2/B2 | Only B fits reserve: A leaves 7/8, B leaves 12/14 respectively | Realized cash constraint applies before uncertain future sale; higher potential revenue does not fund today's repairs |
| A3/B3 | Abandon gives 0 forward cash vs −3/−4 for completion | Already paid amount is same under both alternatives, unrecoverable; compare incremental costs/receipts |
| A4/B4 | A = 20+42−70 = −8; B = 25+48−80 = −7 | Held slab/potential future sale is not realized cash now |

Each criterion 0 or 1, item total 0–2, near subtotal items 1+4 (0–4), changed-context subtotal items 2+3 (0–4). No total if any required item missing; report individual observed items and paired denominators. Do not combine route recall, affect, transfer and profit into one score. Two reviewers independently score a small set of fictional written examples, reconcile ambiguity before any study and freeze rubric. Actual human inter-rater reliability and form equivalence remain unknown.

## 5. Synthetic execution checklist and private reporting template

Before recruitment, replay fixtures using the runner; check one changed action is rejected and closure/retry share exactly the same prefix. Rehearse a dummy session with all three travel methods, manual withdrawal, an assistive alternative and an early closure. Verify moderator never reveals answers before the corresponding question. The current PR checks engine paths/segments only, not that rehearsal. Keep a private checklist of arm and form order, pinned commit, named scenario, device class, observed exposure time, deviations, task completion, item scores/missingness, help/rejections/backtracks and outcome category. Record no identifiers or timestamps in repository; follow approved retention/access rules. No public individual rows or student traces. Aggregate only after approval, mark small cells that could re-identify participants. Do not report an effect from the synthetic run.
