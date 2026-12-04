# The Salt-Road Apprentice (`projects/04`) — Design Note

**Status:** Pre-code design note (no playable `index.html` yet; hub card and `LICENSE.md` entry will be added when a playable build is ready). Consolidates [Issue #63](https://github.com/Azuromalachite/kvis-econ-games-2026/issues/63) and the pre-code UX review.

## Teaching question

> *How did provisioning, negotiated access, and market choice make a 1352 trans-Saharan crossing commercially viable?*

## Scope and historical framing (1352 CE)

- **First playable itinerary:** **Sijilmasa → Taghaza → Tisarahla (Gibb: *Tasarahla*) → Walata (Iwalatan)**, closing with a decision to **sell at Walata** or **continue toward Malli** (the exact location of Mali's capital is historically unresolved; see [`../../research/04/literature/source-register.md`](../../research/04/literature/source-register.md)).
- **Deferred extensions:** Timbuktu, the Bure goldfields, and a northbound return loop require separate research and are out of scope for the first playable release.
- **Fiction vs. source boundary:** The apprentice persona (*Tariq*), mentor (*Idris*), and illness framing are fictional teaching devices and must be labeled as such. Earlier eleventh-century Ghana duties (al-Bakri), Tadmekka gold-refining archaeology, and Mansa Musa's 1324 Cairo pilgrimage (al-Umari) may appear only as dated comparison panels—never merged into 1352 Mali rules.
- **Explicitly dropped from the submitted prototype:** 1335 Timbuktu–Bure loop, equal-weight salt-for-gold parity, mandatory silent barter, uniform escort tolls, an unsupported `20%` tariff, and remote Tailwind/unverified image links.

## Core mechanical baseline (built in from day one)

1. **Keyed random draws:** Seeded/keyed event streams so different student strategies face the exact same desert and rendezvous draws.
2. **Human water reserves separate from camel condition (vigor):**
   - Count containers, water, salt slabs, and forage inside camel payload capacity.
   - Distinguish watering at a well from carrying reserve water.
   - Pushing camels at full load/pace without rest degrades camel vigor; pacing or resting preserves them.
3. **Scaling costs:** Water consumption, forage, and fees scale explicitly with camels, people, and days.
4. **Funded-departure guard & contingency choices:** Block any departure that cannot fund its water and fees; allow students to respond to unreliable supply by resupplying, shedding cargo, or turning back.
5. **Negotiated access & advance rendezvous:** On the Tisarahla–Walata leg, players hire a Massufa guide, dispatch a `100`-mithqal *takshif* advance messenger, and plan backup for a missed or delayed water rendezvous. Explain how negotiated access, reputation, and advance arrangements sustain a stateless desert crossing using plain static HTML/JS interactions.
6. **Load-dependent sale prices & one terminal rule:** Sale prices at Walata/Malli decline with the number of salt loads sold per visit (anchored qualitatively to Ibn Battuta's `8–10` vs. `20–30`/`40` mithqal range, with the slope labeled as a simulation assumption). State one clear end-of-campaign settlement rule for unsold cargo and unpaid fees.
7. **State-driven UI:** All displays, meters, and reports read structured game state directly—never by scraping log text.

## UX and debrief direction

- **Anti-gamification editorial UI (`assets/theme.css`):** Calm parchment/ink folio styling and quiet meters rather than RPG gold-glow, emojis, or arcade alerts.
- **Day-by-day Crossing Mosaic:** A ~60-cell daily strip (reflecting ~25 days to Taghaza, 10 days there, and the crossing via Tisarahla to Iwalatan in two months) shaded by human water reserve and camel vigor so desert duration and rendezvous delays are immediately legible.
- **Inline 1-line source-vs-assumption notes:** Inside each decision card, include one concise line separating Ibn Battuta's documented figures from simulation parameters rather than burying sources in a footer.
- **Three quiet milestone pauses:** Pause briefly at **Taghaza**, **Tisarahla**, and **Walata** for one source-anchored reflection prompt (including Taghaza's enslaved salt-mining labor, treated matter-of-factly rather than as spectacle); save each student line for the debrief.
- **Printable Expedition Card:** Report **safe arrival, delivered cargo, and net return separately** (no single composite "Merchant's Seal" score), paired with the Crossing Mosaic, the three pause notes, and the source-vs-assumption key.

## Pre-code gates

1. Complete and review [`../../research/04/literature/source-register.md`](../../research/04/literature/source-register.md), resolving copyright/reuse terms for translations and visual assets (Gibb 1929 copyright status, BnF non-commercial terms, and concept-map provenance).
2. Write a pre-registration in `research/04/pre-registrations/` before running the first strategy sweep.
3. Build `tests/04/` checks covering keyed-draw determinism, container-inclusive capacity, human vs. camel provisioning, successful and missed water rendezvous, turnback, funded-departure guard, load-dependent sale repricing, and settlement before publishing `projects/04/index.html`.
