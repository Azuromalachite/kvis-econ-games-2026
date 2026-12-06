# Mathematical foundations of strategic richness — LIT-R04–R06

Reading checkpoint 2026-12-06; exploratory methodological review. Initial drafting baseline main `32606aa5226f4c6d94f33bb6412d3d29368c55be` (reconciled against merged main `04cbea0b50352009c1fde39b67625e743b0b06f0`). Relevant existing studies: [Week 4 atlas](../../04/current-atlas/README.md), [resource rules](../../04/current-atlas/resource-rules.md), [belief values](../../04/current-atlas/resource-beliefs.md), and the merged [risk-sensitive policy audit](../../04/current-atlas/risk-sensitive.md) (PR #90, initially inspected at `f142e09e62911d633fd25db4e8ae2bdbd9b469fd`, unchanged metrics on `main`). The last remains `provenance-incomplete`; its findings are prior observed results, not independently reproduced here. No change to scoring, games, tests, historical evidence status or existing research results. All cited documents are linked, not redistributed. New experiments below are proposals, not pre-registrations.

## LIT-R04 — Multi-objective sequential decisions

MF01. D. M. Roijers, P. Vamplew, S. Whiteson, R. Dazeley (2013), A Survey of Multi-Objective Sequential Decision-Making, JAIR 48:67–113, [DOI](https://doi.org/10.1613/JAIR.3987), [author PDF](https://roijers.info/pub/roijers13a.pdf). Relevant passages read: §4 taxonomy, Table 1 p.75, Definitions 3–6 pp.76–78, Fig.2 and §4.2.2 p.79; visual inspection pp.75,78,79. Not a full-paper reading. Their taxonomy differentiates known/unknown preference weights, allowed deterministic/stochastic policies and scalarization type. A coverage set need retain only representatives sufficient for the specified preferences. The figure demonstrates that linear scalarization can omit nondominated points. The stationary fully observed MDP results are not automatically theorems for our history-dependent finite ensemble. In particular, the initial distribution matters.

Project notation: for terminal outcome vector Y=(net cash, arrival indicator, time, exposure, etc.), distinguish:
- linear scalarization of expectation, w·E[Y], identical to E[w·Y];
- scalarized expected return f(E[Y]), e.g. an arrival-probability constraint;
- expected scalarized return E[f(Y)], e.g. expected terminal hinge loss;
- distributional functional F(law(Y)), e.g. CVaR of cash. The last two are not recoverable from the two-coordinate mean cash/arrival frontier alone.

These distinctions are project deductions from the coverage-set framework, not claimed as a verbatim taxonomy from MF01.

### Application to PR #90

Its exact deterministic all-settled arrival-count convolution is stronger than a finite linear-weight grid. For a fixed training ensemble of n equally weighted worlds and observable history h, let `F_h(k)` be maximal total net cash for k arrivals among worlds sharing h. For each legal common action a, partition into subsequent observable histories `h_j`. Combine by

```text
F_h(k) = max_a max_{sum k_j=k} sum_j F_{h_j}(k_j).
```

At a terminal history set only the realized count feasible; a dead end is inadmissible in the all-settled frontier. This is an exact finite-tree recursion by induction, provided the menu/observations match actual information, all legal actions are enumerated and the engine transition is complete. Retaining one maximizer per exact count is enough for cash/arrival constraints but not for distinguishing equal-valued behaviors or other objectives.

The merged [risk-sensitive policy audit](../../04/current-atlas/risk-sensitive.md) (#90) reports 31/32 maximum training arrivals and total net 217 at the same unique nondominated *value point*. This does not prove a unique policy. Randomizing over deterministic policies at the root gives convex combinations of expected vectors under independent policy randomization. Such mixtures cannot improve on a point dominating all pure deterministic points in those two coordinates; they can matter for other frontiers or distributional preferences. No historical or player preference implied.

Hand-check example (synthetic): three deterministic points (arrival probability, mean cash) = (0,10), (0.5,4), (1,0). Middle point is nondominated but below the upper line between extremes. Linear weights cannot make it optimal; requiring arrival >=0.5 gives it as optimum among deterministic candidates. A 50:50 root mixture of extreme policies yields (0.5,5) and dominates the middle in expectation. This is a simple falsification fixture for claims of full frontier coverage, not game data.

### What to measure in STRAT

Separate at least four levels:
1. Number of legal histories (branching complexity).
2. Number of distinct observed action signatures under a stated seed distribution (behavioral diversity).
3. Nondominated objective vectors/coverage representatives (economic preference diversity).
4. Robustness of those signatures and vectors across training distributions, parameter regimes and model structures.
None is a direct measure of student learning. Count action signatures on the same ordered world list; count outcome signatures separately; tie-break changes are not automatically economically meaningful. For equal or nearly equal objectives report tolerance in original units, witness paths and held-out comparisons. Do not use a scalar composite strategic richness score before specifying its purpose and normalization.

## LIT-R05 — Downside-sensitive and constrained optimization

MF02. R. T. Rockafellar, S. Uryasev (2000), Optimization of Conditional Value-at-Risk, Journal of Risk, [DOI](https://doi.org/10.21314/jor.2000.038), [1999 author manuscript](https://sites.math.washington.edu/~rtr/papers/rtr179-CVaR1.pdf). Relevant manuscript pp.5–6, eqs.4–10, Theorems 1–2 read; p.5 visual inspection. Their loss minimization representation motivates scenario optimization. Continuous-distribution assumptions in the initial development mean MF03 is essential for our discrete worlds.

MF03. Rockafellar & Uryasev (2002), Conditional Value-at-Risk for General Loss Distributions, J. Banking & Finance 26:1443–1471, [DOI](https://doi.org/10.1016/S0378-4266(02)00271-6), [author manuscript](https://sites.math.washington.edu/~rtr/papers/rtr187-CVaR2.pdf). Relevant manuscript §3, p.14 Theorem 10 eqs.27–30 and p.16 breakpoint discussion read; p.14 visual inspection. Extends optimization identity to discrete/general loss distributions, including probability mass at quantile. This is the appropriate mathematical source for fractional empirical tails. No full-paper claim.

MF04. Y. Chow, A. Tamar, S. Mannor, M. Pavone (2015), Risk-Sensitive and Robust Decision-Making: a CVaR Optimization Approach, NeurIPS, [paper record](https://proceedings.neurips.cc/paper_files/paper/2015/hash/64223ccf70bbb65a3a4aceac37e21016-Abstract.html), [arXiv 1506.02188](https://arxiv.org/abs/1506.02188). Abstract and §3 Theorem 5, eqs.7–9, Appendix C final theorem passage read in HTML extraction. Augments the state with evolving risk level for CVaR optimization of discounted costs. Our finite-tree approach is an alternative root-precommitment method; not a replication of their algorithm or a proof of time consistency. Robust interpretation under their specified ambiguity/error budget is not robustness to arbitrary game parameter shifts.

### Tail convention and exact solver

Let X be terminal net cash when settled and a separately labelled utility proxy for dead ends if included. For alpha as *lower-tail mass* (not loss confidence level), define

```text
L_alpha(X) = max_eta [eta - E[(eta-X)_+]/alpha].
```

Set loss Z=-X and confidence beta=1-alpha to recover the loss CVaR convention of MF03. With n equal worlds sort

```text
X_(1)<=...<=X_(n), q=alpha*n, m=floor(q),
```

then

```text
L_alpha = (sum_{i=1}^m X_(i) + (q-m) X_(m+1))/q
```

(with no extra term if m=n). Example X=(-10,0,10), alpha=0.5 gives -10/1.5, not -5 or -10. Discrete quantile conditioning without fractional mass is generally a different metric.

For `J=(1-rho)E[X]+rho L_alpha(X)+lambda E[A]`, maximize jointly over deterministic shared-history policy and eta. At fixed eta terminal reward is additive in world weights, so the ordinary history-tree recursion is valid. Enumerate distinct reachable terminal X support values: objective in eta is piecewise linear, with an optimum at a breakpoint for each finite policy distribution. This establishes the method's finite-sample correctness given exhaustive search and consistent terminal accounting, not actual implementation certification. Never replace conditional continuation at each history with the same local alpha tail and assume it optimizes root CVaR. Static precommitment and dynamically nested risk preferences differ.

Pure CVaR is weakly monotone, not strictly sensitive to changes outside the tail. The reported #90 pure 10% tail tie and pure 25% modest gain with poorer mean motivates RISK-R06: maximize the exact primary objective, then expected net (or specified secondary objective) over its maximizing policies. Implement lexicographic pairs at fixed eta, compare primary score then secondary score across all eta; when rho=1 and lambda>0 the primary includes arrival reward, so label it accordingly. Do not silently use a numerical tolerance that trades away primary utility. Prefer exact rational weights for finite integer outcomes or document and test a strict error bound. Test a synthetic tail-tie case with outcomes (-10,0,100) and (-10,0,1) at alpha=1/3; primary equal, mean strictly different. Never select tie-break rule based on held-out results.

### What remains to test

- RISK-R07: paired resampling of training populations using predeclared independent seed banks, increasing n, fixed untouched evaluation sets, model selection frozen before final evaluation. Use uncertainty summaries by seed/ensemble, not thousands of correlated history nodes as independent samples.
- RISK-R08: risk-aware distributional frontier (cash, arrival, lower-tail cash and time), or constraint CVaR >= threshold while maximizing mean. A two-objective cash-arrival frontier cannot answer this. Keep dead-end proxy and cash separate; survival/safe closure vs successful arrival distinct.
- STRAT-R09: change exogenous distributions and structural parameters separately. Fit and evaluate within regime, then transfer policies across regimes; separate regret from distribution shift. Evaluate worst-case performance over an explicitly specified ambiguity set, not arbitrary tuning. Register what constitutes a rank reversal.
- RISK-R09: compare mean, tail, loss probability and first/second-order stochastic dominance by empirical CDF or integrated quantiles under the same outcomes/weights. A better lower 10% value alone does not imply uniformly better risk performance. A risk proxy is not a historical price or student grade.

## LIT-R06 — Information economics and coordination

MF05. R. D. Smallwood, E. J. Sondik (1973), The Optimal Control of Partially Observable Markov Processes over a Finite Horizon, Operations Research 21:1071–1088, [DOI](https://doi.org/10.1287/opre.21.5.1071). Publisher abstract read only, full text uninspected: finite-horizon belief-state value is piecewise linear convex under their assumptions. Our hidden finite seed worlds can be treated as a finite latent state with deterministic transitions given seed/history and observations; retain weights conditional on actual observable history. The current adapter is an approximation to real player information, not proof of a correctly calibrated POMDP.

MF06. D. Blackwell (1953), Equivalent Comparisons of Experiments, Ann. Math. Stat. 24:265–272, [DOI](https://doi.org/10.1214/aoms/1177729032). Bibliographic abstract inspected; original article body inaccessible in this pass. The main theorem was read via [QuantEcon, Blackwell's Theorem on Comparing Experiments, §§30.3–30.4](https://python.quantecon.org/blackwell_kihlstrom.html), especially Theorem 30.1. This is explicitly a secondary mathematical exposition, not an original-text verification.

For a fixed state space, prior, reward, action/transition structure and observation timing, a finer experiment E Blackwell-dominates a coarser C if a state-independent stochastic kernel K maps E to C (C=EK in row-stochastic convention). A decision maker can discard/garble extra information and reproduce the coarse policy, so maximal expected utility cannot decrease when costless information is refined (allow appropriate stochastic policies for general garblings; deterministic nested partitions suffice for our finite-world audit). Entropy or signal accuracy alone does not establish a general Blackwell ordering. Paid information may lower net value; imperfect learning and distribution shift can also lower realized value. Do not claim a common order when kernels or menus differ.

### Proposed minimal information experiment

Synthetic state space late/missed, with no party observed at night five. Fine signal reveals state; coarse signal always absent. E=[[1,0],[0,1]], K=[[1],[1]], C=EK=[[1],[1]]. Compare only wait/retreat decisions actually legal at the fixed observed resource state, with matched seed weights, frozen physics, same reward and same downstream action set. If water insufficient to wait and no alternate action differs, gross signal value at that decision can be zero even for perfect information. If a richer signal is noisy, specify its likelihood and independent keyed signal RNG; partition on delivered signal, never hidden event. For sequential interventions use nested observation structures at every relevant history and prove policy emulation, not just an initial matrix.

Define `V(F,s)`=max expected utility with information structure F at resource state s. Gross information value `V(fine,s)-V(coarse,s)>=0` under emulation assumptions. For a paired free resource grant d:

```text
interaction = [V(fine,s+d)-V(coarse,s+d)] - [V(fine,s)-V(coarse,s)].
```

Negative interaction indicates substitution for this particular information experiment; positive complementarity. This matches the sign-reversed gap-reduction convention in the existing belief audit if fine is perfect foresight. Distinguish a root/conditional perfect-information relaxation from an implementable paid signal. Same-world comparison matters; do not compare separately selected strata. Information-gap shrinkage is not a guarantee of increased net cash. For actual purchase include expenditure and all resulting resource effects in V; do not subtract it twice.

Institutional mechanisms: a messenger may convey information, change actual coordination and supply, or change options through a commitment; a navigator may change transitions or observations. Test these effects separately. Compare fixed-physics signal-only first, then physical-delivery-only, then combined treatment and interaction. Costs and time should be identical across the free-signal test; only then add paid signals. These are proposed research designs, not historical claims. Source-backed rationale remains in the sibling [historical-mechanisms review](2026-12-06-economic-mechanisms.md) (merged via PR #91; not a dependency of this checkpoint).

## Integration and next priorities

| ID | Proposed follow-up | Required discrimination |
| --- | --- | --- |
| MF-M01 (RISK-R06) | Lexicographic CVaR | Separate genuine risk trade-off from tail ties; synthetic brute enumeration before game evaluation |
| MF-M02 (RISK-R07) | Training-distribution sensitivity | Separate sample-induced dominance from structural dominance |
| MF-M03 (STRAT-R09) | Cross-regime policy coverage and transfer | Separate action count, value coverage and transfer regret |
| MF-M04 (proposed ORTH03-R04, using the open slot before merged ORTH03-R05; not RISK-R05) | Nested information refinement, then costly signal | Prove coarse-policy emulation and matched gross/net value |
| MF-M05 (RISK-R08/R09) | Risk-distribution coverage and dominance checks | Preserve tails and arrival constraints without scalarized expectation shortcuts; compare mean/tail/loss/SD on the same outcomes |
| MF-M06 (proposed POL-R04; after POL-R01 and merged POL-R03A) | Unique value point vs unique shared-history policy | Separate nondominated outcome vectors from distinct deterministic policies and legal mixtures |

Priority MF-M01 + MF-M02, then MF-M04 with source-informed coordination models; do not add complexity merely to create competing strategies. Record all previous findings before registering a new sweep. This checkpoint does not depend on #87, #89, #90 or #91 (now merged on `main`); later implementation may reuse their code only with proper provenance checks (`#90` remains `provenance-incomplete`). No new numerical simulation, source-status promotion or independent verification performed. Reading depth is deliberately section-level for methodological papers, abstract-level for inaccessible originals. Independent scholarly and implementation review pending.
