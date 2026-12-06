# ILL-R03 — Painted narrative style contract

Based on visual inspection of all five playable assets, not a recovered original prompt. Keep separate from the geometric artwork system (see [visual grammar](../art-direction/visual-grammar.md)), and cross-check recurring roles and props against the [character register](../art-direction/character-register.md) and [artifact register](../art-direction/artifact-register.md). The reference set depicts fictional reconstructions of medieval trans-Saharan trade; material and costume choices are visual continuity references, not authenticated 1352 evidence.

| Dimension | Observed treatment | Preserve / avoid |
|---|---|---|
| Surface | Dense fine-grained, textured, painterly surfaces; soft but legible edges | Maintain material texture without turning everything into noisy canvas or glossy photo |
| Figures | Naturalistic proportions, expressive but quiet gestures, recurring apprentice and older mentor | Brown tunic/slate-blue scarf and leather pouch; cream turban/gray beard/rust-red robe; no forced identity claim |
| Composition | Alternating medium conversations, hand/object closeups, wide arrivals/departures | New single 3:2 landscape frame, foreground figures with readable objects, no collage or copied arrangement |
| I · Sijilmasa | Warm ochre adobe, palms, textured textiles, dappled daylight | Warm domestic intimacy and trade preparation |
| II · Taghaza | Bright white salt, pale blue sky, warm tan leather, rust/blue garments | Material contrast and harsh light; avoid generic sandy dune imagery |
| III · Tisarahla | Rocky arid landscape, dusty lavender sky, deep blue night and a small warm camp fire | Atmospheric depth, restrained nocturnal contrast (match Ibn Battuta S01 fires; avoid anachronistic modern lanterns) |
| IV · Walata | Terracotta earthen architecture, rust and beige garments, small gold highlights | Warm market intimacy, dusk transition |
| Historical control | [Character register](../art-direction/character-register.md) and [artifact register](../art-direction/artifact-register.md) | Check claims independently; no modern props, fantasy embellishment or invented documentary certainty |

Fixed prompt components and four scene briefs are in [benchmark-config.json](benchmark-config.json). The brief is deliberately content-specific and the same across matched generation arms. The held-out panel is a style/context comparator, not a ground-truth target whose exact pixels should be copied. The 16 panels are correlated within and across sheets; no claim of statistical independence.

## Human review rubric (0–3 per criterion, before viewing arm labels)

Painterly surface; color and atmosphere; character continuity when visible; scene and object fidelity; historical plausibility; novelty relative to reference; anatomical/object defects. Mark historical uncertainty separately. Reject broken hands, impossible balances, duplicated bodies, recognizable copying, inaccurate key props, anachronism, or collage artifacts. Character preservation is assessed, not assumed from IP-Adapter. Rank by joint visual compatibility and scene fidelity, not raw similarity alone. ILL-R06 quantitative embeddings/texture and independent review remain future tasks.
