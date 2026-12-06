# Package B — playable caravan journey and packing interaction

Prototype implementation of PLAY-R03/R09 and the [endorsed overworld direction](caravan-overworld.md) (#98), on main c8c62d5769f2ead4eb2a601de7a8ba0f6e723735. Owner endorsed the fixed-route concept, not final palette, geometry or pacing. No changed economic rules, random draws, trace schema, existing illustrations or B1 threshold compositions. Engine blob a8f4f9a2f25789e59791d9628744274103e3dbae. Existing palette definitions unchanged; scope extended to new figure/packing hosts.

## Implementation and review boundaries

| ID | Candidate deliverable | Remaining check |
|---|---|---|
| PLAY-R03 | Schematic camel load, component bar/capacity line, units and remaining cash in all three provisioning forms, actual engine totals with exact sum check | Compare comprehension, legibility and visual fit with baseline |
| PLAY-R09 / MAP-R02 | 0.4/0.6/0.8 seconds per modeled movement unit, fixed path with arclength marker, hold or auto/skip, pauses without economic effects | Actual timing, pacing preference, touch and keyboard tests |
| MAP-R01 | Reuse route order and source-vs-model boundary from S01/S07 in source register; schematic labels, explicit uncertain Tisarahla and fictional camp/cache; no geographic bearing or kilometer estimate | Independent critical-edition/geography review not completed; registered Fordham translation URL could not be reopened in this session |
| MAP-R03 | Original graphic symbols for northern approach, salt grid, layered desert ridges and southern enclosures; existing chapter pigments, readable itinerary text outside SVG | Visual owner review; no historically reconstructed landmark/building claims |
| MAP-R04 | Static overview vs optional follow-camel viewport, progress revealed along the current committed segment; reduced motion forces static view | Compare camera at mobile and desktop; progressive destination concealment and detailed settlement landmarks deferred |
| MAP-R05 | Accepted action -> saved trace/state -> presentation -> explicit continuation to existing narrative or decision; no new economic action during motion | Browser regression of dialogue focus, cross-page and B1 composition |
| MAP-R06 | Engine row mapping for all existing travel/stop branches, reverse paths and retry; stationary records acknowledged without moving camel | Whole-game browser run including closures, practice and alternate settlements |
| MAP-R07 | Scoped keyboard hold, pointer capture/cancel/release, blur/hidden/pagehide pause, auto and skip, reduced-motion static progress and explicit next | Actual device, screen reader, focus, touch and Back/refresh tests |

The earlier overworld document records the original schematic SVG path geometry, which is retained. Camp six/cache are placed at 0.6/0.3 arclength fractions on the Taghaza leg for presentation only, not physical distances. Retreat from the meeting point traverses the same third path in reverse; the return duration is three modeled nights, not five. Terrain motifs and camel pictograms are graphic abstractions, not historical reconstructions. No onward Malli motion: commitment is not simulated travel. No third-party art or remote dependencies added.

The displayed load composition is derived from existing planning quantities (including containers); a mismatch against actual plan.mass throws rather than displaying inconsistent accounting. The current forms/constraints remain authoritative. Invalid alternatives are retained with the existing Package A warnings; bar and camel are complementary, not separate drag-and-drop inputs or a new skill requirement.

## Pacing

The default 0.4 s/unit is an experimental design decision; rate is selectable for each presentation, no persistence, no resource or score consequence. Stationary days are acknowledged in a static record rather than timed by hold duration. Ideal active movement budgets for ordinary completed outward travel (42 units): 16.8 / 25.2 / 33.6 seconds at the three settings; actual elapsed time includes pauses, interruptions, handoffs and browser frame scheduling. Three extra nights on retreat and five on another attempt add 3×rate and 5×rate. No user study yet. A heat crossing split has 6+4 moving nights, no additional simulated days because of presentation.

## Safety and model isolation

The existing engine batches accepted actions; the view receives only a cloned projection of newly appended day rows, no seed, event, profile, cash advance or future draw. Live ledger and old choices are hidden during travel, resources are revealed from the actual committed row as progress advances. The stationary wait step is shown before any subsequent final-leg travel; no arrival prediction is offered. A skip moves to the end of this authorized presentation and still requires explicit continuation. All motion controls are presentation only; arrival handoff occurs once. On refresh, the original valid saved phase resumes without replaying the committed journey; storage failures retain the existing game limitations. Pagehide pauses rather than destroying handlers so a browser back-cache restore can resume; this behavior needs an actual browser check. No new storage, telemetry or identity fields. Practice uses existing synthetic ledger state, never real student records.

## Validation

Executed three new durable page-test callback bodies against the actual pinned engine and journey.js in connector V8 (DOM, clock, geometry and assertion adapters, not a native browser). They cover:
- 25+10 initial rows, ordinary and hot crossings, camp-six/remaining 4 nights, 3-night cache reverse, stationary rest, five-night departure, successful wait 2+2, missed wait 2, three-night reversed return and second-attempt auto arrival; exact row counts, stage allowlist and no engine mutation.
- Clock clamp for all three rates; manual pointer cancellation, scoped keyboard, blur/visibility interruption, auto, skip and reduced motion, explicit continuation exactly once, immutable run across presentation modes.
- Exact packing decomposition, overload, mismatch rejection, no engine calls/storage/network in module, post-trace/save handoffs and script order.

Three mutations (reverse direction wrong, ignored pointer cancellation, load sum mismatch) independently failed the intended new tests and were added to the existing planted runner. Original classroom script adjacency preserved for its existing mutation. Engine blob and source diff checked. Native Node complete suite, full 34-plant runner, floor guard, actual browser and print/PDF, independent review and human evaluation remain unrun. Do not merge/publish as a release until those gates pass. Use synthetic classroom details only. Recommended paired A/B formative tasks: route order recall, compare water/cargo capacity, explain retreat/retry and relative modeled travel durations, compare static/follow and rate choices without changing economic actions. Follow the existing [playability protocol](../playability/protocol.md); no tracking added.
