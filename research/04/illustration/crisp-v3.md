# crisp-v3 — multi-reference, multiscale, temporal and regional conditioning

[Open in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/research/04-illustration-colab/research/04/illustration/crisp-v3-colab.ipynb). Research only, keep original crisp-v1/v2 notebooks and exact source configuration unchanged. No gameplay assets or generated images committed.

## Evidence motivating the design

The supplied private crisp-v2 archive (ill-20261205T222344466668Z) completed six Sijilmasa candidates at seed 2718 and eight VAE round trips on Tesla T4. Reverified candidate, reconstruction, panel and crop SHA-256 receipts. Whole/upper fine-scale RMS ratios to development comparator: global full .783/.747, Plus full .859/.714, Plus background .096/.076, Plus material .244/.247, Plus style full .793/.591, Plus style material .398/.362. VAE reconstruction mean fine-detail retention at 768 and 1152 widths .843/.834, mean PSNR 25.13/28.65 dB. Qualitative inspection suggested reference content leakage, crop magnification and material mislocalization. Only one scene/seed and no completed blind human scores; metrics are composition-dependent, not style rankings.

## Literature and implementation decisions

- [Leveraging Diffusion Models for Stylization using Multiple Style Images](https://arxiv.org/abs/2508.12784), 2025: multiple style exemplars can reduce content leakage. Their statistical alignment method is not reproduced; our experiment isolates a simpler separately weighted image-attention sum, with a duplicate control.
- [StyleID](https://arxiv.org/abs/2312.09008), CVPR 2024: local K/V style injection and query preservation; motivates preserving scene-level references alongside small texture inputs, not treating a crop as a scene. No inversion or StyleID self-attention injection implemented.
- [InstantStyle](https://arxiv.org/abs/2404.02733), 2024: selective blocks can mitigate style/content entanglement. All arms retain the previously tested style-only up block; exact active processor names are audited. No feature subtraction.
- [Scheduled Style Injection](https://arxiv.org/abs/2605.26538), CVPRW 2026: temporal/layer-wise query-preservation scheduling in StyleID suggests testing timing; different mechanism from IP-Adapter scale, not proof that late conditioning improves our output. Use reversed linear schedules plus static baseline, matched in arithmetic mean rather than noise-weighted dose.
- [InstantStyle-Plus](https://arxiv.org/abs/2407.00788), 2024: spatial/structural control can preserve content. Reserve ControlNet and inversion for subsequent R12; coarse target-space masks here are not structural guidance.
- [Diffusers 0.34.0 IP-Adapter docs](https://huggingface.co/docs/diffusers/v0.34.0/en/using-diffusers/ip_adapter#masking), [callback docs](https://huggingface.co/docs/diffusers/v0.34.0/en/using-diffusers/callback), [pinned attention processor source](https://github.com/huggingface/diffusers/blob/v0.34.0/src/diffusers/models/attention_processor.py): one adapter, explicit image axis, one mask and weight per image, masked attention contributions added separately. All global conditions use all-white masks to retain the same aggregation path. Per-processor nested scale update is version-specific; resolve active blocks using public setter, assert shape/type/selection and audit executed scales. Callback is post-step; initialize first scale before generation and set next scale after every step.

## Arms and contrasts

All use Plus/ViT-H, registered SDXL, crisp-v1/v2 prompts, 1152×768, 30 steps, guidance 5, same CPU seeds, scheduler and style blocks. No new weights.

| Arm | Whole refs | Background crops | Timing | Crop mask |
|---|---|---|---|---|
| A | 1, zero scale | 0 | zero | none |
| B | 1 × .6 | 0 | static | none |
| C | same panel twice × .3 | 0 | static | none |
| D | 2 distinct × .3 | 0 | static | none |
| E | 2 × .2 | 2 × .1 | static | global |
| F | 2 × .2 | 2 × .2→0 | early | global |
| G | 2 × .2 | 2 × 0→.2 | late | global |
| H | 2 × .2 | 2 × .1 | static | outer bands |
| I | 2 × .2 | 2 × 0→.2 | late | outer bands |
| J | 2 × .2 | 2 × .1 | static | center band |

R09A D–C compares diverse vs repeated references; C–B checks duplicate split-weight aggregation (not guaranteed exact pixels). R09B E–D redistributes whole-panel weight to two local crops; this is a mixture intervention, not a pure scale effect. R10 F/G–E and G–F compare timing at matched mean crop weight; I–H tests timing with mask. R17 H–E and I–G compare restricted vs global spatial support (spatially integrated weight also changes); J–H is equal-area location control. A is a text-only comparator. Whole-panel weights stay constant during mixed-arm schedules.

Two distinct non-target chapters are selected deterministically from existing conditioning panels, retaining the original case reference. All four prior comparators excluded from every conditioning arm. Exact refs: Sijilmasa a4-q2/a3-q2; Taghaza a1-q2/a3-q2; Tisarahla a4-q4/a1-q2; Walata a3-q2/a1-q2. Each mixed arm includes the registered background crop from each selected panel. Fabric crops deliberately excluded from generation to avoid wrong-material effects in this minimal experiment. Target masks are independent of comparators: outer quarter-width bands vs central half, each 50% of area. They are coarse spatial hypotheses, not semantic background/foreground segmentation; a mask can affect neighboring regions indirectly. R17 semantic localization remains open. A future generated-layout mask or annotated target layout would be a separate experiment. No chapter graphic palette overwritten.

Default: 10 images, Sijilmasa/2718. Full: 80 images, 4 cases × 2 seeds × 10 arms. One model load. Reference ZIP auto-prepared after authorization. No VAE repeat. Save reference plan with input/mask hashes, exact scheduler and processor receipts, actual per-step scale traces and output hashes, partial completion/failure records. Evaluate whole/upper descriptors, paired contrasts, side/center residual energy, and blind human rubric including leakage, apparent scale and localization. Common reference bank is identical for all evaluators; individual arm inputs and masks not disclosed. No calibrated style score or automatic winner. User must review before full mode.

## Validation

Offline rechecked uploaded archive 6 candidate/8 VAE/16 panel/8 crop SHA-256 receipts. Reproduced reference selection and schedule/mask arithmetic against actual config: 40 case/arm selections, ten schedule means, reversed early/late sequence, complementary equal-area masks, expected 80 full outputs. Notebook JSON structure and arm definitions checked after connector round-trip. Runtime guard checks exact dependency version, active block names, embedding/mask dimensions, processor scales and number of executed callbacks; actual Diffusers multi-image/callback execution, Python notebook end-to-end execution and GPU memory not tested locally. Original v2 Plus and global inference completed on T4; this does not verify the new masked path. Do not claim performance gain until crisp-v3 runs and review is complete. No independent holdout or CSD yet.
