# Week 4 illustration research — ILL-R01–R04

Research only; no playable assets replaced, no generated candidates released. The existing images are contributor-supplied AI-generated fictional historical reconstructions. The original source sheets are recovered by pinned Git references rather than duplicated in this repository.

| ID | Deliverable | Status |
|---|---|---|
| ILL-R01 | [Provenance](provenance.md) | Four original PNGs located; embedded metadata names ChatGPT / gpt-image. Exact backend, prompts, reference inputs, seed, and reuse permission remain unknown. |
| ILL-R02 | [Configuration](benchmark-config.json) + [bundle preparation](prepare.py) | 16 panel locations defined; original blob hashes checked at bundle preparation; notebook crops and hashes panels, with four globally withheld comparison panels. |
| ILL-R03 | [Style specification](style-spec.md) | Visual contract, scene briefs, recurring character descriptions, review criteria. |
| ILL-R04 | [Colab notebook](benchmark-colab.ipynb) | User-selected Approach B: SDXL + IP-Adapter and InstantStyle versus a text-only control. Original T4 smoke run completed; revised crisp-v1 rendering diagnostic awaiting execution. |

The original R04 hosted GPT Image benchmark is intentionally replaced by this local-inference comparison on Colab at the owner's request. This is a reproducible *style-transfer experiment*, not reproduction of the original ChatGPT images. ILL-R05/R06 quantitative and broader evaluation remain open.

## 1. Before any cloud processing

Confirm with Amnuayvit that the reference images may be processed in Colab and derivatives may be evaluated privately. Check the pinned SDXL, adapter and encoder terms; C2PA provenance does not establish reuse rights. No external image-generation API is used, but Colab is a third-party cloud runtime. If cloud processing is not approved, do not upload the bundle. No permission is presumed from this PR.

## 2. Prepare inputs from an authenticated checkout

From the repository root, on the research branch:

```bash
git fetch origin refs/pull/70/head
git cat-file -e 2a54b786ca1d5145a98a670ae8948b149dde5dc2^{commit}
python3 research/04/illustration/prepare.py --authorized --output /tmp/ill-reference-bundle.zip
```

On Windows PowerShell, replace `/tmp/ill-reference-bundle.zip` with a path outside the checkout, e.g. `"$env:TEMP/ill-reference-bundle.zip"`; quote the commit expression if necessary. If the source commit is absent after fetching PR #70, fetch the recorded exact commit or recover it from the original branch; never substitute compressed images without recording a new benchmark config. The script checks all four original Git blobs and PNG dimensions/framing. It creates a private ZIP outside the repository, without sending Git credentials to Colab. Existing source PNGs are unmodified. The opening image is excluded because its original provenance is incomplete.

## 3. Run on Google Colab

1. [Open the updated notebook in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/research/04-illustration-colab/research/04/illustration/benchmark-colab.ipynb). Alternatively, download the notebook and use Colab File → Upload notebook.
2. Choose a GPU runtime. A T4 is a reasonable initial candidate; L4/A100 may be preferable if memory is insufficient. Availability, storage, RAM, runtime compatibility and speed are not guaranteed. The notebook uses fp16, CPU model offload and VAE tiling; no LoRA training.
3. Run the dependency installation cell; restart the runtime if requested. After authorization, check `AUTHORIZED_CLOUD_RESEARCH`. `AUTO_PREPARE_BUNDLE` defaults to true and fetches exact registered original PNGs, validates Git blob hashes and builds the private ZIP in Colab. Alternatively, disable it and upload the prepared ZIP. Default `FULL_BENCHMARK = False` runs six crisp-v1 diagnostic images: old/new prompt × 768×512/15 steps or 1152×768/30 steps at all-layer IP-Adapter scale 0.6, plus text-only and InstantStyle controls at the new high-budget recipe.
4. If the diagnostic passes visual review, restart from the setup cell with `FULL_BENCHMARK = True` for 24 images (4 scenes × 2 seeds × 3 arms, revised prompt, 1152×768, 30 steps). Keep runs separate. Both tokenizers are checked before generation. The registered source configuration stays unchanged; the exact rendering experiment and prompt variants are recorded separately.
5. Download the private result archive. It contains manifests, cropped references, candidate PNGs, blind review copies and scoring CSV. The reviewer should receive only authorized blind materials, not the arm key. Keep all archives out of Git.

### Matched experimental arms

| Arm | Conditioning |
|---|---|
| text | adapter scale zero; same text, seed and pipeline |
| ip-all | full IP-Adapter, scale 0.6 |
| instant-style | style-associated up block only, scale 0.6 |

Each scene uses one reference from another act; none of the four comparison panels is ever used as adapter input. The held-out comparator provides a visual context for human review, not a pixel reconstruction objective. Correlated original sheets and the small number of scenes limit statistical inference.

## 4. Reproducibility and review

- Base: [SDXL 1.0 pinned revision](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/tree/ccad4bf04d201d554675b2beb211794819f1082f).
- Adapter: [IP-Adapter pinned revision](https://huggingface.co/h94/IP-Adapter/tree/d72ade57d443b8632a2f5f7413cb47e3f86ce535/sdxl_models); safetensors only, explicit image encoder.
- Implementation reference: [Diffusers 0.34.0 IP-Adapter / style and layout control](https://huggingface.co/docs/diffusers/v0.34.0/using-diffusers/ip_adapter#style-and-layout-control).
- Record original Git blobs and SHA-256, exact crop bounds, resized panel hashes, model/adapter revisions, dependency versions, Torch/CUDA/GPU, scheduler, feature extractor, prompts, negative prompt, seed, adapter layer scale, dimensions, steps, guidance, timing, output hash and failures. The model weights are pinned by repository revision, not by separately measured local file hashes. Colab supplies Torch and CUDA; runtime versions and pip freeze are retained rather than promising a fully locked environment. Exact output pixels across runtimes are not guaranteed.
- No quality conclusion before inference and independent blind review. Do not tune against held-out panels and then call the same panel set independent validation. Do not promote new images without historical/evidence review, creator attribution and applicable licence confirmation.

## Validation at submission

Original PNGs fetched and inspected in the repository connector, with chunk framing, dimensions, source identifiers and generator-family metadata checked. Playable reference art visually inspected. Notebook JSON structure, registered split and config references checked in the connector; no actual Colab GPU, dependency resolution, model loading, Python execution or browser validation claimed. GPU smoke run and review are outstanding. No gameplay or release changes.

### crisp-v1 rendering follow-up

The supplied initial T4 archive contained three successful 768×512, 15-step generations for Sijilmasa. The candidates showed smoother surfaces, softer backgrounds and weaker departure-scene adherence than the reference panels. The revision tests crisp material detail and background edge clarity, explicit scene conditioning in both text encoders, and suppression of haze/soft focus. It adds background edge, background texture and action-adherence scores and common-scale upper-field crops (not background masks). No artificial sharpening or literal pixel-art filter is applied. The prompt intervention and joint resolution/steps intervention are separately crossed, but resolution and steps are not individually identified. The inspected Sijilmasa holdout is now a diagnostic comparator, not an independent validation set. Revised outputs have not yet been generated or assessed.

## Follow-up: crisp-v2 (ILL-R07, R08, R14, R15)

[Open crisp-v2 in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/research/04-illustration-colab/research/04/illustration/crisp-v2-colab.ipynb) · [Experimental design, crop register, metrics and limitations](crisp-v2.md). The original notebook remains the crisp-v1 baseline. Default six-arm matched experiment and optional VAE diagnostic; full mode 48 images. New GPU results and independent review pending; CSD not implemented.

## Follow-up: crisp-v3 (ILL-R09A, R09B, R10, R17)

[Open crisp-v3 in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/research/04-illustration-colab/research/04/illustration/crisp-v3-colab.ipynb) · [Literature, matched controls, evidence and limitations](crisp-v3.md). Default ten matched candidates, full 80; one Plus model load, auto-prepared registered reference ZIP, per-image scales and target masks, early/late scheduling and paired evaluation. Earlier v2 run completed; new masked GPU execution and blind review pending. Preserve crisp-v1/v2.

## Follow-up: crisp-v4 (ILL-R11A, R13A, R19A)

[Open crisp-v4 in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/research/04-illustration-colab/research/04/illustration/crisp-v4-colab.ipynb) · [Experimental design, literature and compatibility blockers](crisp-v4.md). Four matched SDXL/RealVisXL checkpoint arms, two official StyleID-port pilots, and two optional StyleStudio arms (permission and memory gate). Default six planned outputs; optional teacher pilot needs separate confirmation. New execution unverified; no artwork or game changes.

## Follow-up: crisp-v5 (ILL-R13C, R13D, R13E)

[Open crisp-v5 in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/research/04-illustration-colab/research/04/illustration/crisp-v5-colab.ipynb) · [Design, literature and validation receipts](crisp-v5.md). v4 T4 archive verified (six completed arms); new 2×2 StyleID mechanism ablation, higher-res chunked attention, pre/post Lab chroma matching, legacy memory/export control. Default nine outputs plus content; optional exact v4 content replay and cross-chapter check. CPU diagnostic tests passed; new GPU run unverified.

## CPU-independent follow-up to crisp-v6

[CPU study and character continuity handoff](cpu-face-study.md) · [Standalone runner](face_sensitivity.py). R23C-04/R23E-02: 49 locally executed conditions, fixed regional metrics, 28-pair blind reviewer package; R23E-03 human ratings pending; R22A proposed character/content contract grounded in the merged register and current playable dialogue. No Colab changes, images, or new game assets.
