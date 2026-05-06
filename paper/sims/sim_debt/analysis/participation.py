"""
Keeper-participation-constrained bad-debt sweep.

The baseline Monte Carlo in ``analysis.montecarlo`` assumes liquidation occurs
whenever the oracle reports H < 1.  That assumption is too strong for a
debt-assumption protocol: a keeper only assumes a position when the true
collateral value covers the debt (plus whatever hurdle the keeper requires).
When it does not, the position remains on the books and the protocol/backstop
absorbs the shortfall at the end of the horizon (or at the worst price, for a
conservative bound).

This module reuses the same price paths, oracle EMA, and synthetic pool as the
baseline run, and adds:

  * ``require_equity``: only liquidate a slice when
    ``supply * p_true >= borrow * (1 + min_bonus)``;
  * ``min_bonus``: keeper hurdle (0.0 = break-even, 0.05 = 5% gross);
  * ``stuck_price``: "final" (path-end backstop) or "worst" (conservative).

Run from the repository root::

    python -m paper.sims.sim_debt.analysis.participation \\
        --paths 1000 --bonus 0.05 --stuck final

The output is semicolon-separated so it can be pasted into the paper or a CSV.
"""
from __future__ import annotations

import argparse

from ..config import (
    DECAY_12HL,
    JD_PARAMS_ETH,
    LTV_SWEEP,
    MC_NUM_POSITIONS,
    MC_SEED,
)
from .montecarlo import run_mc_single


def run_participation_sweep(
    n_paths: int = 1000,
    min_bonus: float = 0.05,
    stuck_price: str = "final",
    ltvs=None,
    n_positions: int = MC_NUM_POSITIONS,
    seed: int = MC_SEED,
    decay: float = DECAY_12HL,
    refresh_interval: float = 3600.0,
    jd_params: dict = JD_PARAMS_ETH,
) -> list[dict]:
    """Run the participation-constrained MC for each LTV in ``ltvs``."""
    if ltvs is None:
        ltvs = LTV_SWEEP

    rows: list[dict] = []
    for ltv in ltvs:
        result = run_mc_single(
            n_paths=n_paths,
            ltv=ltv,
            lock_fraction=0.0,
            refresh_interval=refresh_interval,
            decay=decay,
            jd_params=jd_params,
            n_positions=n_positions,
            seed=seed,
            require_equity=True,
            min_bonus=min_bonus,
            stuck_price=stuck_price,
        )
        metrics = result["metrics"]
        rows.append(
            {
                "ltv": ltv,
                "min_bonus": min_bonus,
                "stuck_price": stuck_price,
                "n_paths": n_paths,
                **metrics,
            }
        )
        print(
            f"{ltv:.4f};{min_bonus:.4f};{stuck_price};{n_paths};"
            f"{metrics['expected_bd']:.6f};{metrics['var_99']:.6f};"
            f"{metrics['cvar_99']:.6f};{metrics['pct_nonzero']:.2f};"
            f"{metrics['max_bd']:.6f}",
            flush=True,
        )
    return rows


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Keeper-participation-constrained bad-debt sweep"
    )
    parser.add_argument("--paths", type=int, default=1000)
    parser.add_argument("--bonus", type=float, default=0.05)
    parser.add_argument("--stuck", choices=["final", "worst"], default="final")
    parser.add_argument("--positions", type=int, default=MC_NUM_POSITIONS)
    parser.add_argument("--seed", type=int, default=MC_SEED)
    parser.add_argument(
        "--ltv",
        type=float,
        nargs="*",
        default=None,
        help="LTV values (default: config.LTV_SWEEP)",
    )
    args = parser.parse_args()

    print(
        "ltv;min_bonus;stuck_price;n_paths;expected_bd_pct;"
        "var99_pct;cvar99_pct;pct_nonzero;max_bd_pct"
    )
    run_participation_sweep(
        n_paths=args.paths,
        min_bonus=args.bonus,
        stuck_price=args.stuck,
        ltvs=args.ltv,
        n_positions=args.positions,
        seed=args.seed,
    )


if __name__ == "__main__":
    main()
