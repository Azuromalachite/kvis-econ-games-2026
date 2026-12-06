# Ledger-driven caravan overworld — MAP-R01 + MAP-R02 + MAP-R06

**Status (2026-12-06): research prototype only.** Route projection, fixed-path playback and branch exercise harness against the actual campaign engine. No changes to playable Acts, economic rules or saved state. [Concept #98](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/98); [B1 selection #97](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/97).

## MAP-R01 — geography audit

Read [Ibn Battuta, Gibb translation, Fordham Sourcebook, pp. 317–323](https://sourcebooks.web.fordham.edu/source/1354-ibnbattuta.asp), Sahara section: 25 days to Taghaza, ten-day stay, ten-night waterless crossing (rain pools exceptional), three-day halt at Tisarahla, messenger dispatched, water party traveling four nights outward, fires seen on the seventh night, about two months to Walata. The account describes mobile dunes and no visible track. These observations do not fix surveyed coordinates or the game's five-night checkpoint, two-night final approach, three-night retreat or cache.

| Place | Evidence and treatment |
| --- | --- |
| Sijilmasa | [French Ministry of Culture archaeological mission](https://archeologie.culture.gouv.fr/monde/fr/sijilmasa): site near Rissani in Tafilalet; regional anchor, not exact medieval departure point. |
| Taghaza | Historical salt-mining stop in Ibn Battuta and Levtzion; no precise mine or camp pin adopted. |
| Tisarahla / Tasarahla | Levtzion, *Ancient Ghana and Mali*, pp. 144–145 ([PDF p. 157](https://sahistory.org.za/sites/default/files/archive-files3/nehemia_levtzion_ancient_ghana_and_malibook4you.pdf#page=157)) identifies it with Bīr al-Ksaib. Text extract inspected; PDF screenshot unavailable. Treat as published identification, not confirmed coordinates. Original cited evidence and competing identifications still require review. |
| Walata / Iwalatan | [UNESCO property 750](https://whc.unesco.org/en/list/750/) confirms Oualata among Mauritania's caravan ksour. No 1352 street-plan reconstruction. |
| Camp six, cache, meeting point | Model constructs only; no historical location asserted. |

The prototype retains the four schematic SVG paths in #98. A scalar route coordinate assigns 25, 10, 5 and 2 units to the legs, distinct from actual SVG arc lengths and elapsed time. Camp six/cache at .6/.3 of salt path are illustrative conventions, not historical pins. The three-night Tisarahla retreat covers the same path in reverse as the five-night approach. No map tiles, kilometer scale, historical bearings or external imagery.

## MAP-R02/R06 — reproduction

Open [route-study.html](route-study.html) directly in the repository; no build or package dependencies. Uses original campaign.js and shared theme first. Select preset, then choose actual representative engine actions. Hold/auto/skip; stationary rows require continuation without movement. Next decision appears after all newly appended segments are acknowledged. Reset is in-memory only. Limited plan menu, not a replacement game. Paces .4/.6/.8 s per modeled travel unit correspond to 16.8/25.2/33.6 s on the ordinary 42-unit outward path; no owner-approved final pace.

| Exercise | Actions |
| --- | --- |
| Ordinary | Flint, 12 water/2 slabs, depart with 10 water, wait, Walata |
| Heat | Cedar, 10 water/2 slabs, camp six, emergency purchase or cache retreat |
| Missed/retry | Copper, 12 water/2 slabs, depart 10 water, wait, retreat, rest + depart 10 water, wait |
| On-time retry | Flint, 10 water/1 slab, depart 8 water, retreat immediately, rest + depart 8 water, meet water party |
| Blocked retry | Flint, 12 water/2 slabs, depart 10 water, retreat, attempt rest + depart 10 water; engine rejects unfunded action |

Projection reads stage only, rejects unknown stage/out-of-track positions, groups contiguous segments, validates ledger prefix, returns immutable descriptors. It is not a general validator for arbitrary historical ledgers; use validated engine rows in production. Animation normalizes active time to days × pace and clamps completion. Manual/auto/skip do not call engine. Explicit action buttons invoke actual engine methods; seed is research-only, can disclose expected scenario. Phase/cash/water/vigor shown after playback; no future event before the meeting. No onward Malli travel. Stops do not consume presentation movement time.

## Verification and next gates

Run `node --test tests/04/route-study.test.mjs`. Checks actual ordinary, heat, emergency/cache, missed/retreat/retry and on-time paths; rejected action unchanged; stage/prefix guard; pacing, skip (`finishTraversal()`)/auto endpoint and no state mutation. Separate research check, no existing test edited. Native Node execution (`route-study.test.mjs` 5/5, Week 4 suite 37/37 + 31/31 planted defects, `floor-guard: clean`) and live Chromium exercise of all five scenarios above (plus keyboard `ArrowRight` hold/release, Auto/Pause, Skip, stationary continuation, and `1440×900` / `375×812` layout with zero console errors or horizontal overflow) passed; dynamic `prefers-reduced-motion` OS-toggle verification, touch hardware testing, real scene handoff, and visual MAP-R03/04/05 integration remain deferred. Do not copy limited plan menu into game. No evidence of player learning claimed.
