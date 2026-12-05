# Week 4 checks

From the repository root, on a branch containing the expanded campaign and Decision Atlas:

```sh
node tests/04/decision-atlas.cjs
node tests/04/decision-analysis.cjs
```

Uses built-in Node.js modules only. The check reads the checked-out campaign engine, the Act I inline evaluator and the explorer model. It checks all eight apprenticeship proposals for parity, selected early closure and rendezvous paths, counterfactual financing guards, branch uniqueness, parent-state immutability, nonnegative state, terminal accounting, contract settlement and onward constraints. It traverses the finite unfolded economic tree and prints counts rather than freezing them as future game requirements.

This is a research-instrument regression test, not a comprehensive independent gameplay or browser test. It does not validate the full game UI, accessibility, historical evidence or every possible interaction with browser storage.

The analysis check exercises hand-worked Pareto examples, compares every terminal's frontier membership against direct pairwise dominance, verifies backward aggregation, behavior-class ledger and successor parity, sibling scope, financing partitions and witness paths, and local optimum values/ties. It prints the exploratory summary. Neither check is a live browser test.
