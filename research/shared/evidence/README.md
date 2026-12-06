# Shared evidence foundation (EVID-R01/R02/R03/R09)

## Scope and inventory

Baseline: 9da907aa7649881d6c4ad18aa7b27e679fb750f6. Evidence remains owned by each week; this folder owns the executable schema and validation entry point. No historical claim, player-facing wording, model constant, result status or release rule is changed by the foundation.

| Week | Inspected authoritative records | Migration boundary |
| --- | --- | --- |
| 01 | [Monetary evidence audit](../../01/literature/2026-11-25-w1-h01-monetary-evidence.md), [research index](../../01/README.md), [scenario checks](../../../tests/01/README.md) | Search-summary status, anachronistic labels and synthetic rates must retain their caveats; do not infer rates from coin attestations. |
| 02 | [Claims](../../02/evidence/claims.yml), [sources](../../02/evidence/sources.yml), [evidence checks](../../../tests/02/test_check_evidence.py), [retained wage-food package](../../02/packages/2026-11-23-wage-food/README.md) | Authoritative legacy v0.1 registry, existing IDs, assertions and frozen game retained. |
| 03 | [Literature index](../../03/literature/README.md), [networks/economics review](../../03/literature/p02-p03-networks-and-economics-initial-review.md), [engine and packaging checks](../../../tests/03/README.md) | Distinguish documentary record IDs, translation/transcription conflicts, related records and independent events; receipt is not reading. Generated game remains upstream-controlled. |
| 04 | [Source register](../../04/literature/source-register.md), [art direction](../../04/art-direction/visual-grammar.md), [current atlas](../../04/current-atlas/README.md), [resource audit](../../04/current-atlas/resource-rules.md), [page/engine checks](../../../tests/04/README.md) | Distinguish primary report, fictional narrative, invented model parameter, asset rights and simulated result. Source note presence does not establish historical accuracy. |

This inventory is a bounded inspection of named records, not a complete file-by-file audit or count of claim coverage. Weeks 01/03/04 remain prose-first/unregistered until Package C. Do not create duplicate registries or migrate reading statuses by guesswork. Computational manifests and independent reproduction (Package B), quantitative extraction checks, cross-week discovery and mechanism index (Package D) are separate.

## Run

Use Python 3.10+ and the existing isolated PyYAML test dependency from [tests/02/requirements.txt](../../../tests/02/requirements.txt). No new game dependency or CI workflow.

    python3 -m pip install -r tests/02/requirements.txt
    python3 research/shared/evidence/check_evidence.py --all
    python3 research/shared/evidence/check_evidence.py --week 02
    python3 research/02/evidence/check_evidence.py
    python3 -m unittest discover -s tests/02 -p test_check_evidence.py -v
    python3 -m unittest discover -s tests/shared -p test_evidence.py -v

The last two commands exercise inherited and new evidence contracts respectively. Use --root for a separate fixture checkout. The shared command dispatches to the single authoritative registry present in each week: legacy sources.yml + claims.yml, or v1 registry.yml. An incomplete legacy pair, a present but empty claims+sources pair, or simultaneous v1 and legacy files fails — do not scaffold empty YAML to "register" a week. --all reports UNREGISTERED for weeks without a registry (informational, not success for that week); --week explicitly requested but unregistered exits 1. Do not interpret a zero aggregate exit as coverage of all weeks.

The former Week 2 checker is now a compatibility entry point calling legacy.py. The extraction parameterizes its paths and leaves rule conditions, messages for Week 2, status thresholds and Markdown scope intact. All original mutation cases and assertions are retained, with the test harness redirected to the actual shared implementation and its temp copy expanded to include it. Legacy is an intentionally conservative compatibility mode, not the new v1 schema. Do not use migration as a reason to renumber stable IDs or promote a claim.

## Version 1.0: executable schema

The validator v1.py is the normative executable contract; this specification describes its required fields and vocabulary. One week-local research/NN/evidence/registry.yml is authoritative when migrated. YAML mapping keys must be unique. Quote schema version, two-digit week and ISO reading date. IDs are namespaced wNN.source.area.name, wNN.reading.area.name, wNN.claim.area.name, with lower-case alphanumeric/underscore segments and at least area.name after the kind. Never reuse an ID for a different assertion. Within v1 the source, reading and claim lists must be nonempty.

| Record | Required fields | Meaning |
| --- | --- | --- |
| Source | id, title, author, edition, identifier | Identifiable edition/version and DOI, catalogue/accession ID, stable URL or other precise identifier. Optional bibliographic context and rights notes. |
| Reading | id, source, locator, reader, read_on, access | Specific inspected passage/table/figure or explicitly uninspected location. Locator cannot be empty. For discovery use an explicit locator such as "title only; passage not yet located"; do not claim it was read. |
| Claim | id, statement, scope, limits, layer, status | Narrow proposition, time/place/units where relevant, uncertainties and permitted interpretation. Optional notes. |
| Evidence link | reading, relation, proposition | Claim-specific relation to the reading and what that reading is asserted to show. |
| Binding | kind, path, anchor | Repository-relative path and literal code anchor or normalized text anchor. |

Historical layers retain legacy names documented, estimate, interpretation. Historical statuses: supported, partly_supported, unverified, unsupported, open. Model layers game_assumption and game_result require labelled; unsourced requires unsupported and a nonempty searched record. A game assumption requires a live code anchor and a player-page anchor, a game result a player-page anchor. History claims may be research-only; bind player-facing claims to their page when applicable. The checker does not discover all claims or decide whether an anchor is actually visible at runtime.

Reading access: not_read, from_notes, abstract_read, reference_work, sections_read, full_text_read, figures_checked, original_verified. Relations: supports, bounds, challenges, contextualizes. Supported requires a claim-specific supports link at full_text_read, figures_checked or original_verified; partly_supported additionally permits sections_read, abstract_read or reference_work. The historical audit may choose a lower status despite meeting these structural minima. A contextual or contradictory source does not qualify as supporting evidence. Unused readings are reported as discovery debt; lack of direct support must never be concealed. Do not assign original_verified without a documented original check.

Binding checks allow only paths in the claim's own week (projects, research or guides; code restricted to project JS/HTML script content). Strip HTML comments (including in Markdown page targets) and JS line/block comments (including `//` after digits or quotes; `https://` kept) before matching; exact code strings and normalized case/whitespace/entities for page anchors. Binding `registry.yml` itself (or a symlink/hardlink alias of it) is invalid; other files under `research/NN/evidence/` may bind. Missing targets and traversal outside the week are invalid. Static substring checks are a narrow drift detector, not a JavaScript parser, semantic guarantee or browser visibility test. Keep current engine and page tests as backstops. Cross-week relationships are future shared-index records, not foreign source references silently resolved across registries.

### Synthetic example (not a registered historical claim)

    schema_version: "1.0"
    week: "04"
    sources:
      - id: w04.source.example.book
        title: Synthetic teaching reference
        author: Example author
        edition: Example edition
        identifier: "example:book"
    readings:
      - id: w04.reading.example.page
        source: w04.source.example.book
        locator: "p. 4"
        reader: Example reviewer
        read_on: "2026-12-06"
        access: sections_read
    claims:
      - id: w04.claim.example.report
        statement: Synthetic observation
        scope: Example time and place
        limits: Not a historical assertion
        layer: documented
        status: partly_supported
        evidence:
          - reading: w04.reading.example.page
            relation: supports
            proposition: Synthetic passage supports this limited report
        bindings: []

Preserve source-specific details (translator, composition date versus event date, original units, distinct primary events, counterevidence and access limitations) in notes or scope/limits when relevant. Those semantic details require review, not a checkbox. Do not copy restricted source texts or private files into Git.

## Gates and migration sequence

EVID-R01 inventory above; R02 shared vocabulary and claim-specific evidence; R03 shared checker with legacy compatibility; R09 inherited planted rules plus new synthetic defects (duplicate IDs/keys, status promotion, cross-week/escaping paths, missing reading/locator, stale and comment-only anchors, competing registries). No new hard-fail rule in CONSTRAINTS.md yet: first independently run inherited and shared suites and review schema boundaries. No blanket evidence-status promotion from clean exit.

Next: pilot a small Week 4 registry against existing source-register claims and actual engine bindings; migrate the relevant authoritative record rather than create a second copy; preserve historical Markdown locators, unresolved readings and asset-rights records. Review the Week 2 equivalence before any v1 conversion. Then migrate selected Week 3 documentary and Week 1 monetary claims, with explicit gaps rather than fabricated source detail. Shared experiment manifest and cross-week index follow independently.

**A pass establishes structural consistency only.** Historical fidelity, scholarly inference, coverage completeness, quantitative calibration, independent review and computational reproduction are distinct obligations.
