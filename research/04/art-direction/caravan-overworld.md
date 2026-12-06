# Week 4 — Caravan overworld: the road between the chapters

**Status (2026-12-06):** Owner endorsed the interactive camel-passage study and requested that the direction be recorded in a PR. Research/design proposal, not approval of final map geometry, pacing, historical reconstruction or a gameplay implementation. Companion to [visual grammar](visual-grammar.md), [refinement brief](refinement-brief.md), [historical source register](../literature/source-register.md) and [playable design note](../../../projects/04/README.md). Independent of open artwork/dialogue PRs [#95](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/95), [#96](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/96) and the B1 decision record [#97](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/97).

## 1. Purpose and interaction

Make the distance between places something the player experiences, not merely reads in a ledger. The owner proposed a steerable camel following a fixed route, with longer sustained input for longer journeys, inspired by an illustrated game overworld. Do not copy the reference game's assets, 3D hex terrain or score system. A schematic 2D caravan route with chapter-specific landscape treatments and small recognizable landmarks is the leading art direction.

The approved concept complements three modes: **prepare/decide → travel on overworld → B1 cinematic encounter → decide again**. Map navigation is constrained to the chosen route; free-roaming, navigation skill, off-route hazards, real-time water consumption and additional scoring are not proposed. Preserve the actual economic decisions and their consequences. Releasing the movement control pauses the presentation only; it does not take a rest day or consume provisions.

Hold the pointer/touch control, Space or Right Arrow to move forward; release to pause. Offer automatic traversal and immediate skip to the same already-authorized destination. On a real retreat, use the reverse route, not a new freely steerable path. Arrival presents the appropriate existing scene/decision, never an automatic choice. Camera movement and progressive revelation are next experiments, not capabilities of the current static-map demo.

## 2. Model-time pacing

The current engine in [campaign.js](../../../projects/04/campaign.js) supplies elapsed journey rows. Separate travel from stationary days. The table is a display mapping of the existing game model, not a newly estimated historical distance or itinerary.

| Segment | Engine travel time | Prototype active movement at 0.4 s/day |
| --- | ---: | ---: |
| Sijilmasa → Taghaza | 25 days | 10.0 s |
| Taghaza → Tisarahla, ordinary or completed heat crossing | 10 nights | 4.0 s |
| Tisarahla → meeting point | 5 nights | 2.0 s |
| Water party → Walata | 2 nights | 0.8 s |
| Total successful outward movement, no retreats | 42 modeled travel units | 16.8 s |

The demo rate of 0.4 seconds per modeled day/night is experimental. Compare 0.4, 0.6 and 0.8 s/unit (total 16.8, 25.2 and 33.6 s respectively); do not treat any as the owner's final pacing choice. Allow reduced-motion and no-hold alternatives; no economic reward or penalty for input method, speed, skips, or animation duration. No kilometers inferred from durations. Tisarahla's location is uncertain; routes and intermediate sites are schematic and explicitly labeled not to geographic scale. The demo has a north arrow but does not establish a historical bearing or a measured path.

## 3. Reproducible reference study

The owner saw a standalone scratch prototype named `week4-caravan-route-demo.html` (outside Git under AGENTS.md). The following records its exact route paths and interaction logic so later work need not rely on a transient chat attachment. Its approximate path lengths communicate relative travel duration but are **not mathematically normalized to exact day ratios**; do not describe the current drawing as metrically scaled.

SVG viewBox 0 0 1000 500; fixed route paths, each colored using a chapter pigment:

| Leg | SVG path | Pigment |
| --- | --- | --- |
| I | `M100 115 C230 110 340 120 460 225 S560 290 625 290` | `#315A53` |
| II | `M625 290 Q695 255 735 320 T821 350` | `#998773` |
| III outward | `M821 350 Q840 370 862 369 T909 396` | `#50687C` |
| III final | `M909 396 Q934 391 951 418` | `#994B32` |

Node coordinates are Sijilmasa (100,115), Taghaza (625,290), Tisarahla (821,350), night-five halt (909,396), Walata (951,418). These are design coordinates only. The ivory field, green northern approach, salt-grid texture, layered ridge curves and rust-colored southern approach are editorial symbols, not reconstructed land cover. A small original SVG camel marker uses rust and green; no third-party map tiles, game assets or remote scripts. Future landmarks may use original architectural abstractions informed by the existing artifact/character registers. Preserve the chapter palettes and avoid implying evidence for terrain or specific buildings that the source register does not establish.

Reference movement algorithm: for current leg with modeled travel units D and active elapsed seconds t, p = min(1,t/(0.4*D)). Use SVG getTotalLength() and getPointAtLength(p*length) for position and a progressive solid stroke over the dashed planned route. Display floor(p*D) / D (with epsilon at completion). requestAnimationFrame accumulates active elapsed time with per-frame delta capped at 0.08 s; no accumulation while paused. Pointer capture and pointerup/cancel/lostcapture release manual motion; blur and hidden-document events stop manual and automatic movement. Completion clamps p=1, disables travel controls, presents a scene-arrival message and requires explicit continuation. Reset affects the scratch presentation only. The demo includes automatic movement and skip, but its reduced-motion CSS only suppresses smooth scrolling; an explicit static/reduced-motion traversal and scoped keyboard handling are required before production. The scratch key handler is window-level and should not be copied as-is into the game.

## 4. Connect to the existing engine without introducing a second simulation

The current engine batches journey days when an action is taken. A future adapter should render the **committed** route segment from actual appended ledger rows / phase transition, not advance the engine once per animation frame or invent future event data. One accepted economic action executes once; the visual traversal is a read-only presentation of its result. Hold/release, auto, skip, focus changes, replay and resize must not change the run. Ensure arrival continuation is idempotent, and avoid exposing future market, weather or rendezvous results before their existing reveal point. Design an explicit refresh/fresh-tab behavior for completed state (restore from valid committed phase or bypass presentation safely; no duplicate simulation). Do not store extra presentation state unless a separate design review justifies it.

| Existing action/outcome | Required presentation boundary |
| --- | --- |
| Act I departure / create | 25 outward travel days; 10 Taghaza stop days remain stationary. |
| Taghaza start, normal | 10 nights to Tisarahla; 3 Tisarahla stop days stationary. |
| Taghaza heat shortage | Stop at camp six (6 traveled nights); no preview of emergency outcome. Successful emergency-water action adds nights 7–10; retreat goes toward caravan cache for 3 nights, then the existing closure. Do not label the cache as Taghaza. |
| Tisarahla depart | Optional rest remains stationary; 5 nights to the meeting point, then existing rendezvous decision. |
| Wait at meeting point | 2 stationary nights; if successful, only the following 2 travel nights move the camel. Missed party remains at meeting point until the existing decision. |
| Retreat / retry | 3 modeled return nights to Tisarahla on the reversed approach, then a new accepted departure produces a new 5-night outward traversal. Spatial retracing and differing modeled travel time are compatible; do not pretend equal distance implies equal duration. |
| Arrival / settlement / early closure | Final 2 travel nights only on successful rendezvous; existing settlement or early closure remains authoritative. No invented onward Malli animation. |

The standalone demo demonstrates only the ordinary outward path and illustrates continuation after night five; it does **not** execute the decision, branches, retreat or engine calls. This distinction is essential when moving to playable pages.

## 5. Research bundle and acceptance gates

| ID | Priority | Deliverable |
| --- | --- | --- |
| MAP-R01 | P0 | Historical geography/source audit, explicit location uncertainty, schematic route contract; distinguish physical distance and modeled days. |
| MAP-R02 | P0 | Fixed-path hold-to-travel, arclength progress, comparative pacing and same-outcome auto/skip. |
| MAP-R03 | P1 | Region-specific terrain textures, settlement/landmark abstractions, legible editorial labels using the established visual grammar. |
| MAP-R04 | P1 | Camera following and progressive destination reveals; compare static overview and moving viewport; reduced-motion equivalent. |
| MAP-R05 | P0 | Scene handoff to/from B1 narrative and economic decision modes; preserve original paintings, dialogue and focus. Coordinate with #95/#96/#97 rather than duplicate their UI. |
| MAP-R06 | P0 | Actual ledger-driven heat stop, rendezvous, wait, retreat, retry and early closure visualization; retreat physically retraces approved route. |
| MAP-R07 | P0 | Accessible scoped keyboard/touch controls, auto/skip, cancellation/blur, progress text and reduced-motion/static equivalent. |

Before implementation review, compare the original map study with a more regionally differentiated prototype at phone and desktop widths; ask whether players can reconstruct route order, relative modeled leg duration and the meaning of returning to the previous halt. These are proposed evaluation questions, not completed user-study results. Keep optional presentation separate from economic strategy outcomes.

Before release: prove identical engine state, day rows, funding, cash, water, vigor, cargo, random outcomes and settlement for fixed choices across manual/auto/skip; no duplicate action on refresh or repeated click; all existing branch/Practice Ledger/print flows intact. Add durable tests for route-phase mapping, action isolation, interruption and accessible continuation to the existing suites rather than weakening floor constraints. Verify responsive rendering, focus, touch release and keyboard isolation; use shared theme tokens and the single KVIS04 namespace. Review geography labels, attribution and uncertainty. The current scratch demo was reported to pass desktop/mobile movement and arrival checks; this PR re-inspected its source and engine mappings, not a new native/browser release run. No engine or playable files changed.

