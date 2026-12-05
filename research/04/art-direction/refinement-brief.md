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
