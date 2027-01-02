# Simulations paper

Empirical validation of the protocol's properties across capacity dynamics, cascade dynamics, TWAP manipulation, and bad-debt analysis.

## Topics

### Capacity dynamics

Simulation of the cap function over many operations confirms:

- O(√n) single-account iteration scaling matches the theory (a capacity rate limit, not Sybil prevention).
- A consolidated group of 50 attacker accounts retains ~48.6% share after 60 weeks of repeated operations (a consolidation run, not a split).
- A true split sweep (1, 10, 50, 100, 1,000 attacker accounts) shows a single large account falling to 9.0% over 60 weeks, 100-account parity at 50.0%, and at most a 1.1-percentage-point gain from over-splitting.
- Honest small users are not artificially blocked — the cap floor and √(n+2) divisor combine to give meaningful first-deposit access.

### Cascade dynamics

Simulation of 1,000 borrowers under price shocks across different lock fractions:

| Shock | 0% locked | 25% | 50% | 75% | 100% |
|---|---|---|---|---|---|
| 10% | 8.6% | 8.2% | 7.8% | 7.8% | 7.4% |
| 25% | 85.7% | 55.8% | 37.1% | 33.3% | 29.4% |
| 30% | 99.1% | 84.9% | 61.2% | 47.9% | 38.6% |

Up to 80% reduction in liquidation count at full lock adoption under stress shocks.

### TWAP manipulation

60 Foundry-based scenarios test single-block, sandwich, and sustained manipulation. One-refresh delay is verified: the refresh that samples a single-block shock leaves the reported mean unchanged, and that lone sample can enter the mean with weight `(1 − α) ≈ 5.6%` only on the following refresh.

### Bad-debt Monte Carlo

10,000 paths under Merton jump-diffusion confirm:

- At default LTV (66.67%) with 50% buffer: bad debt at 99% CVaR = 0.02% of pool.
- Under a 5% keeper-participation hurdle and path-end backstop, the 99% CVaR is 0.07% at 67% LTV (max 0.63%) and 3.81% at 75% (max 11.45%); 33%/50% remain zero.
- At conservative floor (33% LTV, 200% buffer): zero bad debt for crashes up to 50%.

## Where to find the paper

- **PDF:** [`banq-sim.pdf`](https://github.com/blackhan-software/xpower-banq-doc/releases/latest/download/banq-sim.pdf) (latest release)
- **Unified bundle:** [`banq-all.pdf`](https://github.com/blackhan-software/xpower-banq-doc/releases/latest/download/banq-all.pdf) — this paper is Part IV (Simulations & Risk Analysis).

## Where to go next

- [Cascade protection](/features/locked-positions/cascade-protection) — what the simulations measure
- [Bad debt scenarios](/risks/bad-debt-scenarios) — risk implications
- [Manipulation resistance](/features/twap-oracle/manipulation-resistance) — TWAP results
