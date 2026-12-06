# crisp-v5 — StyleID resolution, mechanism and color (ILL-R13C/D/E)

[Open in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/research/04-illustration-colab/research/04/illustration/crisp-v5-colab.ipynb). Research only. Keep all v1–v4 notebooks, registered source configuration and existing artwork intact. No images committed. Confirm contributor processing permission and applicable model terms.

## Motivation and literature
The supplied private crisp-v4 archive completed six native/StyleID arms on Tesla T4; independently checked six candidate and sixteen reference hashes. StyleStudio was disabled. F (StyleID gamma .30) upper-field RMS ratios vs development comparator at sigma 1/2/4 were .9403/.9927/.9859, vs .8645/.8365/.8661 for RealVisXL content C. This is not a validated style metric; one scene/seed, no blind scores, old JPEG path and composition effects. The actual v4 source patch and Euler scheduler receipt were checked. Neither visual quality nor semantic material localization is established.

- Chung et al., [StyleID, CVPR 2024](https://openaccess.thecvf.com/content/CVPR2024/html/Chung_Style_Injection_in_Diffusion_A_Training-free_Approach_for_Adapting_Large-scale_CVPR_2024_paper.html). Initial latent AdaIN transfers global color statistics; self-attention K/V injection and query preservation transfer local appearance. Use the official Diffusers port's existing `--without_init_adain` and `--without_attn_injection` switches instead of reinventing the method. Port is not the paper's original implementation.
- Gatys et al., [Preserving Color in Neural Artistic Style Transfer (2016)](https://arxiv.org/abs/1606.05897), [Controlling Perceptual Factors in Neural Style Transfer, CVPR 2017](https://arxiv.org/abs/1611.07865): separate color and rendering, investigate color matching and luminance-only transfer. Our conservative implementation aligns global CIELAB a*/b* marginal means/std to content with bounded scaling [0.5,2], preserving source L* before conversion. Not exact covariance matching, not local color preservation. Evaluate realized color and luminance after gamut conversion. Compare pre-reference vs post-output intervention rather than assume that disabling AdaIN alone solves color leakage.
- [PyTorch attention documentation](https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html): optimized kernels reduce transient attention storage; here explicitly chunk the query axis of the upstream math attention for minimal algorithmic drift. Do not claim use of FlashAttention/SDPA in patched attention operation. Full K/V preserved; score rows independent. This is not a linear-complexity method, and stored features, native UNet and VAE still consume memory.

## Design

Same upstream MIT StyleID commit d4ea655dc1f7b19e0eac9553ad087132d18bb96f, SD1.5 mirror revision 451f4fe16113bff5a5d2269ed5ad43b0592e9a14, DDIM 20, gamma .30, temperature 1.5, default layers. Use generated RealVisXL content at 1152x768 from v4 recipe (same checkpoint, base Euler scheduler, prompts, seed). Optional REUSE_V4_CONTENT uploads previous private ZIP; only exact known Sijilmasa PNG with SHA-256 e6cfa327f3467c1aae270934684d0d2175f08bb3e503131a17854d8f57b60b76 is accepted. This is preferable for comparing v4 to v5. All other content regenerated; not guaranteed bitwise equal. No holdout conditioning. No new art palette specification; content color is a provisional target, not historical or art-direction ground truth.

| Arm | Resolution | AdaIN | Attention | Color handling | Memory path |
|---|---|---|---|---|---|
| A | 576x384 | off | off | none | chunked |
| B | 576x384 | on | off | none | chunked |
| C | 576x384 | off | on | none | chunked |
| D | 576x384 | on | on | none | chunked |
| E | 768x512 | off | on | none | chunked |
| F | 768x512 | on | on | none | chunked |
| G | 576x384 | on | on | pre-match style chroma | chunked |
| H | 576x384 | on | on | post-match D chroma | deterministic postprocess |
| L | 576x384 | on | on | none | legacy unchunked |

A is inversion + reverse reconstruction (not the VAE-only test). B-A, C-A, D-B, D-C, D-C-B+A estimate mechanism differences and interaction within a fixed input and resolution. E-C and F-D compare higher res using same chunked path. No high-res reconstruction control yet. G-D compares preconditioning; H-D isolates deterministic postprocessing, not a diffusion intervention. L-D is implementation drift/memory check. L retains native JPEG as well as native PNG to separate export effects from chunking; v4 JPEG-converted PNG is not the same format as v5 native PNG. Both low/high comparisons can be composition-dependent.

Default one case/seed, eight StyleID subprocesses, one derived output, one content image = 10 planned records. CROSS_CHAPTER_CHECK true adds D/G/H and content at seed 2718 for the remaining three chapters (22 total records), FULL_BENCHMARK true runs all nine profiles and content across four chapters/two seeds (80 total). Select only default until memory and ablations reviewed.

## R13C implementation
Retain v4 float CLI, pinned safetensors, CPU feature storage and no deep-copy changes. Patch upstream attention_op with exact unique anchors, split query rows into chunks of 256 with identical full K/V and original get_attention_scores math; return projected Q/K/V without computing discarded attention output on two capture calls. Legacy chunk=0 restores original attention math and full discarded computations. Store native PNG before conversion, preserve legacy JPEG, record torch CUDA peak allocated/reserved and Linux process peak RSS per subprocess. Run actual patched function CPU preflight inside Colab with Diffusers Attention, arbitrary nondivisible chunk length and query temperature; verify same projections and tolerance. Archive patch and logs. Individual failures recorded; high-resolution failure does not stop unrelated arms. Upstream standalone process still loads SD1.5 once per arm, captures large CPU feature stores and decodes intermediate latents; this is deliberately a minimal optimization, not fully optimized feature caching. T4 high-res success unknown.

## Evaluation
Retain common-size multiscale texture descriptors, paired contrasts and factorial interaction; measure actual resized-content and output ratios, Lab chroma mean/std distances, memory/time, JPEG-vs-PNG MAE and texture. Native images and common-scale boards in blind archive; human evaluation of narrative, material/texture, palette, leakage and anatomy remains primary. No independent validation set; previous comparators all development-only. No claims of perfect global/local color preservation, improved fidelity or historical authenticity.

## Validation receipt
- Supplied v4 archive: six output and sixteen panel SHA-256 receipts verified, successful completion record and actual upstream patch inspected, base scheduler receipt EulerDiscreteScheduler confirmed. 
- CPU local PyTorch 2.10.0 test (random float32 4x71x8 Q/K/V, temperature 1.5, 13-query chunks): full-vs-chunked output maximum absolute error 0.0. This tested equivalent math, not actual patched Diffusers GPU operation.
- OpenCV 4.13.0 local chroma tests passed finite and identity checks. Retrospective post-chroma correction of archived v4 F against resized C: Lab a*/b* mean distance 6.6000 -> .1050, realized mean absolute L* change .1249 on 0–100 scale, boundary pixel fraction .00561. This is a diagnostic postprocess on an old JPEG-derived output, not an executed v5 arm or proof of better style.
- Notebook JSON round-trip and exact upstream patch target uniqueness checked; corrected whitespace mismatch before submission. Runtime guards compile patches and test actual attention function. No new Colab/GPU execution, high-resolution feasibility, complete notebook Python syntax compilation or blind scoring performed here. R13C/D/E implemented as experiments, not resolved research questions. Keep draft pending actual results.
