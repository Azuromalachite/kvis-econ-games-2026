# Checks for The Salt-Road Apprentice (`projects/04`)

Plain Node checks (no npm packages). Run from the repository root:

```bash
node --test tests/04/page.test.mjs tests/04/engine.test.mjs
node tests/04/planted-defects.mjs
```

- `page.test.mjs`: guards LF-only endings, `../../assets/theme.css` linked first on every page, zero remote scripts, zero hard-coded colours in `campaign.css` or `chapter.js`, `<script src defer>` with zero inline `<script>` blocks, single `window.KVIS04` global, and local WebP asset existence.
- `engine.test.mjs`: guards keyed-draw determinism, container-inclusive load capacity, reachable Act III camel condition & Rest-day utility, dynamic `buyEmergencyWater()` load calculation, successful & missed rendezvous, turnback, funded-departure guard, load-dependent Walata pricing, exact 2-slab Malli break-even consistency, settlement invariants, and `kvis04:` `sessionStorage` validation & clearing.
- `planted-defects.mjs`: copies `projects/04` to a temp directory, injects deliberate defects (colour leak, CDN script, broken `breakEven`, dead vigor threshold, unlinked theme, broken `sessionStorage` clear), and verifies that the suite catches every one.
