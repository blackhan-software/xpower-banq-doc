# Theory and proofs paper

Formal proofs of the protocol's key security and economic properties.

## Topics

### Cascade Attenuation Theorem

In a pool with permanent-locked fraction ϕ, the maximum cascade amplification factor is bounded by (1 − ϕ).

**Proof sketch.** Liquidations of locked supply transfer position tokens but not underlying tokens. The market sell-pressure that drives the cascade is therefore bounded by the unlocked fraction. □

### Sybil Rate-Limiting Proposition

Splitting capital across N accounts does not materially increase long-term share: the per-account cap falls as `1/√(n+N+2)`, and the aggregate per-iteration gain is approximately `12λCmax/√(n+N+2)`. A single account with the same share receives `12λ(1−λ)²Cmax/√(n+2)`; the ratio is `√(n+2)/((1−λ)²√(n+N+2))`, so splitting can recover part of the beta penalty but is diluted by the holder-count divisor and does not impose a quadratic account cost. A single large account is penalized; splitting to the typical account size restores parity; over-splitting gives only a marginal gain (60-week sweep: 1 account 9.0%, 100 accounts 50.0%, 1000 accounts 51.1%). The mechanism is a rate limit, not Sybil prevention.

**Proof sketch.** Sum the per-account caps `Cmax·12(λ/N)(1−λ/N)²/√(n+N+2)` over N accounts. For small `λ/N` this reduces to `12λCmax/√(n+N+2)`; dividing by the single-account cap gives the ratio above. As `N → ∞` the ratio tends to zero, and for accounts of similar size relative shares are approximately preserved because gains are proportional to balance. □

### Governance Rate Bound

A multiplicative parameter change of factor M requires ⌈log₂ M⌉ cycles.

**Proof sketch.** Each cycle bounds the change by 2×. After k cycles, the maximum compound factor is 2^k. Solving 2^k ≥ M gives k ≥ log₂ M. □

### MEV Resistance Theorem

The time-weighted parameter mean produces no single-block window where the parameter "snaps." Therefore, no MEV opportunity from front-running governance proposals.

**Proof sketch.** Effective values are read through `Integrator::meanOf`, which returns `area / (now − head_stamp)` over the parameter's history. At commit time `t_s` with prior commit `t_0`, the mean evolves as `θ̄(t) = θ₁ − (θ₁ − θ₀)(t_s − t₀)/(t − t₀)` — a strictly continuous function of `t`, with no time-discontinuity to front-run. □

### Nash Equilibrium Analysis (Lock Adoption)

Two self-reinforcing equilibrium regions exist: a *low-adoption* region where the equilibrium locked fraction `\bar{\rho} < 15%`, and a *high-adoption* region where `\bar{\rho} > 40%`. Selection depends on path. Above 95% utilization, the high-adoption region becomes attractive (cascade protection most valuable).

**Proof sketch.** Standard fixed-point analysis on the user's lock-or-not utility function. See the paper for the full derivation.

## Where to find the paper

- **PDF:** [`banq-mtp.pdf`](https://github.com/blackhan-software/xpower-banq-doc/releases/latest/download/banq-mtp.pdf) (latest release)
- **Unified bundle:** [`banq-all.pdf`](https://github.com/blackhan-software/xpower-banq-doc/releases/latest/download/banq-all.pdf) — this paper is Part III (Mathematical Theory & Proofs).

## Where to go next

- [Cascade protection](/features/locked-positions/cascade-protection) — the user-facing version
- [Position caps](/features/position-caps/overview) — Sybil rate-limiting
- [Lethargic governance](/features/lethargic-governance/overview) — governance bounds
