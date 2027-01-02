# TWAP oracle

XPower Banq prices assets using a **time-weighted average price** (TWAP) computed in **log-space** — i.e., the protocol smooths the *logarithm* of the price rather than the price itself. This is geometric smoothing, and it's the right shape for prices, which are naturally multiplicative.

The oracle is deliberately slow. Sudden price moves take time to propagate. That's a feature, not a bug — slow oracles are robust against single-block manipulation.

![TWAP oracle smoothing](../../diagrams/twap-shock.svg)

## The model

The contract stores two ticks per pair: `last` (the most recent sampled observation) and `mean` (the EWMA). On a refresh with a strictly later timestamp than `last`, `TWAPLib.update` folds the **previous** `last` sample into `mean` and then overwrites `last` with the new observation:

$$
\text{mean}_{t+1} = \alpha \cdot \text{mean}_t + (1 - \alpha) \cdot \text{last}_t,
\qquad
\text{last}_{t+1} = \text{sample}_{t+1}
$$

where `last_t` is the sample stored by the previous refresh. `TWAPLib.init` seeds both `last` and `mean` with the first sample. The practical consequence is a **one-refresh delay**: the refresh that samples a shock stores it in `last` but does not move `mean`; the following refresh folds that previous sample into `mean` with weight `(1 − α)`.

- `α` is the **decay factor**, default `0.944 = 0.5^(1/12)`, i.e. a **12-fold EMA half-life**. At the default 1-hour `LIMIT` cadence, 12 hourly folds span ~12 hours, and ~13 hours elapse from a sampled shock to 50% absorption once the one-refresh delay is included.
- `sample_{t+1}` is the new spot observation; it enters the reported mean only on the next refresh.

After a shock sampled on refresh 1, the absorption fraction is `A(0) = A(1) = 0` and `A(n) = 1 − α^(n−1)` for `n ≥ 2`. The exponentiated log-price `e^mean` (converted to the cached linear tick) is the protocol's reported price, used for health-factor and liquidation calculations.

## Why log-space?

Two reasons:

1. **Geometric mean.** Smoothing in log-space gives a geometric mean over time, which is the natural average for compounding processes (and prices are compounding processes — a 50% drop and a 100% rise don't cancel arithmetically).
2. **Bidirectional spread.** The protocol stores both a smoothed log-price and a smoothed log-spread. Combining them gives bid/ask quotes consistent with empirical market microstructure (where bid-ask spreads scale with log-price).

For details, see [Log-space index](/research/papers/log-space-index).

## Refresh interval

The oracle refreshes at most once per `LIMIT` (default 1 hour). `Limited._limitedCheck` stores an expiry of `now + LIMIT` and reverts only while that stored expiry is strictly greater than the current timestamp (`_times > now`), so the next refresh is allowed **at or after** the expiry — minimum spacing is the `LIMIT` window, not a strict `>` cadence. Any source quotes between refreshes are ignored — the protocol uses the cached value.

This is a security choice. A flash loan can move a spot price within a single block, but the refresh that samples that manipulated price does not change `mean`; the new sample is only stored in `last`. On the next refresh, that previous sample folds into `mean` with weight `(1 − α) ≈ 5.6%`, so a single manipulated sample can shift the reported price by at most that bounded amount one refresh later.

## One-refresh delay

A refresh that samples a flash-manipulated spot reports the **unchanged** mean (absorption `A(1) = 0`); the manipulated observation sits in `last`. At the next refresh — after the flash loan has unwound — that previous sample is folded into `mean` with weight `(1 − α) ≈ 5.6%` while the new normal sample becomes `last`. Moving the reported price further requires sustaining the manipulation across multiple refresh windows; a one-block price move cannot move the reported price on the same refresh.

## How long does manipulation take?

The whitepaper computes the time to shift the reported TWAP price by 90% of the way from the original to the manipulated value using the half-life relation `A = 1 − 2^(−t/HL)` (and the one-refresh sampling delay described above):

- `HL = 2 hours`: ~6.6 hours of EMA folds.
- `HL = 12 folds` (default; ~12 h of EMA folds at the 1-hour `LIMIT`): ~40 folds (~41 refreshes, ~41 hours including the one-refresh delay).
- `HL = 24 hours`: ~80 hours of EMA folds.

At the default 12-fold half-life, half absorption takes ~13 refreshes (~13 hours at the default hourly cadence). These are economically impossible for a determined attacker against any liquid market.

## Subsections

- **[Manipulation resistance](/features/twap-oracle/manipulation-resistance)** — what attacks the oracle resists
- **[Spread and slippage](/features/twap-oracle/spread-and-slippage)** — how the bidirectional spread works
