# PLAY-R01/R02 — Cognitive walkthrough and choice inventory

Status: expert source walkthrough, exploratory; no participant observations or browser claims. Baseline main 13c2724dc40be76684781272f6ae6db9a87848ce, engine blob a8f4f9a2f25789e59791d9628744274103e3dbae. Method inspired by [Desurvire et al., HEP](https://doi.org/10.1145/985921.986102), [Sweetser & Wyeth, GameFlow](https://doi.org/10.1145/1077246.1077253) and [PXI](https://doi.org/10.1016/j.ijhcs.2019.102370) (bibliographic/abstract discovery, not a validated rating or full-text review). For each task ask: will a novice know the goal, see the relevant action, connect action to consequence, and recognize progress? Findings below are hypotheses from source, not observed frequencies.

| ID | Task / source | Likely obstacle | Proposed change / acceptance |
|---|---|---|---|
| A01 | Act I pack, act-1.js show(2) | Reserve water looks optional; invalid pack explained only on confirmation | Explicit required label and live guard reasons; preserve intentional constraint-learning option and original confirmation guard |
| A02 | Taghaza loadout, chapter.js | Eight water nights and three slabs appear viable; purse threshold requires inference | Label intentional invalid examples, live engine eligibility; no hidden predicted heat |
| A03 | Agreements | Guide and takshif look like optional substitutes; seven nights cannot preserve fallback | Label both required and minimum; explain guard reasons as inputs change; keep distinct roles |
| A04 | All later scenes, opening/showScene | Repeated prose ledgers require recall, especially on retry | In-flow current committed state: day count, cash, salt, condition, attempts, last recorded water; explicit practice label and no event/seed leakage; preserve B1 geometry |
| A05 | Rendezvous | Water cost of waiting vs returning unclear | Show remaining water after each action, state wait infeasibility without forecasting event; retain engine checks |
| A06 | Market | Onward plan may appear available with no salt or cash; reserve confused with profit | Preview eligibility, cash available after reserve; retain full existing terminal accounting |
| A07 | Terminal/epilogue | Pre-sale status conflicts with final card | Hide live ledger; use original expedition card as sole terminal resource report |
| A08 | Seed selection | Presets disclose heat/rendezvous | Deferred PLAY-R06, no changed seed pool or reveal policy |
| A09 | Return navigation | Direct open/Back/refresh can lead to practice or a later state | Browser test gate; do not invent state, new storage or new navigation |
| A10 | Onboarding/readability | Dense dialogue, artwork and source notes may compete with controls on small screens | Browser task observation; do not infer scrolling/focus performance from static code |

## Choice inventory (PLAY-R02)

- Hard requirements: reserve water, load and contingency purse in Act I; 10+ water nights/contingency purse/capacity in Act II; both services, 8+ nights, funds and condition in Act III. Keep invalid examples explicitly marked, not rewarded. If observation shows confusion persists, test a second variant with requirements fixed and optional counterexamples in an explanation.
- Real alternatives: legal cargo/extra forage, 10 vs 12 nights and 0–2 slabs subject to capacity, emergency water vs safe cache return, 8 vs 10 nights and rest where feasible, wait vs retreat where safe, close vs retry, sale/hold/onward eligible route. Mandatory conditions are not extra strategic choices. Safe closure is not a failure.
- Automatic consequences: travel and rest-day batches, demand and heat realization, on-time arrival, recorded day progression. Never expose future draws through assistance.
- Expressive choices: narrative replies; do not count as economic action alternatives or claim persistent narrative effects.
- Initial water is untracked during stationary halt records, not necessarily zero; on return, last modeled travel water precedes narrated refill. Act I reports current packing plan, not the already simulated but not yet revealed Taghaza state.

Release gate: compare baseline vs A at 375/768/1440px, keyboard and pointer, light/dark, all early closures and Walata/epilogue/compare, direct later-page practice, Back and failed save. Check live plan changes leave committed values intact, no premature reveal, no overlap with B1 art; print only terminal card. Record actual observations in review. No user testing yet.
