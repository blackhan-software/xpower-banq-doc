#!/usr/bin/env python3
"""True Sybil-split sweep for the beta-distributed cap.

The paper's ``simulate_shares`` run compares 100 honest accounts with 50
*consolidated* accounts.  This script instead compares 100 honest accounts
with an attacker holding the same total capital split across ``k`` accounts,
for k in {1, 10, 50, 100, 1000}.  It reports the attacker share at weeks 0,
7, and 59, plus the week-0 per-iteration gain ratio relative to a single
attacker account with the same total capital.

Run from the repository root::

    python paper/sims/sim_caps/sim-split.py
"""
from __future__ import annotations

import numpy as np


def beta_cap(balance: float, max_cap: float, supply: float, n_holders: int) -> float:
    lam = balance / supply if supply > 0 else 0.0
    mul = 12.0 * lam * (1.0 - lam) ** 2
    return max_cap * mul / np.sqrt(n_holders + 2)


def simulate_split(
    n_honest: int = 100,
    k_sybil: int = 1,
    honest_capital: float = 0.5,
    sybil_capital: float = 0.5,
    iters_per_week: int = 7,
    weeks: int = 60,
    max_cap: float = 1.0,
) -> dict:
    n_total = n_honest + k_sybil
    honest = [honest_capital / n_honest] * n_honest
    sybil = [sybil_capital / k_sybil] * k_sybil
    total_supply = honest_capital + sybil_capital

    trajectory = []
    for week in range(weeks):
        for _ in range(iters_per_week):
            honest = [
                b + beta_cap(b, max_cap, total_supply, n_total) for b in honest
            ]
            sybil = [
                b + beta_cap(b, max_cap, total_supply, n_total) for b in sybil
            ]
            total_supply = sum(honest) + sum(sybil)
        trajectory.append(
            (week, sum(honest) / total_supply, sum(sybil) / total_supply)
        )

    # Week-0 per-iteration gain for the attacker group, relative to the
    # single-account attacker with the same total capital.
    single_gain = beta_cap(sybil_capital, max_cap, honest_capital + sybil_capital, n_total)
    group_gain = sum(
        beta_cap(sybil_capital / k_sybil, max_cap,
                 honest_capital + sybil_capital, n_total)
        for _ in range(k_sybil)
    )
    return {
        "k": k_sybil,
        "share_initial": sybil_capital / (honest_capital + sybil_capital),
        "share7": trajectory[7][2] if weeks > 7 else float("nan"),
        "share59": trajectory[59][2] if weeks > 59 else float("nan"),
        "gain_ratio0": group_gain / single_gain if single_gain > 0 else float("nan"),
    }


if __name__ == "__main__":
    print(
        "k;sybil_share_initial;sybil_share_week7;sybil_share_week59;"
        "gain_vs_k1"
    )
    for k in (1, 10, 50, 100, 1000, 10000):
        row = simulate_split(k_sybil=k)
        print(
            f"{row['k']};{row['share_initial']:.6f};{row['share7']:.6f};"
            f"{row['share59']:.6f};{row['gain_ratio0']:.6f}"
        )
