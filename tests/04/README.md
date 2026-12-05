# Week 4 checks

From the repository root, on a branch containing the expanded campaign and Decision Atlas:

```sh
node tests/04/decision-atlas.cjs
```

Uses built-in Node.js modules only. The check reads the checked-out campaign engine, the Act I inline evaluator and the explorer model. It checks all eight apprenticeship proposals for parity, selected early closure and rendezvous paths, counterfactual financing guards, branch uniqueness, parent-state immutability, nonnegative state, terminal accounting, contract settlement and onward constraints. It traverses the finite unfolded economic tree and prints counts rather than freezing them as future game requirements.

This is a research-instrument regression test, not a comprehensive independent gameplay or browser test. It does not validate the full game UI, accessibility, historical evidence or every possible interaction with browser storage.
