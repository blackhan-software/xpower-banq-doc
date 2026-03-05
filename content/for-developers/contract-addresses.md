# Contract addresses

Latest deployment: **v12a** on **Avalanche C-Chain** (chain ID 43114).

## Governance

| Contract | Address | Role |
|---|---|---|
| BOSS | [`0x5630140E6eCB6242615E9E628095E1A4Ce3903c3`](https://snowscan.xyz/address/0x5630140E6eCB6242615E9E628095E1A4Ce3903c3) | Protocol owner (multisig) |
| ACMA | [`0x797e4682729C1Ec5AfF3052a84E91Cdba2f9ACd3`](https://snowscan.xyz/address/0x797e4682729C1Ec5AfF3052a84E91Cdba2f9ACd3) | Access-control manager (OpenZeppelin `AccessManager`) |
| CAPS | [`0xc1605481535829493572db39DcAC7ACC7E056C02`](https://snowscan.xyz/address/0xc1605481535829493572db39DcAC7ACC7E056C02) | Delta-based cap wrapper (`incSupply`/`decSupply`/`incBorrow`/`decBorrow`) |
| POLS | [`0x37f9d6965c39b3A68A53E1A94941057881439274`](https://snowscan.xyz/address/0x37f9d6965c39b3A68A53E1A94941057881439274) | Protocol-owned-liquidity fetch wrapper (`fetch` variants) |

`CAPS` and `POLS` are supervised singletons deployed alongside the core contracts; they receive per-pool roles at enrollment. See [Caps wrapper and circuit breaker](/features/position-caps/caps-wrapper-and-circuit-breaker) and [Fetching POL](/features/protocol-owned-liquidity/fetching-and-roles).

## Tokens

| Symbol | Address |
|---|---|
| APOW | [`0x34Ef0DF1DA702D9b7aC6213fC839C2dad73d00eb`](https://snowscan.xyz/address/0x34Ef0DF1DA702D9b7aC6213fC839C2dad73d00eb) |
| XPOW | [`0xAe1CB404d0936713F9Eecdc1873E24cB554dABB9`](https://snowscan.xyz/address/0xAe1CB404d0936713F9Eecdc1873E24cB554dABB9) |
| WAVAX | [`0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7`](https://snowscan.xyz/address/0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7) |
| USDC | [`0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E`](https://snowscan.xyz/address/0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E) |
| USDT | [`0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7`](https://snowscan.xyz/address/0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7) |
| BTC.b | [`0x152b9d0FdC40C096757F570A51E494bd4b943E50`](https://snowscan.xyz/address/0x152b9d0FdC40C096757F570A51E494bd4b943E50) |

`BTC.b` is deployed as a recognised collateral token but has no live pool yet.

## Pools and oracles

Each pool pairs two tokens; the oracle (a `Seer` EWMA price-tracker) reports the spot/TWAP price of one asset in units of the other. The first column is the pool's canonical pair name.

| Pair | Pool | Oracle |
|---|---|---|
| APOW /&nbsp;XPOW | [`0xD9e6160f62dd36836Fb47A050276664231728C81`](https://snowscan.xyz/address/0xD9e6160f62dd36836Fb47A050276664231728C81) | [`0xAc4F5ec7935d5144F6527e36AFf00AEc6E37C0Df`](https://snowscan.xyz/address/0xAc4F5ec7935d5144F6527e36AFf00AEc6E37C0Df) |
| APOW /&nbsp;WAVAX | [`0x7623df187A73A1218c84e5A3c6F4db7Cf5e23765`](https://snowscan.xyz/address/0x7623df187A73A1218c84e5A3c6F4db7Cf5e23765) | [`0x889D75e93d3324c56AC3101498f4F3AFA250d556`](https://snowscan.xyz/address/0x889D75e93d3324c56AC3101498f4F3AFA250d556) |
| APOW /&nbsp;USDC | [`0x0c38B77C8AE9480839aEA8ecbAbFf9640d6476a1`](https://snowscan.xyz/address/0x0c38B77C8AE9480839aEA8ecbAbFf9640d6476a1) | [`0x6B9201aB83EdB4d94B3a0A75D3871878eD41e88f`](https://snowscan.xyz/address/0x6B9201aB83EdB4d94B3a0A75D3871878eD41e88f) |
| APOW /&nbsp;USDT | [`0x024344fCE2E4a343E8b084577da90A4C2C026A1d`](https://snowscan.xyz/address/0x024344fCE2E4a343E8b084577da90A4C2C026A1d) | [`0xa08990B3f5A4d36b60de4c3B7D8a81022f4Ad134`](https://snowscan.xyz/address/0xa08990B3f5A4d36b60de4c3B7D8a81022f4Ad134) |
| XPOW /&nbsp;WAVAX | [`0x4E73020F1DA6880E321e9A32E3F926ED97D77ebD`](https://snowscan.xyz/address/0x4E73020F1DA6880E321e9A32E3F926ED97D77ebD) | [`0x7832B395EaC117b0F59c044a28508Fba7c5156e2`](https://snowscan.xyz/address/0x7832B395EaC117b0F59c044a28508Fba7c5156e2) |
| XPOW /&nbsp;USDC | [`0xFD220509Fb29355513538992a58fF327209d126a`](https://snowscan.xyz/address/0xFD220509Fb29355513538992a58fF327209d126a) | [`0x7365bA550D24f29850f29f213dCD4E4974A516d0`](https://snowscan.xyz/address/0x7365bA550D24f29850f29f213dCD4E4974A516d0) |
| XPOW /&nbsp;USDT | [`0x5537594F8b60D0127dBdaC1aC699199e94332610`](https://snowscan.xyz/address/0x5537594F8b60D0127dBdaC1aC699199e94332610) | [`0x951fFE4F0E7AEf2A2175F45b3fEEe12a424177A3`](https://snowscan.xyz/address/0x951fFE4F0E7AEf2A2175F45b3fEEe12a424177A3) |

Per-pool position contracts (supply position, borrow position, vault) are read off the pool itself:

```solidity
IPool pool = IPool(0xD9e6160f62dd36836Fb47A050276664231728C81);
ISupplyPosition supply = pool.supplyOf(IERC20(APOW));
IBorrowPosition borrow = pool.borrowOf(IERC20(XPOW));
```

The supply/borrow positions are `ERC20Permit` tokens (with the protocol's locking and cap features). A separate `ERC4626` wrapper, `WSupplyPosition` (interface `IWPosition`), is available for tooling that expects a vault interface. **Only supply positions are wrappable** — there is no `WBorrowPosition`.

## Source verification

All deployed contracts have verified source on [snowscan.xyz](https://snowscan.xyz). The deployment commit hash matches the corresponding tag in the source repository.

## Where to go next

- [Integration guide](/for-developers/integration-guide) — how to wire up to these contracts
- [Architecture overview](/for-developers/architecture-overview) — what each contract does
- [CLI and tools](/for-keepers/cli-and-tools) — interact from the command line via `banq-cli`
