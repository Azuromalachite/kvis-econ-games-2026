# Week 4 illustration research — ILL-R01–R04

Research only; no playable assets replaced, no generated candidates released. The existing images are contributor-supplied AI-generated fictional historical reconstructions. The original source sheets are recovered by pinned Git references rather than duplicated in this repository.

| ID | Deliverable | Status |
|---|---|---|
| ILL-R01 | [Provenance](provenance.md) | Four original PNGs located; embedded metadata names ChatGPT / gpt-image. Exact backend, prompts, reference inputs, seed, and reuse permission remain unknown. |
| ILL-R02 | [Configuration](benchmark-config.json) + [bundle preparation](prepare.py) | 16 panel locations defined; original blob hashes checked at bundle preparation; notebook crops and hashes panels, with four globally withheld comparison panels. |
| ILL-R03 | [Style specification](style-spec.md) | Visual contract, scene briefs, recurring character descriptions, review criteria. |
| ILL-R04 | [Colab notebook](benchmark-colab.ipynb) | User-selected Approach B: SDXL + IP-Adapter and InstantStyle versus a text-only control. Implemented, GPU benchmark not yet executed. |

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

1. Download the committed `benchmark-colab.ipynb` from GitHub, then use Colab File → Upload notebook (private repository access may require downloading locally first).
2. Choose a GPU runtime. A T4 is a reasonable initial candidate; L4/A100 may be preferable if memory is insufficient. Availability, storage, RAM, runtime compatibility and speed are not guaranteed. The notebook uses fp16, CPU model offload and VAE tiling; no LoRA training.
3. Run the dependency installation cell; restart the runtime if requested. After authorization, explicitly set `AUTHORIZED_CLOUD_RESEARCH = True` in the configuration cell and upload the ZIP. The default `FULL_BENCHMARK = False` produces three smoke-test images for one scene/seed at 768×512, 15 steps.
4. If the smoke test succeeds, restart from the setup cell with `FULL_BENCHMARK = True` for 24 images (4 scenes × 2 seeds × 3 arms, 1152×768, 30 steps). Keep smoke and full runs separate. Each cell verifies prompt context length rather than silently truncating.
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
