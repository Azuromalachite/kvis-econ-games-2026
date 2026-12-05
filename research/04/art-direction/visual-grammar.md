# Week 4 — Visual grammar: Stratigraphic Chromatics

**Status:** Owner-selected art-direction baseline (2026-12-05), with experimental presets and implementation proposals distinguished below. Research/design specification only; not approved release artwork. Companion to the [artifact register](artifact-register.md), [character register](character-register.md), [historical source register](../literature/source-register.md), and [game design note](../../../projects/04/README.md).

## 1. Design intention

Salt is the principal commodity and visual identity; caravan logistics is the mechanical identity; commercial viability under uncertainty is the intellectual identity. Cedar, Flint and Copper in the playable campaign are named scenario presets (alongside custom seeds), not the visual identity or a historical classification of salt.

**Stratigraphic Chromatics:** crystallographic modularity × sophisticated stratification × optical superposition. The graphic language arises from a sequence of material and human transformations: crystal → stratum → slab → cargo → value. The expedition itself leaves a stratified record.

Use a recognizable macrostructure containing intricate microstructure, not an all-over decorative texture. Color follows the chapter, material, interaction or accumulated journey rather than a fixed area ratio. Maintain editorial typography, consistent information hierarchy, precise alignment and quiet controls. Do not impose the 60:30:10 rule.

## 2. Selected chapter color systems

Exact sRGB design tokens (hex); these are contemporary design choices, not measured historical pigments.

| Act | Place | Chromatic behavior | Ordered palette |
| --- | --- | --- | --- |
| I | Sijilmasa | Duotone / architectural | `#EEE4CF`, `#315A53` |
| II | Taghaza | Monochromatic / mineral stratification | `#F5F2E8`, `#DED6C5`, `#CBBBA1`, `#998773`, `#665347` |
| III | Tisarahla | Spectral / atmospheric | `#D5AD79`, `#B18C9C`, `#827DA8`, `#50687C`, `#273A4E` |
| IV | Walata | Duotone / positive–negative | `#994B32`, `#EFE2C7` |

Chromatic progression: duotone → monochrome → spectrum → duotone. The original nested-square studies are retained across all four palettes. Derive intermediate colors by controlled compositing, not by continuously adding unrelated hues. The Tisarahla sequence is a discrete artistic spectrum, not a measured optical spectrum.

- Sijilmasa: architectural precision; Marinid architecture is a comparative reference, not direct reconstruction.
- Taghaza: mineral opacity, sediment, pale salt and dense/fine bands.
- Tisarahla: light changing toward dusk and darkness; spectral relationships expressed through discrete planes or successive layers.
- Walata: warm earthen surfaces and pale architectural painting; modern regional ornament is comparative, not proof of specific 1352 patterns.

The modern salt-worker photograph (owner-shared reference, source/rights not established) is retained for the contrast of blue sky, mineral ivory, deep umber shadows and localized saturated blue/red fabric. It does **not** replace the approved chapter palettes or establish medieval clothing colors. Chromatic interruption is optional research, not baseline.

## 3. Approval matrix

| ID | Visual operation | Owner decision | Intended use |
| --- | --- | --- | --- |
| VG-01 | Nested-square / hopper-inspired crystallographic modules | Retain original direction | Static chapter identity, graphic modules |
| VG-02 | Salt-bearing geological section: broad beds, fine lamination, vertical divisions | Approved direction | Taghaza opening, editorial illustration |
| VG-03 | Variable lamination | Approved direction | Layer rhythm and differing density |
| VG-04 | Truncation | Approved direction | Interrupted strata, negative space |
| VG-05 | Periodic interference / moiré-like graphic interaction | Approved direction | Localized optical complexity, transitions |
| VG-06 | Rectangular translucent plates, alone | Approved across I–IV | Transitions, material studies |
| VG-07 | Chevron translucent plates, alone | Approved across I–IV | Transitions, directional growth studies |
| VG-08 | Expedition strata / continuous layered portrait | Approved concept; data mappings pending | Personalized final expedition graphic |
| VG-09 | Combined rectangle + chevron composition | Experimental; refinement needed | Do not ship as approved motif |
| VG-10 | Irregular slab-shaped translucent plates | Experimental preset only | Optional studies |
| VG-11 | Displacement, embedded planes, crystal–strata interaction | Exploratory | Additional operations, not blanket-approved compositions |
| VG-12 | Salt-pan polygonal tessellation | On hold | No baseline use |
| VG-13 | Perceptual transparency using opaque color patches | Research direction | Color interaction studies |

The owner specifically corrected the earlier combined plate demonstration: rectangles and chevrons are **independently** approved for all four chapters. Do not combine them by default. The owner liked the original plate study, Albers-like preset and latest adjusted study. No fixed color proportion is required.

## 4. Reproducible study recipes

All coordinates below are normalized graphic units from the chat demonstrations, not measured mineral structures. Recipes specify appearance, not a new game module; later implementation must use shared theme foundations and game-local styling as required by AGENTS.md.

### VG-01: crystallographic modularity

Use a square cell of side 32 with four concentric squares. At layer j = 0..3, inset = 4*j and side = 32 - 8*j. On a 10-column × 3-row field, cell i uses palette[(i+j) mod palette.length] for layer j. Keep the palette order from section 2. This preserves the original approved modular study, including the spectral Tisarahla version. Variations in scale, phase and density are permitted for study; no need for every composition to be a grid.

### VG-02/03/04: stratification

Start with a geological-section macrostructure, not uniform stripes: a broad surface bed, a fine lamination zone, a pale continuous bed, a darker separating band, and a broader halite-inspired bed with fine vertical divisions. Vary thickness and spacing within the fine zone, and leave larger uninterrupted areas. Truncation can be implemented by clipping layers against a single oblique boundary; do not simply fill the entire field with decoration.

Reference Taghaza laboratory (320 × 248 field inside a 340 × 288 viewBox):

- Surface bed: 32 units, palette[2].
- Fine strata: 105 units; each band i has relative thickness w = 0.35 + 2.5*(0.5 + 0.5*sin(2.17*i))^2, normalized so thicknesses sum to 105. Cycle palette indices [2,3,1,0,2,4,1,0,3,2,0]. The original demonstration bends the bands near x = 192 + 12*sin(0.45*i), with a small step/displacement at the bend.
- Separating bed: 15 units, palette[3]; pale bed: 55 units, palette[1], with vertical divisions at 25-unit spacing; dark bed: 13 units, palette[4]; lower bed: 24 units, palette[2]. Preserve remaining space for transition/boundary marks.
- Geological layer counts, relative thicknesses and colors are art parameters. This is not a measured stratigraphic log.

### VG-05: periodic interaction

Use two local line gratings clipped to a defined plane: base period p, second period 1.07*p, rotate second grating by theta. Use approximately 1.15–1.2 unit line width and controlled opacity, rather than a full-screen noise texture. Small rotations can generate larger-scale moiré-like structures; use vector rendering and review at actual display/print size to avoid unintended sampling artifacts.

| Taghaza preset | Mode | Opacity | Rotation | Strata | Period | Displacement |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Initial refined study | Hybrid | 61% | -19° | 28 | 5 | 16 |
| Latest preferred configuration | Interference | 69% | -19° | 28 | 7.5 | 14 |
| Fine interference study | Hybrid | 42% | -5° | 36 | 3 | 8 |
| Mineral planes study | Layers | 76% | -24° | 15 | 8 | 25 |

The owner explicitly favored **Geology** and **Interference** modes of the Taghaza laboratory. Preserve the latest preferred configuration as reported in the design conversation; its exact slider state was not independently exported. Other rows are demonstration presets, not individually approved compositions. In Geology mode the optical layers are absent. In Interference mode restrict the second grating to a local clipped region, keeping broad beds legible.

### VG-06/07: translucent plate accumulation

In a 340 × 270 field, center the study at (170,135). Use one geometry per composition:

- Rectangle: corners (63,65), (277,65), (277,205), (63,205).
- Chevron: polygon (44,80), (170,108), (296,80), (296,170), (170,198), (44,170).
- Experimental slab: polygon (62,76), (263,65), (278,193), (74,206).

For plate i = 0..N-1, let k = i - (N-1)/2. Apply rotation k*r about the center, followed by translation (0.8*k*d, k*d). Paint with palette[i mod palette.length] and alpha a, using standard source-over compositing. Clip to field bounds. Base color is palette[0] except Walata, where the original demonstration used palette[1]. No outlines required. This recipe preserves the interactive lab's transformation order.

| Preset | Plates N | Alpha a | Rotation r | Displacement d | Shape | Status |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Original study | 15 | 0.28 | 1.6° | 3 | Rectangle | Approved preset |
| Albers-like | 8 | 0.61 | 3° | 5 | Rectangle | Approved preset |
| Latest configuration | 26 | 0.19 | 1.8° | 1 | Slab | Retain as experimental study (Tisarahla palette) |
| Mineral section | 27 | 0.19 | 0.4° | 2 | Slab | Demonstration only |

Use the approved rectangular and chevron families separately in each of the four chapter palettes. Applying an approved preset to a chevron is a legitimate study, not automatic approval of every generated output. Latest configuration values are transcribed from the preceding conversation; no independently exported state is available. The slab shape itself remains experimental.

The desired effect is intermediate tones generated by overlap. Albers-style perceived transparency can also be studied with opaque, explicitly chosen intermediate colors. Digital alpha compositing and geometric moiré are not simulations of wave interference or halite birefringence.

## 5. VG-08: expedition strata

**Approved concept:** a single continuous body of horizontal, slightly deformed layers with chapter colors accumulating from top to bottom. The owner found the appearance robust across parameter variations. Preserve the recognizable tapered outline, sparse editorial labels and continuous accumulation; do not replace it with a generic dashboard chart or polygon tiling.

Original study: 60 illustrative layers, with 25 initial, 10 mineral, 18 crossing and 7 final colored layers. These are compositional allocations, not assertions of actual chapter durations. Latest reported demonstration: baseline 61, deformation 50%, density 78%, two illustrative retreats, 77 layers. Those values are visual presets, not game outcomes or a calibrated robustness test. Each illustrative retreat added eight layers in the demo; actual retries must use the game's recorded days.

For reproducible prototype geometry, use an art field 340 × 240, background `#F5F2E8`, N layers and normalized index t=i/N. Define y=12+200*t. Each polyline joins:

- (14+28*t, y)
- (119+45*t, y+0.15*D*sin(0.23*i))
- (234-15*t, y-6+0.12*D*cos(0.35*i))
- (326-37*t, y+0.09*D*sin(0.30*i))

D is deformation on 0–100 scale. Stroke width = (200/N)*(density/100)*(1.4 if i mod 5 = 0 else 0.88); opacity 0.9. The original graphic uses small, derived green/mineral/red tints alongside the selected chapter tokens. Preserve the reference appearance as a study; derive any additional tones by compositing with the paper background for implementation. The original fixed 25/10/18/7 color boundaries are demo-only.

### Future data-driven mapping (not approved as quantitative encoding)

| Property | Candidate source |
| --- | --- |
| One layer per recorded day | Actual ordered day ledger; no invented missing days |
| Color | Documented journey phase |
| Line thickness | Camel condition |
| Layer spacing | Crew water reserve |
| Deformation / interruption | Recorded disruption or retreat |
| Final boundary | Actual ending / settlement status |

The mapping remains experimental. Choose a small number of independent, decodable visual channels and test readability before implementation. Null/unknown crew water must not be represented as zero. Do not add fictional days in Walata or Malli to complete the preferred silhouette; early closure must stop at the actual terminal stage. Retries add recorded days only, preserving order and actual travel phase. Maintain explicit numerical ledger and conventional accessible Crossing Mosaic, unless a replacement is independently approved. Keep safe arrival, delivered cargo and net return separately reported, as required by the design note; the artwork is not a composite score. No anticipated onward profits or undisplayed student data in the portrait.

## 6. Deployment hierarchy

| Context | Direction |
| --- | --- |
| Game identity / chapter openings | Nested-square modularity, geological structure, expressive chapter colors |
| Transitions | One approved plate family at a time; controlled rotation and optical superposition |
| Taghaza material studies | Geological sections, variable lamination, truncation, localized interference |
| Decision controls / ledger | Quiet editorial layout; numbers, labels and shape redundant with color; no interference behind text |
| Final expedition card | Data-driven stratigraphic portrait alongside legible ledger and outcome summaries |
| Character / setting illustrations | Refer to artifact and character registers; do not apply abstract visual approval to historical costume or portrait claims |

The existing shared theme is still the interface foundation; add game-local semantic and art tokens rather than hardcoding colors across scripts. Maintain contrast in light/dark modes and in print, and provide non-color indicators for resource states and errors. Animation, if implemented, must respect reduced-motion preferences; avoid rapid flashing, dense moiré behind text and unreadable subpixel patterns. Typography remains consistent across chapters; no new typeface selection is made by this register.

## 7. Evidence and comparison boundaries

This register preserves the design discussion, not a new historical literature audit. S01 in the historical source register supplies the medieval Taghaza salt-block and extraction context (relevant passages read in the existing register). Keep the following research leads for future source audit; they were discussed earlier, not reopened or fully verified in this documentation pass.

| Reference / locator | Visual research use | Boundary |
| --- | --- | --- |
| Ibn Battuta, 1352, S01 (Gibb 1929, pp. 317–323) | Salt beds, blocks and architecture | Historical description, not a measured cross-section |
| F. Mees (1999), [Taoudenni–Agorgott deposits](https://doi.org/10.1016/S0037-0738(99)00014-7) | Mineral textures and growth conditions | Nearby regional geological comparison; earlier abstract-level reading, full paper outstanding |
| Pająk & Pawlikowski (2013), [mineralogical investigation](https://journals.bg.agh.edu.pl/AUXILIARY/2013-16/aux2013-16-02.pdf), figures 2 and 4 (prior discussion locators) | Excavation landscape and layered deposits | Later regional comparison, not a Taghaza reconstruction; figures not rechecked in this pass |
| Meunier (1980), [Le commerce du sel de Taoudeni](https://doi.org/10.3406/jafr.1980.2010) | Salt basin and ruins | Later observations; no proof of medieval salt polygons |
| [Handbook of Mineralogy — Halite](https://www.handbookofmineralogy.org/pdfs/halite.pdf) | Cubic symmetry and material properties | Pure halite is optically isotropic; spectral graphics are artistic, not intrinsic birefringence |
| Lasser et al. (2023), [Salt Polygons and Porous Media Convection](https://doi.org/10.1103/PhysRevX.13.011025) | Alternative self-organizing geometry | General salt-pan mechanism; not site-specific medieval evidence; tessellation on hold |
| Josef Albers, *Interaction of Color* (1963), [Met catalogue lead](https://www.metmuseum.org/art/collection/search/737721) | Perceptual transparency, color interaction | Modern artistic research, not regional historical art; catalogue match not rechecked here |
| Thomas Lenk, *Schichtungen*; Carlos Cruz-Diez, *Chromointerférence* / *Physichromie* | Stacked plates, displacement and periodic interaction | Further art-historical research leads; no specific work or image cleared for reuse |
| Anni Albers, structural translucency; Tauba Auerbach, material transformation studies | Secondary textile and process comparisons | Research leads, not adopted historical motifs |

The owner-shared salt-pan photograph has unidentified location; do not attribute it to Taghaza. The owner-shared optical-color reference and earlier concept screenshots inform original compositions; image provenance/reuse permissions are not established. No external images, copied artworks, or source photographs are incorporated into this register. Use original procedural geometry; consult the artifact register's rights gate and record asset creator, source and licence before publishing assets.

## 8. Next review gates

1. Reproduce the selected standalone rectangle/chevron, geological section, variable lamination, truncation and interference studies at actual chapter dimensions; retain the original nested-square specimens. Inspect visually at desktop, mobile and print sizes. Do not treat combined plate compositions, tessellation, or experimental slab shapes as approved.
2. Develop a reusable local vector generator for the approved operations only when implementation is authorized. Confirm contrast, clipping, graceful scaling and reduced-motion behavior. Retain reference parameter presets; record any deliberately changed values.
3. Connect the expedition portrait to the accepted campaign's actual ordered daily ledger, with explicit stage and unknown-water handling; test early endings and repeated crossings. Validate aesthetic consistency and data legibility separately. Do not copy the closed expanded prototype's assumed durations into the current game.
4. Review historical context and rights for any new narrative imagery. Independent art-direction and implementation review required before release.

No game files, mechanics, character canon, scenario settings or assets are changed by this document.
