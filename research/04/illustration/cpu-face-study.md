# CPU-independent follow-up to crisp-v6 (R23C-02–04, R23E-02/03, R22A)

Research only. Source images remain private; no game art, dialogue, canon, or mechanics changed. The existing v5 Sijilmasa/2718 development pair is fixed, not an independent evaluation set. The content already has an incorrectly adult-looking apprentice. Superseded exploratory Colab notebooks (`crisp-v2`..`crisp-v6`) were pruned from the working tree per `AGENTS.md` Rule 8 and remain recoverable in Git history (`f6c0ef4`).

## R23C — sensitivity and classical restoration

The standalone [face_sensitivity.py](face_sensitivity.py) is a locally executed CPU runner; no Colab, GPU, network or model loading needed. Requires Python, NumPy, SciPy, OpenCV and Pillow. Reproduce with:

    python face_sensitivity.py ill-20261206T012904697212Z.zip face-sensitivity-results

Use a new output directory and the privately held exact archive; do not publish the artwork or private review ZIP. Two independent source PNG SHA-256 checks and exact dimensions precede processing. Original mask boxes are fixed from v6; actual intervention halos vary but evaluation eye/face cores and transition ring are fixed. Multiscale luminance graft preserves stylized low-frequency lightness and chroma while importing content fine and variable mid-scale residuals. Screened Poisson minimizes source luminance-gradient mismatch plus lambda times target-value mismatch with target Dirichlet boundary, then blends within the soft support. See Burt & Adelson (1983), [multiresolution spline](https://persci.mit.edu/pub_abstracts/spline83_abs.html); Pérez et al. (2003), [Poisson image editing](https://doi.org/10.1145/882262.882269); Gatys et al. (2017), [Controlling Perceptual Factors](https://arxiv.org/abs/1611.07865). These motivate the pilot, not exact reproductions of their algorithms.

Plan: base/copy, 27 multiscale cells (halo 6/10/16, sigma 2/4/6, mid-band fraction 0/.5/1), 12 Poisson cells (same halos, lambda 0/.04/.16/.64), eight one-factor mask shifts (+/-3 pixels along each axis at the prior M3/Q2 recipes). 49 total, all completed. Each intervention preserves every pixel outside its own mask support. This is not equal support across halos. Fixed-ring gradient delta is a descriptor of change, not an objective seam score.

| ID (10px halo) | Worst of two eye gradient cosines | Worst face Lab chroma MAE to style | Fixed-ring gradient delta |
|---|---:|---:|---:|
| base | .5092 | 0 | 0 |
| copy | 1.0000 | 5.6629 | 3.4167 |
| M-h10-s4-m0 | .8512 | .1911 | 1.9311 |
| M-h10-s4-m0.5 | .9589 | .1987 | 2.4859 |
| M-h10-s4-m1 | .9930 | .2239 | 3.1519 |
| Q-h10-l0 | .9980 | .5609 | 3.2936 |
| Q-h10-l0.04 | .9964 | .2247 | 3.0989 |
| Q-h10-l0.16 | .9836 | .2060 | 2.7964 |

M3 and Q2 retain high structural correspondence after the four registered shifts (minimum worst-eye cosines .9930 and .9962 respectively). Not evidence of arbitrary pose/segmentation robustness. At 6/10/16px halo, support sizes 5638/7382/10386 pixels; multiscale fixed-ring delta range 1.119–1.915 / 1.931–3.223 / 2.867–4.675 respectively. Wider support changes more of the fixed ring; this alone cannot decide visual seam quality. Consider 6px as an additional blind sensitivity contrast in the next round, without selecting a winner from a metric. All methods may inherit content defects.

## R23E — per-character review

Per-face (left/right image position, not character identification) eye gradient cosine and gradient norm ratio, face chroma and coarse-lightness deviations to stylized base, fixed-ring gradient delta and actual mask support; no pooled score. Cosine favors copying by construction, gradient ratio complements its amplitude insensitivity. No anatomical classifier or independent ground truth. In this pair, base eye cosines .6732/.5092 show why an average obscures the worse face. A high score does not establish correct age, pupil shape, gaze or historical accuracy.

The runner exports eight preselected balanced candidate profiles with neutral IDs and all 28 unordered pairs, randomized side/order with a fixed seed. Full scenes and nearest-neighbor facial crops; private unblinding key stored outside the reviewer directory. Eye-integrity rating and separate preferences for eyes, style, seams and whole image; tie and uncertainty permitted. Reject obviously distorted eyes, inspect both faces and lock ratings before revealing labels. The reviewer-only ZIP is made privately from the blind directory; no scores filled or visual winner claimed. Pair selection was specified in the code before this sweep, but previous pilot outcomes were known (exploratory, not preregistered confirmatory). More than one reviewer, additional scenes and independent images remain required.

## R22A — character continuity handoff

Source: merged [character register](https://github.com/Azuromalachite/kvis-econ-games-2026/blob/main/research/04/art-direction/character-register.md) blob d0e5c6c48da0ca2b2eca0174461ede7770b38ee1, current playable [Act I script](https://github.com/Azuromalachite/kvis-econ-games-2026/blob/main/projects/04/act-1.js) blob eeaf6b2fb91baf611b57fa16bad64c8f27c40b7d, [chapter script](https://github.com/Azuromalachite/kvis-econ-games-2026/blob/main/projects/04/chapter.js) blob 0a31c9bf8899266e6b42b9808c67a3f00b921544. The register's F/H/P distinction remains binding. Current game confirms mentor/apprentice relationship, family ledger and named dialogue; register's proposed ages (Tariq 17–21, Idris 45–60) are P, not established canon or historical evidence. Prior prompts' curly hair/blue scarf/brown tunic and gray beard/cream turban/rust robe are experimental visual cues, not historically supported garments or mandatory canon.

Proposed content generation contract for owner review:
- C01 Tariq: visibly young adult apprentice (prefer explicit 19-year-old *proposal* for future generation, not a minor), inexperienced learner, distinct face and stature from Idris, modest travel clothing and ledger/purse when appropriate. Avoid rendering a second older merchant. No assigned ethnic traits or inferred ancestry.
- C02 Idris: visibly older mentor (provisional 52-year-old), practical garments, gray beard as experimental continuity cue, experienced posture. Do not force ethnic appearance or conflate with another role.
- Distinguish both through relative age, silhouette, recurring clothing layers and scene role, not caricature. Do not force hair visibility where appropriate headwear covers it. Review character silhouettes/expressions and historical clothing research before locking any design. Treat palettes as chapter-specific lighting and pigments, not character identity alone.
- C03 mother belongs to Act I family scene; C04 father is absent, do not invent portrait or fate. C05 salt worker has expertise and coercive labor context; avoid reducing labor to scenery. C06 guide stays; C07 takshif rides ahead with letter. C08 Walata merchant and C09 conditional buyer not assumed identical or separate until narrative owner resolves. C10/C11 conditional roles not depicted as inevitable.

| Chapter | Scene-level checks grounded in playable scripts | Future illustration pilot (proposal) |
|---|---|---|
| I | Mother/ledger; Idris meeting; load check; handshake beside loaded camel | Departure: young apprentice and older mentor beside packed camel, action rather than posed portrait |
| II | Salt-block settlement; worker; balance/slab/waterskin; loaded camels departing | Worker interaction or weighing as separate scene, no automatic extra character in close-up prop image |
| III | Repair/refill; guide and messenger distinct; empty horizon; rendezvous conditional | Night horizon, appropriate lantern/light, distinguish absent meeting from water-party arrival |
| IV | Arrival; merchant with two salt slabs; weighing/settlement; ledger by lamplight | Salt bargaining rather than invented gold purchase; keep chapter-specific palette/architecture |

Reject content before style transfer if core roles/age distinction or required action is wrong, if eyes/anatomy are obviously malformed, or if props contradict the chosen scene. For close-ups/backs, require only characters and anatomy intended visible; do not punish absent faces in prop/landscape images. Freeze accepted content by hash plus scene/character register version, then run style stage; compare continuity after stylization. A content copy cannot repair a wrong generated character. No automated face recognition or biometric identification; visual design review of fictional subjects only. No new portraits, asset reuse permission, historical costume claims or production approval.

## Validation and status

Locally executed on the real v5 private pair, Python 3.13.5, NumPy 2.3.5, OpenCV 4.13.0, SciPy 1.17.0. Identity, source constant-offset invariance, target boundary and per-condition outside-mask equality passed. All 49 conditions and 28 blind pairs emitted. SciPy warned about implicit float casting in the diagonal constructor; run succeeded; pin versions for replication. Original executed script SHA-256 `a3b9d29e48c63509f603b94c89e618c67dc3f2dbf2eedfe1221d951a8282cdcc` (Git blob `167fb25926eeddf9d96ee37a11bf8fcd361546e4`); post-sweep, `face_sensitivity.py` was hardened to draw its blind shuffle seed from `secrets.randbits(64)` (logged only in private `blind-key.json`) rather than a hardcoded date constant. No independent run, completed human review, full cross-chapter evidence, or new diffusion experiment. R23C-04 and R23E-02 exploratory executed; R23E-03 reviewer package prepared, ratings pending; R22A proposed specification documented, owner review pending.
