# Week 4 illustration research — ILL-R01–R04

Research only; no playable assets replaced, no generated candidates released. The existing images are contributor-supplied AI-generated fictional historical reconstructions. The original source sheets are recovered by pinned Git references rather than duplicated in this repository.

| ID | Deliverable | Status |
|---|---|---|
| ILL-R01 | [Provenance](provenance.md) | Four original PNGs located; embedded metadata names ChatGPT / gpt-image. Exact backend, prompts, reference inputs, seed, and reuse permission remain unknown. |
| ILL-R02 | [Configuration](benchmark-config.json) + [bundle preparation](prepare.py) | 16 panel locations defined; original blob hashes checked at bundle preparation; notebook crops and hashes panels, with four globally withheld comparison panels. |
| ILL-R03 | [Style specification](style-spec.md) | Visual contract, scene briefs, recurring character descriptions, review criteria. |
| ILL-R04 | [Colab notebook](benchmark-colab.ipynb) | User-selected Approach B: SDXL + IP-Adapter and InstantStyle versus a text-only control. Exploratory Colab runs paused pending written contributor cloud-processing sign-off (see `provenance.md` and iteration log below). |

The original R04 hosted GPT Image benchmark is intentionally replaced by this local-inference comparison on Colab at the owner's request. This is a reproducible *style-transfer experiment*, not reproduction of the original ChatGPT images. ILL-R05/R06 quantitative and broader evaluation remain open.

## 1. Before any cloud processing

Written confirmation from **Amnuayvit Thitibordin (`@Antooooon125`)** for cloud processing and derivative evaluation remains **pending** (see [provenance.md](provenance.md)). Check the pinned SDXL, adapter and encoder terms; C2PA provenance does not establish reuse rights. No external image-generation API is used, but Colab is a third-party cloud runtime. Private exploratory test runs (`crisp-v1`..`v5`) were executed during branch development prior to formal written confirmation (zero binaries committed); **further cloud uploads, generation runs, and asset replacement are paused until written contributor approval is recorded in `provenance.md`**. No permission is presumed from this PR.

## 2. Prepare inputs from an authenticated checkout

From the repository root, on the research branch:

```bash
git fetch origin refs/pull/70/head
git cat-file -e 2a54b786ca1d5145a98a670ae8948b149dde5dc2^{commit}
python3 research/04/illustration/prepare.py --authorized --output /tmp/ill-reference-bundle.zip
```

On Windows PowerShell, replace `/tmp/ill-reference-bundle.zip` with a path outside the checkout, e.g. `"$env:TEMP/ill-reference-bundle.zip"`; quote the commit expression if necessary. If the source commit is absent after fetching PR #70, fetch the recorded exact commit or recover it from the original branch; never substitute compressed images without recording a new benchmark config. The script checks all four original Git blobs and PNG dimensions/framing. It creates a private ZIP outside the repository, without sending Git credentials to Colab. Existing source PNGs are unmodified. The opening image is excluded because its original provenance is incomplete.

## 3. Run on Google Colab

1. [Open the baseline notebook in Colab](https://colab.research.google.com/github/Azuromalachite/kvis-econ-games-2026/blob/main/research/04/illustration/benchmark-colab.ipynb). Alternatively, download the notebook and use Colab File → Upload notebook.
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

Original PNGs fetched and inspected in the repository connector, with chunk framing, dimensions, source identifiers and generator-family metadata checked. Playable reference art visually inspected. Notebook JSON structure, registered split and config references checked in the connector. A private initial T4 smoke run completed outside Git (see iteration log); independent blind review of that smoke remains outstanding, and further cloud runs are paused pending written contributor sign-off. Connector-side checks do not claim Colab dependency resolution, model loading, or browser validation of later notebook revisions. No gameplay or release changes.

## Exploratory iteration log (archived in Git history)

Per `AGENTS.md` Rule 8, only the canonical reproducible baseline notebook (`benchmark-colab.ipynb`) and the locally executed CPU sensitivity runner (`face_sensitivity.py`) are kept on `main`. Earlier exploratory Colab notebooks (`crisp-v2`..`crisp-v6`) and per-iteration drafts remain recoverable in Git history (`f6c0ef4` on the research branch).

| Iteration | Scope | Execution & review status |
| --- | --- | --- |
| `crisp-v1` (`benchmark-colab.ipynb`) | 2×2 prompt × budget diagnostic + text / InstantStyle controls | Initial T4 smoke run completed; revised crisp diagnostic & blinding hardened (`secrets.randbits(64)`, common-scale `768×512` blind copies); further cloud runs paused pending contributor sign-off |
| `crisp-v2`..`v5` (Git history `f6c0ef4`) | Adapter/crop/mask ablations, RealVisXL/StyleID cross-method screen, StyleID 2×2 & Lab chroma | Private exploratory T4 runs executed during branch development (zero binaries committed); independent blind human review not completed |
| `crisp-v6` (Git history `f6c0ef4`) | Single-scene anatomy/face graft notebook | Superseded one-off experiment (pruned from working tree) |
| CPU sensitivity & continuity ([cpu-face-study.md](cpu-face-study.md), [face_sensitivity.py](face_sensitivity.py)) | R23C-04 / R23E-02–03 / R22A: 49 local CPU conditions, 28-pair blind package, character continuity proposal | Locally executed (49 conditions, zero cloud/GPU); human blind ratings & owner review of R22A proposal pending |
