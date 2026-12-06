# ILL-R01 — Original source and generator provenance

Recovered all four contributor PNGs from [PR #70 head](https://github.com/Azuromalachite/kvis-econ-games-2026/tree/2a54b786ca1d5145a98a670ae8948b149dde5dc2/research/04/act-1), not copies reconstructed from the compressed playable assets. Each original is 1536×1024, a 2×2 sheet. Exact source/delivery Git blobs and paths are in [benchmark-config.json](benchmark-config.json). Existing WebP sheets and opening were visually inspected. See [PR #76](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/76) and [source register](../literature/source-register.md).

## New metadata evidence (2026-12-06)

Fetched all four original PNGs in full, parsed PNG chunk framing and checked terminal IEND; each contains IHDR, caBX, IDAT and IEND. No tEXt, iTXt, zTXt or eXIf chunks. The embedded caBX payload in **all four** contains the C2PA action software-agent strings ChatGPT and gpt-image, and claim generator name OpenAI Media Service API. Act I's action record contains 2026-12-04T15:20:03.132284316Z. This is embedded metadata evidence of generator family, not independent cryptographic signature verification or exact backend model identification. No original prompt, seed, reference inputs, settings or model snapshot recovered. No claim that every possible metadata field was decoded. Opening image provenance remains unresolved. Do not strip or alter original files; cropped derivatives are separate, hashed, attributed research inputs.

| Act | Original bytes | Git blob |
|---|---:|---|
| I | 3,642,735 | 54b2c8c572d42510f661a4228fb47edb68922b89 |
| II | 3,577,981 | 7950249d12546243c906c216d160f7ec8e56a42d |
| III | 3,553,147 | 2fc1ce9230b50fe5f05f08216f21e43ea6200768 |
| IV | 3,520,932 | d1b1abef597c1ef7d140594d66011fbc0860eb31 |

## Contributor confirmation status (pending written sign-off)

Contributor: **Amnuayvit Thitibordin (`@Antooooon125`)** (original PNG deliveries recorded in PR #70 and `benchmark-config.json`).

Written contributor confirmation for cloud processing, derivative evaluation, and redistribution remains **pending**; the questions below are not yet answered on record:
- Can you share the original generation conversations or exact prompts, any uploaded references, and the model/product label used? Did the sheets use edits or successive reference images?
- Can you confirm permission to use the originals for local/Colab reference-conditioned experiments, whether uploads to a cloud runtime are acceptable, and how new generated images may be credited and distributed under the game's licence?
- Can you identify the original opening panorama and any additional uncompressed scenes?

**Governance record:** Private exploratory Colab test runs (`crisp-v1`..`v5`) were executed during branch development prior to logging written contributor confirmation; zero generated or reference binaries were committed to Git. Further cloud uploads, production asset replacement, training, or derivative publication are **paused** until Amnuayvit Thitibordin's written confirmation and applicable generation-service terms are recorded here. C2PA metadata is not a licence. The notebook retains an explicit `AUTHORIZED_CLOUD_RESEARCH = False` gate before any cloud processing.
