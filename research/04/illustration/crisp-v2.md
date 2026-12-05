# crisp-v2 — adapter and local texture diagnostic

Research-only follow-up to PR #86. [Run in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/research/04-illustration-colab/research/04/illustration/crisp-v2-colab.ipynb). Keep the original benchmark and artwork register unchanged.

## Scope and evidence
- **ILL-R07:** original bigG/global adapter vs Plus/ViT-H patch-conditioned adapter, and style-selective Plus variants. Both weights are from the existing pinned h94/IP-Adapter revision. Same SDXL base, scheduler, crisp-v1 prompts, 1152×768, 30 steps, guidance 5, CPU seed. Scale 0.6 is numerically matched, not calibrated across architectures. The encoder and learned adapter both change; do not attribute all differences to patch features alone.
- **ILL-R08:** eight manually inspected 128×128 square crops from the four original conditioning panels, with source panel hashes, coordinate bounds, labels and generated crop hashes. Background and material patches are texture-dominant, not exact semantic masks. Some contain incidental figure/object edges. No comparator is fed into generation. Only coordinate metadata is committed.
- **ILL-R14:** standalone registered SDXL VAE, float32, posterior mode, tiled encode/decode at 768×512 and 1152×768. Eight planned reconstructions, four source panels × two scales. PSNR and common-size residual-energy retention; no diffusion or artificial sharpening. VAE test identifies a possible representational bottleneck, not an upper bound for novel image generation.
- **ILL-R15:** multiscale Gaussian residual RMS (sigma=1,2,4), 64×64 local RMS percentiles, gradient density and axis balance, luminance and RGB means/standard deviations; whole-image and upper-field measurements. Per-feature differences and ratios to matched development comparator; median absolute log residual ratio as a texture-only diagnostic. Human blind rubric and native PNGs remain primary. CSD (Somepalli et al.) is a candidate follow-up, not implemented here; pin and validate a checkpoint and license first.

## Arms
| Arm | Adapter | Input | Scale |
|---|---|---|---|
| A | original global | full panel | 0.6 |
| B | Plus | full panel | 0.6 |
| C | Plus | background crop | 0.6 |
| D | Plus | material crop | 0.6 |
| E | Plus | full panel | up block_0 [0, 0.6, 0] |
| F | Plus | material crop | up block_0 [0, 0.6, 0] |

Default: Sijilmasa, seed 2718, six arms. Full mode: four cases, two seeds, six arms = 48 candidates. VAE reconstruction is independent of generation. Run in fresh GPU runtime; authorize before retrieval, auto-prepare reference ZIP, inspect crop preview, run VAE and generation, export. Families load sequentially to limit memory; report failures and partial results, never infer success from planned count.

A↔B estimates the joint adapter+encoder intervention; B↔C/D estimates crop strategy conditional on Plus; B↔E and D↔F estimate selective scaling conditional on reference type. No background/style-only arm or scale sweep in this minimum design. Crops have differing local colors and semantics; style transfer may change palette or leak content. Do not treat numerical scale equality as equivalent strength. Chapter graphic palettes remain separate.

## Existing crisp-v1 archive: retrospective metric check
Supplied private run ill-20261205T214818733190Z contained 24 successful candidates, 16 source panels. Verified all 40 file SHA-256 receipts and exercised descriptor calculations against actual images and synthetic flat/checker/blur controls locally. The following values are medians across 8 images per arm, not new model results. Ratios below/above one indicate lower/higher residual energy vs comparator. Distance is median across images of the within-image median absolute log ratio across three scales.

| Arm | Region | n | distance | sigma1 ratio | sigma2 ratio | sigma4 ratio |
|---|---|---:|---:|---:|---:|---:|
| InstantStyle | whole | 8 | .3160 | .7222 | .7222 | .7624 |
| InstantStyle | upper | 8 | .3574 | .7024 | .6984 | .7289 |
| IP-all | whole | 8 | .1646 | .8009 | .8486 | .9054 |
| IP-all | upper | 8 | .1943 | .7682 | .8234 | .8687 |
| Text | whole | 8 | .2174 | 1.0677 | .9773 | .9708 |
| Text | upper | 8 | .2751 | .9809 | .9218 | .9168 |

Upper field is not a segmented background; comparison is composition-dependent. Text control has strong edges without the intended material appearance. These values cannot be used as a sole ranking. All four held-out panels have now been inspected during development, so are development comparators. Preserve independent future scene set and blinded human reviews before claims about generalization. No images from the uploaded archive committed.

## Literature and implementation references
- Ye et al., [IP-Adapter](https://arxiv.org/abs/2308.06721); [registered weights](https://huggingface.co/h94/IP-Adapter/tree/d72ade57d443b8632a2f5f7413cb47e3f86ce535/sdxl_models); [Diffusers 0.34.0 IP-Adapter and style/layout control](https://huggingface.co/docs/diffusers/v0.34.0/using-diffusers/ip_adapter).
- [StyleID, CVPR 2024](https://github.com/jiwoogit/StyleID): motivates local appearance features; the notebook does not implement attention injection.
- [Somepalli et al., Investigating Style Similarity in Diffusion Models, ECCV 2024](https://doi.org/10.1007/978-3-031-72848-8_9): learned style descriptors are a separate next evaluation axis; [recent critique](https://arxiv.org/abs/2605.09030) cautions against interpreting raw CSD cosine as absolute style fidelity.
- [Diffusers AutoencoderKL](https://huggingface.co/docs/diffusers/main/api/models/autoencoderkl): direct encode/decode test in fp32.

## Validation and remaining blockers
Notebook JSON assembled from the working crisp-v1 setup, with new generation and evaluation cells. Crop boxes manually reviewed on actual normalized panels, and local descriptor logic exercised on archived outputs. No new GPU inference, VAE model load, ViT-H weight download, or real Colab end-to-end execution performed here. Confirm checkpoint availability and encoder terms, assess T4 memory, inspect all receipts and complete human evaluation. CSD remains open. No automatic promotion or merge.
