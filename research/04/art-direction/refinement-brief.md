# Week 4 — Art-direction refinement brief

**Status (2026-12-05):** Owner selections and next-round experiments; research only, not release artwork. This is the dated refinement delta to [visual grammar](visual-grammar.md), which owns the baseline palettes, plate recipes, geological operations and expedition-strata recipe. See the [artifact](artifact-register.md) and [character](character-register.md) registers for evidence boundaries. No game mechanics, canon, imagery or interface are changed.

## 1. Sijilmasa — Assembly and incompleteness

Retain I-B (preferred eight-pointed subdivision), I-C (courtyard organization, preferred over I-A) and I-A (framed nested squares). Develop two departure compositions: I-01 missing center and I-04 displaced component. Restore the original middle diamond in each surviving module; the absent module is intentional, not a small diamond. I-B control: 180-square field, 3×3 centers at (34+56c,34+56r), outer alternating radii 26/19 and inner 14/10, central 8×8 square rotated 45°, cross joints at x,y=62,118 (arms ±7, stroke 3). Preserve original proportions rather than shrinking the middle diamond in a new animation.

Retain paired B (construction to enclosure) and C (modular to radial order) as separate cross-chapter benchmarks; neither wins yet. The rejection of standalone IV-F does not reject pair B.

## 2. Taghaza — Chromatic stratification

Keep VG-02–05 and the monochrome geological section as controls. Pursue II-A chromatic lamination × II-C localized interference through a shared stratigraphic structure, not a floating overlay. Blue/red accent experiments are inspired by regional visual references, not evidence of historical mineral or clothing colors. Compare selected beds, interfaces and distributed optical interaction while preserving broad geological legibility. No final chromatic integration selected.

## 3. Tisarahla — Traversal and adaptation

**Primary operation:** travel through space, accumulated experience, directional passage and transformation. Barchan curvature informs the macro-scale trajectory (including the opening/sweep of a familiar crescent), not a standalone crescent icon; longitudinal continuity and escarpment-driven detours are supporting ideas. These are landscape-inspired analogies, not claims about the exact historical halt or its terrain. Tisarahla's precise modern location remains unresolved in this design discussion. The design is not a physical simulation of dune migration.

| Candidate | Owner decision |
| --- | --- |
| Original compact chevron | Preserve exact VG-07 geometry and original study parameters (15 layers, alpha .28, rotation 1.6°, displacement 3); no horizontal stretch |
| III-T12A — Nested trajectories | Retain for exploration |
| III-T12B — Nocturnal ridges | Retain for exploration |
| III-T12C — Parallel migrations | Shortlisted at 300° arc sweep |
| III-T12D — Evolving passage | Shortlisted at 300° arc sweep |
| III-T13A — Stratified passage | Strongly favored; preserve original demo |
| III-T13B — Nocturnal passage | Strongly favored; preserve original demo |
| III-B03 — Interrupted trajectory | Rejected as implemented; do not reproduce arbitrary clipping |

No owner-approved ranking among the four finalists. A/B of T12 are still worth exploring. A 300° sweep is intentional; do not reduce it automatically to a shallower arc. Evaluate whether the open ends and chromatic progression still communicate travel. Keep individual rectangle and chevron families separate; the stratified ridge + plate combination is a specific new experiment, not approval of combined rectangle + chevron plates.

### Reference configurations for preservation

T12C/D: the owner specified 300° from the interactive demo; the other slider values were not exported. The following are the authored preset values with only sweep changed to 300° as **reconstruction candidates**, not confirmed exact owner configurations. Units and percentages follow the demo.

| Parameter | T12C | T12D |
| --- | ---: | ---: |
| Arc sweep | 300° | 300° |
| Opening orientation | -30° | -15° |
| Asymmetry | 35% | 20% |
| End tapering | 45% | 60% |
| Trajectory spread | 75% | 65% |
| Elements per trajectory | 36 | 48 |
| Opacity | 24% | 29% |
| Element size | 75% | 70% |
| Tangent alignment | 95% | 85% |
| Additional rotation per plate | 1° | 2° |
| Color order | Cyclic | Progressive |
| Journey progression | 100% | 100% |
| Background | Daylight | Daylight |

T12C/D lab geometry: 340-square field, palette p from [visual grammar](visual-grammar.md) §2 (Tisarahla); t=i/(N-1), a=(t-.5)*sweep*pi/180. For track k (C: -1,0,1; D: 0), x=186-(105+k*spread*.19)*cos(a)+asym*.4*(t-.5), y=170+(105+k*spread*.14)*sin(a)+asym*.21*sin(pi*t). Rotate the whole field about (170,170) by opening orientation. Plate rotation is central-track tangent angle times alignment/100 plus (i-(N-1)/2)*additional rotation. Scale = size/100 * [1-(taper/100)*.75*(1-sin(pi*t))] * (.85 for C, .65+.55*t for D). C uses rectangle x=-23,y=-34,w=46,h=68 and cyclic p[(i+k+5)%5]. D uses path M-35 -45 L0 (-31+9*t) L35 -45 V31 L0 (45-7*t) L-35 31 Z with p[min(4,floor(5*t))]. Alpha is source-over; clip at field edges. This records the authored formula, not a new browser-validated rendition.

T13A/B: preserve the exact original 280-square demonstrations independently of the 300° T12 preference. Both contain 40 underlying ridge paths sampled at 80 points each, and 25 superimposed chevrons:
- Ridge i=0..39, t=j/79, a=(t-.5)*3.9 radians, k=(i-19.5)*1.65*sin(pi*t); x=152-(89+k)*cos(a), y=140+(100+k*.55)*sin(a). Stroke width 2.3 when i%7=0, otherwise .85; opacity .75; group color floor(i/10).
- Plate i=0..24, t=i/24; center (152-88*cos((t-.5)*3.9),140+100*sin((t-.5)*3.9)); rotate 90-(t-.5)*225+i*.8 degrees, scale .4+.6*sin(pi*t); local path M-20 -25 L0 -16 L20 -25 V16 L0 25 L-20 16 Z; opacity .26.
- A: background p[0]; ridges p[1..4] in ascending groups; plate color p[floor(i/5)]. B: background p[4]; ridge groups p[3],p[2],p[1],p[0]; plate color p[4-floor(i/5)]. No additional decoration. These are transcribed demo recipes, not independently rendered/exported state.

### Refinement tasks

| ID | Priority | Task |
| --- | --- | --- |
| TIS-R11 | P0 | Preserve and refine crescent trajectory, including 300° T12C/D |
| TIS-R12 | P0 | Independent tangent alignment, rotation, asymmetry, taper and spacing |
| TIS-R13 | P1 | Obstacles deflect or compress a path rather than arbitrarily slicing it |
| TIS-R14 | P0 | Atmospheric progression within the existing spectrum |
| TIS-R15 | P0 | Assess forward movement versus static symbolic reading |
| TIS-R16 | P0 | T12C: parallel trajectory spacing, optical interaction and directional flow |
| TIS-R17 | P0 | T12D: geometric/chromatic evolution during passage |
| TIS-R18 | P0 | T13A: daylight ridges, plates, environmental embedding |
| TIS-R19 | P0 | T13B: nocturnal atmosphere, multiscale optical complexity |

Compare refinements directly against controls at equivalent scale. For T13A/B, vary the balance of fine continuous ridges and translucent plates; test whether passage emerges from the landscape rather than merely sitting on it. Preserve macro legibility and directional passage. Do not broaden the search at the expense of the shortlist.

## 4. Walata — Integration and transformation

Retain IV-A–D as independent architectural studies. Macrostructural preference IV-H > IV-G > IV-E; IV-F rejected. No arbitrary central divider. Preserve both approved crystal-to-ornament inversions at 60% separately from the new animation (nested square-derived quadratic paths, z=27-6.6*j, q=.592*z, j=0..3; alternating palette and inverse). Do not replace these with rounded-star geometry.

- IV-H: primary transformed-hierarchy candidate.
- IV-E: reduce outer rosette band thickness; preserve internal ornaments and central diamond. Compare reduced band and fine contour against original.
- IV-G: change connecting topology to remove unintended opposing C-loop/Chanel-like resemblance; alternatives are not yet selected.
- IV-B: investigate curvature, differentiated main/secondary strokes and potential use as a border/corner detail. Final application unresolved.

Animated transformation: retain both departure variants, restore original central diamond size, use 70% visual weight from the comparison as the preferred reference (not a universal stroke width), transition to approximately four genuinely curved principal sides, and control micro-geometry independently of macro reorganization. New four-edge coefficients are experimental. Both positive/negative inversions remain available. Provide a reduced-motion alternative.

## 5. Painted illustration and interface boundary

The current playable-game merge [PR #76](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/76), pinned at [1bc0fd7](https://github.com/Azuromalachite/kvis-econ-games-2026/commit/1bc0fd791baa1c249c2b1b1c7e833aff5208d196), includes five contributor-supplied AI-generated fictional scene sheets converted from PNG to WebP. Preserve their full-color narrative function, attribution and existing scene selection. Generator/model and reuse confirmation remain open in the [source register](../literature/source-register.md). No rights clearance claimed here.

The demonstrated interface layout schematic was **not selected**. Defer integration/layout studies; no redesign, recoloring, replacement or overlay of the existing artwork is authorized by this brief.

## 6. Expedition strata and next gates

Retain VG-08 without major aesthetic redesign; qualitative robustness observed in demos, not a quantitative test. Gameplay mapping and final-data rendering remain unapproved and must use actual recorded journey data.

| Priority | Work |
| --- | --- |
| P0 | Preserve reference recipes and independently reproducible presets |
| P0 | Sijilmasa missing-center / displaced assembly |
| P0 | Taghaza II-A × II-C integration |
| P0 | Tisarahla T12C/D at 300° and original T13A/B refinement |
| P0 | Walata four-edge transformation / IV-H hierarchy |
| P1 | IV-E outer contour, IV-G topology, IV-B line hierarchy |
| P1 | Cross-chapter animation and paired B/C comparison |
| Deferred | Painted-scene interface layout and gameplay-driven strata |

**Assembly → Extraction → Traversal → Integration.** Angular order → material encounter → adaptive movement → transformed curvilinear order. The journey does not merely complete the original structure; it changes what completion means.

No mandatory color ratios, no salt-pan tessellation, no automatic combination of separately selected motifs. Preserve baseline specimens and distinguish selected directions from candidate implementations. Independent art review, browser/print validation, source/rights review and any implementation authorization remain future gates.

## 7. Cinematic threshold — per-act selection (2026-12-06)

**Decision status:** owner-selected narrative composition and preferred threshold treatments, not release approval. This dated delta supersedes the deferred narrative-layout decision in §5 only; the visual grammar, historical boundaries, original illustration crops and independent specimen recipes remain in force. It records the subsequent interactive A/B/C, B1/B2/B3, four-act atlas and Taghaza alignment studies. It does not authorize merging existing implementation PRs.

### Shared composition (CIN-R01)

The owner explicitly chose B (cinematic scene) over the illustrated folio and editorial triptych, then B1 (geometric threshold) over B2 (embedded regional signature) and B3 (geometry superimposed on the painting). The narrative order is **upright full-width painting → geometric threshold → dialogue register**. Painting dominates, geometry articulates the transition, text and navigation remain quiet. Keep the original 3:2 scene quadrant, attribution and words; no rotation, recoloring, generated extensions or overlay of the painted scene. Keep economic choice controls legible and distinguish narrative pacing from the analytical decision interface. Do not change the engine, resource ledger, storage or action callbacks.

The owner favored atlas treatment 01 (horizontal grammar) across the four-act comparison, also found 03 (whole specimen) effective, and retained the overall preference after enlarging 02 (central crop). The later Act II-specific studies establish an explicit exception: **02 in the final Taghaza rotation/alignment study wins**, with 04 also acceptable but less preferred. The numbering is local to each study: atlas 02 (magnified crop) is not the later Taghaza 02 (rotated full-width specimen).

| Act | Preferred cinematic threshold | Status and remaining choice |
| --- | --- | --- |
| I — Sijilmasa / Assembly | 01 horizontal grammar: repeated I-B-derived modules with periodic absence | General 01 preference applies; missing-center adaptation is the leading implementation candidate, not separately approved over displaced assembly. Preserve exact I-B square reference and displaced control. |
| II — Taghaza / Extraction | 02 rotated full-width specimen: bed-integrated blue/rust interference, former top at left; full-bleed quiet field, detail onset aligned to text | Explicit owner preference over 04 lateral stratigraphy after both were judged effective; 01 horizontal lamination remains a control, not the production preference. |
| III — Tisarahla / Traversal | 01 horizontal grammar derived from T13A/B, continuous curving ridges and translucent chevrons | General 01 preference applies. Daylight/nocturnal pairing is a proposed scene-dependent application of the previously strongly favored T13A/B; no new ranking of the four square finalists. Preserve T12C/D at 300° and both exact T13 references. |
| IV — Walata / Integration | 01 horizontal grammar: repeated candidate four-edge transformed enclosures with open centers, fine contours, nested modules and diamonds | General 01 preference applies; IV-H-oriented reconstruction remains a candidate, not a recovered IV-H or final separately approved Walata specimen. Preserve inversions, 60% quadratic studies and earlier shortlist in research. |

### Reproduction notes (CIN-R02A/B)

Baseline atlas parameters: viewBox width W=1000, height h=70 (7% of card width), module scale s=1. Height range studied 3–13% and scale .65–1.8 are comparison controls, not approved fixed production values. Prefer 01 without forcing a square specimen into a strip. 03 remains a valid research control: tile complete original specimens at band height, add spacing rather than clip at larger scale. Atlas 02 magnifies a selected source region (default 6.4×, adjustable 3.6–10×), distinct from the Act II exception.

- I: outer star alternating radii R=.43*h*s and R*19/26; inner star R*14/26 and R*10/26; pitch 2.25*R, centers at half pitch then each pitch, y=h/2; omit index i%5=2. Central rotated diamond side R*8/26; retain cross joints at intermodule positions (arm .18*R, stroke max(.8,3*R/26)). This is a band adaptation, not a change to the original 8×8 square specimen.
- III: 40 ridge paths i=0..39, 181 samples x=j*W/180; a=2*pi*x/(5*h*s), k=(i-19.5)/39; y=h*(.5+.16*sin(a)+k*(.60+.13*cos(a))). Stroke .012*h when i%7=0 otherwise .0045*h, opacity .75, color groups as T13A/B in §3. Chevron centers along y=h*(.5+.16*sin(a)), pitch .42*h*s, tangent angle atan(.16*h*2*pi/(5*h*s)*cos(a)), scale h*s/95, opacity .26; use the T13 local path and cyclic palette (reverse at night). This is a horizontal interpretation, not the original crescent trajectory.
- IV: repeat the PR #95 transformed enclosure (not rounded stars) with factor h*s/180 and pitch 180*factor, centers at half pitch then each pitch, y=h/2. Preserve 77/66/61 outer radii, cubic bows .19/.19/.16, four modules at cardinal offsets 39 with radii 21/16/11, fine contours and 8×8 diamonds in source units. The candidate uses the original rust/cream tokens.

**Act II final selected 02 — exact geometric transformation contract:** use the 320×248 embedded-interference source from [PR #95](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/95), not the horizontal atlas renderer, optical-plane control or a rotated photograph. Preserve all 28 variable laminae, the original localized blue/rust bed clips and broad beds. The counterclockwise transform is `translate(0 320) rotate(-90)`, i.e. (x,y) → (y,320−x), producing a 248×320 source with its former 32-unit surface bed at the left. Let d be the actual computed left inset of the dialogue text in CSS pixels and B the band width in CSS pixels. On a W=1000 coordinate field:

1. Paint the entire band with palette[2] (`#CBBBA1`). No side gutters or inset rectangle.
2. Set X=W*d/B (bounded within the field). The quiet leading bed spans [0,X]. Use the dialogue's actual inset rather than a fixed percentage; the reference prototype used `clamp(14px,3cqw,32px)`.
3. At x=X place a nested SVG width W−X, height h, viewBox `32 0 216 320`, `preserveAspectRatio="none"`, overflow hidden. Render the rotated source there; keep the original clip geometry and unique IDs. This deliberately fits the source nonuniformly and reallocates only the leading bed to the text inset. The remaining detailed sequence reaches the right edge. Do not inset both edges or add a dark gap. A change in screen width must preserve alignment.
4. Keep the painting upright and independent. The strip is continuous full-bleed background, with the onset of detail (not the boundary of the artwork) above the leftmost dialogue text.

Retain unrotated 01 and the distinct 04 lateral interpretation (three unequal mineral packets, wider quiet intervals, localized accents) as controls outside the default playable UI. 04 is an accepted alternate, not an additional required production mode. Do not substitute an arbitrary new geometry for 02.

### Color relationship (CIN-R03)

The 14 selected artwork tokens in [visual grammar](visual-grammar.md) §2 are unchanged. Dialogue colors are separate, painting-responsive prototype candidates based on visual inspection, not measured or historical pigments. They are not new artwork palettes and are not final owner-selected UI tokens. Translate into shared theme tokens before production; check both light/dark modes and actual text/control contrast.

| Scene | Proposed surface | Text | Accent |
| --- | --- | --- | --- |
| I | `#3B3027` | `#F3E6D0` | `#DCC5A3` |
| II | `#383D46` | `#F5F2E8` | `#D8D6CC` |
| III day | `#434247` | `#F2E6D4` | `#D5AD79` |
| III night | `#263344` | `#F5E9D4` | `#D5AD79` |
| IV | `#492E28` | `#F4E5CE` | `#E1B99C` |

### Evidence, preservation and implementation gates (CIN-R06A)

The four-act comparison covered five scenes (including both Tisarahla atmospheres); three methods gave 15 previews. The final Act II comparison used 01/02/04. The owner selected preferences from these studies. Actual WebP sheets were visually inspected through the repository connection; prior browser layout checks used substitute images because the local environment could not fetch the pinned remote paintings. The interactive prototypes referenced the pinned sheets or a local file picker. Do not infer a successful full-game painted composite or release test from this evidence. Scratch atlas and screenshots remain outside the repository under AGENTS.md; this section transcribes their recipes and decisions, not the complete HTML. Reference source: artwork.js on PR #95, blob `5da2719f31900d8f8f15fa7bbe644fde7967309d`; final local prototype filenames were `week4-b1-threshold-atlas-v2.html` and `week4-act2-fullbleed-detail-alignment.html` (not tracked paths).

- [PR #95](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/95): still draft/open when checked. Its current companion-specimen/dropdown layout is not the B1 selection. Preserve the research recipes before deciding which variants belong in production; don't merge all candidate assertions only to prune them later. Do not weaken existing tests or the floor guard. Separate the final expedition-strata work from the narrative-layout decision; keep actual recorded-day mapping and numeric ledger.
- [PR #96](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/96): still open. Preserve skip/replay, transcript, focus handoff and choice/state isolation; integrate the B1 arrangement additively. The pilot covers I and III; later rollout to II/IV requires review rather than assuming coverage.
- [PR #80](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/80) and [PR #86](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/86): earlier integration prototype and illustration provenance/benchmark are separate; audit unique research before superseding #80, review #86 independently. Neither is closed or approved by this decision.

Next implementation: (a) build canonical B1 composition with theme tokens and selected thresholds; (b) preserve research variants without the default in-game experiment dropdown, subject to reviewer agreement and durable-test policy; (c) check every original scene crop, detail alignment at 375/780/781/1440 px, long dialogue, keyboard/focus/transcript, light/dark, decision transition and print; (d) run native Week 4 suites, planted defects and floor guard; (e) request visual review of real composites, particularly IV, and keep provenance/reuse questions tracked. No new production behavior, image bytes, approvals for unreviewed candidates or constraint exceptions are introduced by this note.
