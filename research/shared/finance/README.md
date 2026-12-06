# Comparative contractual financing — FIN-R01–R05 / HM-M03A

Status: provenance-incomplete, research only. [Protocol](../literature/2026-12-06-contract-financing-protocol.md) committed at 4d03b0c4e441408369e7969f30baaaf066384f14 before evaluation; base dff5ce4. No dependency on stochastic package or pending PRs. Motivation: Lydon 2008 pp.98–110, Lydon 2009 [ch.5](https://doi.org/10.1017/CBO9780511575457.007) pp.218–219, [ch.6](https://doi.org/10.1017/CBO9780511575457.008) pp.318–335, [ch.7](https://doi.org/10.1017/CBO9780511575457.009) pp.367–375; [reading follow-up](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/91#issuecomment-7446621108). These later historical cases motivate distinguishing contractual claims, ownership, liquidity and consent, not parameter estimates or institutional prevalence in 1352. No historical text or PDF redistributed. All amounts and rules below are synthetic, no actual game change or calibration.

## Accounting and decision model

Merchant begins with C cash and an existing 8-coin claim on financier; financier begins with 40 cash and owes 8. Opening net worth C+8 and 32 respectively. The claim is collectible at terminal in every arm unless collected at start; this equalizes opening wealth and terminal maturity rather than giving collection an artificial free gift. The outside market and service provider receive/pay actual cash. On project success small (cost12) produces one unit, large (cost18) produces two; failure produces none. No project costs nothing and draws no new contract. Each financed project receives 8 coins at start. Outcomes share a common binary success scenario (not independent project draws).

| Arm | Liquidity change at outset | Terminal obligation or distribution |
| --- | --- | --- |
| Self | 0 | None; original receivable collected at terminal |
| Advance | +8 | Deliver one unit, otherwise refund up to cash and record remaining claim |
| Loan | +8 | Repay principal 8 + fee 2, up to cash; unpaid claim remains |
| Equity | +8 | Half of positive cash above starting purse C after expenditure/sales, before unrelated old claim collection; no guaranteed return of capital |
| Receivable | +8 | Reduce already-owned claim by 8; no new obligation |

The equity rule is a stylized surplus-sharing contract, not a reconstruction of mufawada, sharika or joint-liability arrangements; outside investor's principal is at risk and no legal doctrine is assumed. The separate veto contrast bars the large project under equity but changes no physical outcome. No project always available. Each arm is a **conditional offer regime**: self-financing is not additionally offered inside an arm, so lower merchant value relative to self means refusal is rational when both are available. The model does not predict equilibrium offers or bargaining.

All cash transfers are explicit. Assets/liabilities of both parties include outstanding loan/refund at face value (not expected recoverable value); cash and unpaid balances reported separately. Delivered goods valued at the same scenario price in financier wealth, not assumed sold. Economic gain is terminal net worth less opening net worth; pair total equals production value minus expenditure, not full economy welfare. No negative cash, goods creation except production, double counting or disappearance of outstanding claims. Outside market cash is 1000, service initially 0, total cash conserved C+1040. Contract maturity is the terminal step; no multi-period enforcement, collection hazard or interparty default contagion yet. Original claim certain and unrelated to new contract; it may fund terminal repayment, not initial expedition unless collected early.

## Registered grid

C=0..24 step2; price=6,12,20; p=.55,.80,.95. 117 matched cells, 585 arm-level optima plus 117 equity-veto comparisons. All feasible actions and both outcomes enumerated; not sampled merchant populations. Maximize expected merchant net worth, tie in order none/small/large (1e-9 numerical tolerance). Compare to same-cell optimal self-financed action. Strict mutual improvement means both weakly improve and at least one strictly improves in face-valued economic net worth. Report equal-weight summaries of arbitrary grid points, not expected historical frequencies.

| Arm | No project | Small | Large | Merchant gain / loss vs self | Strict mutual | Financier loss | Mean merchant gain (absolute) | Mean financier gain (absolute) | Mean pair surplus |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Self | 91 | 6 | 20 | 0 / 0 | 0 | 0 | 1.7863 | 0 | 1.7863 |
| Advance | 93 | 0 | 24 | 12 / 20 | 12 | 0 | .9573 | 1.6957 | 2.6530 |
| Loan | 79 | 6 | 32 | 22 / 20 | 22 | 0 | 2.5590 | .6496 | 3.2085 |
| Equity | 40 | 37 | 40 | 65 / 12 | 12 | 53 | 3.2090 | -1.1209 | 2.0880 |
| Receivable | 71 | 6 | 40 | 26 / 0 | 26 | 0 | 3.2906 | 0 | 3.2906 |

65 cells change selected project across arms. Equity veto changes 40 choices (all originally selected large projects); this is an exogenous permission constraint, not equilibrium consent. Six loan cells have expected unpaid principal/fee balance >0; none in the selected advance arm. The 53 equity cells with negative financier gain illustrate that granting funding and then optimizing the recipient is not a bilateral participation model. No strictly mutually beneficial *selected* external offer in 91/117 cells. A post-hoc exhaustive check of all funded feasible contract/project choices also finds 26/117 cells with at least one strict mutual improvement under the same face-value convention; not an assertion that no weakly acceptable equal-payoff offers exist. This check is descriptive, not a new preregistered objective.

Face-valued debt is not certain cash: at C=10, price20, p=.8, the loan's expected unpaid balance is .4; financier face gain 2, recovery-only gain 1.6 (if remaining balance valued at zero). Across six affected loan cells the recovery-only gain remains positive (1.1–1.9), but recoverability assumptions matter. Future research should mark claims consistently for debtor and creditor and test maturity/default regimes, not equate face gain with collected money.

### Compact regime atlas (p=.8)

Rows below show cash intervals on registered even grid; N=no project, S=small, L=large. This is a textual slice of the full 117-cell grid, not interpolated between points.

| Price | Arm | C=0–2 | C=4–8 | C=10 | C=12–16 | C=18–24 |
| ---: | --- | --- | --- | --- | --- | --- |
| 6 | all | N | N | N | N | N |
| 12 | self | N | N | N | N | L |
| 12 | advance | N | N | N | N | N |
| 12 | loan | N | N | N | N | N |
| 12 | equity | N | S | L | L | L |
| 12 | receivable | N | N | L | L | L |
| 20 | self | N | N | N | S | L |
| 20 | advance | N | N | L | L | L |
| 20 | loan | N | S | L | L | L |
| 20 | equity | N | S | L | L | L |
| 20 | receivable | N | S | L | L | L |

At price12, p=.8, C>=18, self-financing selects large (surplus 1.2); the advance and loan regimes choose no project because delivery opportunity cost or fee exceeds the merchant's surplus. Equity can induce a small project even when total expected production value minus cost is negative (small: 9.6-12=-2.4); shifting losses to the investor is not creation of surplus. This isolates incentive structure independently of liquidity. The full machine-readable atlas includes feasible menus, all expected bilateral returns, two terminal ledgers per choice, veto comparison and denominator.

### Registered witness: C=10, price20, p=.8

Self cannot afford a project. All four alternatives permit large (cost18). Expected pair surplus 14 in each, but allocations differ:

| Arm | Merchant gain | Financier gain | Expected unpaid | Selected project |
| --- | ---: | ---: | ---: | --- |
| Self | 0 | 0 | 0 | none |
| Advance | 4.4 | 9.6 | 0 | large |
| Loan | 12 | 2 | .4 | large |
| Equity | 10 | 4 | 0 | large |
| Receivable | 14 | 0 | 0 | large |

Loan failure: starting 10+8 spent on project, old claim 8 collected, all 8 transferred back in repayment, remaining debt 2. Merchant economic loss 20; financier face gain2 but zero collected fee; pair loss18. Advance failure: terminal old claim funds refund, so merchant loses18, financier gain0. Equity failure: no payout; investor loses8 and merchant loses10. Receivable collection failure: no new liability, merchant loses18. Same physical failure, different incidence.

## Reproduction and next steps

    node --test tests/shared/contracts.test.mjs
    node research/shared/finance/run.cjs > /tmp/kvis-contract-financing.json

Runner hashes code, protocol, test and itself; records runtime and full ledger/cell output outside Git. Initial connector V8 run: all six test callback bodies passed with assertion shim; conservation checks across all feasible choices in grid, illegal-project rejection, no-draw baseline, consent, mirrored unpaid claims, fixed witness. Two full outputs identical. Actual native Node CLI, floor guard, exact initial V8 version/full SHA-256 and independent review pending. No status promotion.

FIN-R06 deferred: connect the ledger to real expedition funding guards only after independent contract/accounting review, and require a clear outside option and bilateral acceptance rule. HM-M03B network stress then extend to maturity, settlement ordering, collateral/partial recovery, common shocks and legally distinct ownership. Do not add new historical loan rates or modify playable games from this pilot. Compare contract-specific opportunity costs, not financial capital as a free resource.
