# The Salt-Road Apprentice (`projects/04`) — Design Note

**Status:** Reconciled design contract for the four-act playable build (hub card and `LICENSE.md` entry added alongside `projects/04/index.html`). Consolidates [Issue #63](https://github.com/Azuromalachite/kvis-econ-games-2026/issues/63), the merged baseline (#67), and the EGM review of PR #70.

## Teaching question

> *How did provisioning, negotiated access, and market choice make a 1352 trans-Saharan crossing commercially viable?*

## Scope and historical framing (1352 CE)

- **First playable itinerary (4 acts + prologue):** **Sijilmasa (Act I) → Taghaza (Act II) → Tisarahla (Gibb: *Tasarahla*, Act III) → Walata / Iwalatan (Act IV)**, closing with a decision to **sell at Walata** or **commit onward toward Malli** (the exact location of Mali's capital is historically unresolved; see [`../../research/04/literature/source-register.md`](../../research/04/literature/source-register.md)).
- **Deferred extensions:** Timbuktu, the Bure goldfields, a northbound return loop, multi-camel fleet scaling, and pre-departure forward-sale contracts require separate research/pre-registration and are out of scope for the first playable release.
- **Fiction vs. source boundary:** The apprentice persona (*Tariq*), mentor (*Idris*), debt/apprenticeship framing, and AI-generated painted scenes are fictional teaching devices and must be labeled as such. Earlier eleventh-century Ghana duties (al-Bakri), Tadmekka gold-refining archaeology, and Mansa Musa's 1324 Cairo pilgrimage (al-ʿUmari / Ibn Khaldun) may appear only as dated comparison panels or epilogues—never merged into 1352 Mali rules.
- **Explicitly dropped from the earlier 1335 submission:** 1335 Timbuktu–Bure loop, equal-weight salt-for-gold parity, mandatory silent barter, uniform escort tolls, an unsupported `20%` tariff, and remote Tailwind/unverified map links.

## Core mechanical baseline (reconciled for v1)

1. **Keyed PRNG, named presets & custom-seed replay:** Named classroom presets (`cedar`, `flint`, `copper`) preserve fixed route conditions and first-four rendezvous draws, while attempts `>= 5` and any custom lowercase seed (`1–24` letters, digits, or hyphens, via the Act I custom seed input or `?seed=` replay link) draw deterministically from a pure-ASCII FNV-1a + `mulberry32` keyed stream. Attempt 1 never returns `"on-time"`, eliminating zero-tension runs and mod-3 retry exploits.
2. **1-camel apprenticeship scale, Act I packing trade-offs & units:**
   - v1 models a single apprentice camel (`160` load units, `0–2` salt slabs) with gameplay accounting in **fictional trial coins**, while every decision card quotes Ibn Battuta's figures in **original gold mithqals** (`100` mithqals *takshif*, `8–10` mithqals/load at Iwalatan, `20–30`/`40` at Malli, `2` slabs = `1` camel-load).
   - Act I offers four legally departable cargo bundles (`plain`, `dates`, `trade`, `heavy`) sitting on an ex-ante non-dominated trade-off frontier across unknown Taghaza market demand (`weak` / `steady` / `strong`): heavier bundles trade Leg 1 camel vigor and liquidity for higher resale upside when demand is steady or strong. Optional Sijilmasa **extra camel forage** (`+14` units, `+1` coin) hedges heavy-load camel strain on hot retry runs while exercising the `160`-unit capacity and `6`-coin contingency guards on the heaviest bundle.
   - Count containers, water, forage, and salt slabs inside the `160`-unit payload; update carried load dynamically as water is consumed or resupplied.
3. **Human water reserves separate from camel condition (vigor):**
   - Distinguish watering at a well/halt from carrying reserve water.
   - Heavy loads and dry/hot stretches degrade camel condition enough that the Act III **Rest day** is genuinely reachable and mechanically meaningful (never dead code).
4. **Funded-departure guard & contingency choices:** Block any departure that cannot fund its provisions and fees; allow resupplying (with accurate post-consumption load checks), turning back safely, or closing the ledger early.
5. **Negotiated access & advance rendezvous:** On the Tisarahla–Walata leg, players contract separately with a guide (route & fallback) and a *takshif* advance messenger (carrying a letter to Walata contacts), and manage water reserves at a night-five checkpoint if the water party is late or misses rendezvous.
6. **Load-dependent sale prices & one terminal rule:** Walata offers decline on the second slab (`52` then `43` trial coins). Malli onward comparisons must report break-even consistently with any second-slab discount. State one clear terminal settlement rule (unsold salt carries no cash value in `Net cash return`; onward reserves stay set aside as cash).
7. **State-driven architecture (`AGENTS.md` Rules 1 & 4):**
   - Plain HTML, CSS, and `<script src defer>` files in `projects/04/` (`index.html`, `act-1..4.html`, `campaign.css`, `campaign.js`, `act-1.js`, `feasibility.js`, `classroom.js`, `chapter.js`), linking `../../assets/theme.css` first with zero hardcoded colors and exposing at most **`window.KVIS04`**.
   - Inter-page state uses `sessionStorage` keys prefixed `kvis04:` (`kvis04:campaign-v3:`, also clearing legacy `v2` keys) wrapped in `try/catch`, checking a `version` field plus phase/funding/attempt/load/settlement invariants, and **clearing `kvis04:*` keys on restart and completion**. Opening any later page directly in a fresh tab falls back cleanly to a labeled Practice Ledger.

## UX, visual assets, and debrief

- **Editorial visual-novel UI (`assets/theme.css`):** Calm parchment/ink folio layout in light and dark modes, with an in-game collapsible glossary (`mithqal`, `takshif`, `Tisarahla`/`Tasarahla`, `Walata`/`Iwalatan`, `Massufa`, `Malli`, `qintar`, `Riḥla`, `2 slabs = 1 camel-load`).
- **Visual assets:** `sahara-opening.webp` and `act-1..4-art.webp` (compressed from contributor PNG sheets) are AI-generated **fictional reconstructions** supplied by Amnuayvit Thitibordin (`@Antooooon125`); provenance and reuse confirmation are tracked in `source-register.md` §2.
- **Optional Act III departure feasibility aid:** Illustrates joint cash/condition constraints for the four guide-and-takshif departure plans. Current cargo is held fixed; hypothetical sliders never change the ledger or reveal future events. The map illustrates eligibility, not a recommended strategy or arrival forecast.
- **Day-by-day Crossing Mosaic:** Daily strip shaded via theme tokens by crew water and camel condition, with a print-expanded daily table and visible closing letter.
- **Inline 1-line source-vs-assumption notes:** Inside **every** decision card (Acts I–IV), separate Ibn Battuta's documented figures from simulation parameters.
- **Three quiet milestone pauses:** Reflection prompts at **Taghaza** (including enslaved Massufa salt-mining labor, treated matter-of-factly), **Tisarahla**, and **Walata**, persisted on input and printed on the Expedition Card.
- **Printable Expedition Card:** Reports **safe arrival, delivered cargo, and net cash return separately**, alongside the Crossing Mosaic, milestone reflections, and source-vs-assumption key.

## Release and research gates

1. Maintain [`../../research/04/literature/source-register.md`](../../research/04/literature/source-register.md) with reading statuses and rights clearance (fresh Arabic-to-English renderings replace verbatim Gibb 1929 text; confirm AI-art tool/licence with `@Antooooon125`).
2. Ship `tests/04/` checks (`page.test.mjs`, `engine.test.mjs`, `planted-defects.mjs`) covering theme/namespace/`sessionStorage` hygiene, keyed-draw determinism, container-inclusive capacity, reachable camel vigor & Rest-day utility, emergency-water load math, rendezvous & turnback, load-dependent Walata/Malli pricing, and settlement before merging `projects/04/index.html`.
3. Write a dated pre-registration in `research/04/pre-registrations/` *before* running any strategy sweep or financing extension.

## Classroom mode (Week 3-style local audit)

Play Only remains the default and needs no additional input. Student Mode at Act I asks for a predicted Walata arrival, signed whole-number net cash target and a 15–280 character explanation before play. Both modes use the identical engine, seed and decision guards. The optional versioned `run.classroom` object carries only the prediction in the existing campaign session; legacy, malformed and Practice Ledger runs have no student audit. Do not enter personal details into predictions or milestone notes. Existing completion/restart clearing remains unchanged.

All three terminal paths (safe cache return, Tisarahla closure, Walata settlement/onward commitment) show actual vs predicted arrival and net cash (cash minus funding; not a grade). Student Mode adds a local exit reflection and identified print/PDF audit. Name and student number (strings preserving leading zeros) and final reflection are entered only at the ending, retained in DOM memory only, never stored by the game in campaign state, URL, logs or sent to a service. Preparing an audit requires name/number and a 15–500 character reflection; the ordinary expedition card remains printable without identification. Changing any field invalidates the prepared report; clear local details on shared devices. Print/PDF intentionally contains any prepared identity/reflection; handle it privately. Navigating away, refreshing, opening the epilogue or comparing another settlement discards that ending's local audit fields; the prediction is unchanged for a Walata what-if. No persistent submission, email, code, server or Portal integration (#100 separate). The seed replay starts a new setup and the Student Mode Act I replay asks for a fresh prediction. No grading/identity verification. 
