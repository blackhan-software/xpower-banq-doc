# Contract addresses

Latest deployment: **v11c** on **Avalanche C-Chain** (chain ID 43114).

## Governance

| Contract | Address | Role |
|---|---|---|
| BOSS | [`0x5630140E6eCB6242615E9E628095E1A4Ce3903c3`](https://snowscan.xyz/address/0x5630140E6eCB6242615E9E628095E1A4Ce3903c3) | Protocol owner (multisig) |
| ACMA | [`0xCe5f9592AE92069C730eFE2236162Ef2f12d06a6`](https://snowscan.xyz/address/0xCe5f9592AE92069C730eFE2236162Ef2f12d06a6) | Access-control manager (OpenZeppelin `AccessManager`) |
| CAPS | [`0x57F50Fb3887D8722bEAdCef4dAEcF70eECaB5b4A`](https://snowscan.xyz/address/0x57F50Fb3887D8722bEAdCef4dAEcF70eECaB5b4A) | Delta-based cap wrapper (`incSupply`/`decSupply`/`incBorrow`/`decBorrow`) |
| POLS | [`0x0252562532D22402F080245408b072bB3aCb477D`](https://snowscan.xyz/address/0x0252562532D22402F080245408b072bB3aCb477D) | Protocol-owned-liquidity fetch wrapper (`fetch` variants) |

`CAPS` and `POLS` are supervised singletons deployed alongside the core contracts; they receive per-pool roles at enrollment. See [Caps wrapper and circuit breaker](/features/position-caps/caps-wrapper-and-circuit-breaker) and [Fetching POL](/features/protocol-owned-liquidity/fetching-and-roles).

## Tokens

| Symbol | Address |
|---|---|
| APOW | [`0x4188f2467109a12827751ff5320ee2d7974AAc33`](https://snowscan.xyz/address/0x4188f2467109a12827751ff5320ee2d7974AAc33) |
| XPOW | [`0xD3CF654A8F6b3922151a86D1eF74aC11c14a8edF`](https://snowscan.xyz/address/0xD3CF654A8F6b3922151a86D1eF74aC11c14a8edF) |
| WAVAX | [`0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7`](https://snowscan.xyz/address/0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7) |
| USDC | [`0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E`](https://snowscan.xyz/address/0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E) |
| USDT | [`0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7`](https://snowscan.xyz/address/0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7) |
| BTC.b | [`0x152b9d0FdC40C096757F570A51E494bd4b943E50`](https://snowscan.xyz/address/0x152b9d0FdC40C096757F570A51E494bd4b943E50) |

`BTC.b` is deployed as a recognised collateral token but has no live pool yet.

## Pools and oracles

Each pool pairs two tokens; the oracle (a `Seer` EWMA price-tracker) reports the spot/TWAP price of one asset in units of the other. The first column is the pool's canonical pair name.

| Pair | Pool | Oracle |
|---|---|---|
| APOW /&nbsp;XPOW | [`0x7624b910563b2286b1eC8caa695F30e0659d5329`](https://snowscan.xyz/address/0x7624b910563b2286b1eC8caa695F30e0659d5329) | [`0x37AF4FF99139955929B5e7B29fE03CcB61E6aE75`](https://snowscan.xyz/address/0x37AF4FF99139955929B5e7B29fE03CcB61E6aE75) |
| APOW /&nbsp;WAVAX | [`0x8eE23A071fDB71751Fc20F1519C74F4F5ccA86cB`](https://snowscan.xyz/address/0x8eE23A071fDB71751Fc20F1519C74F4F5ccA86cB) | [`0x70891dB1b08946e6F5eab87903b56b82e842ae39`](https://snowscan.xyz/address/0x70891dB1b08946e6F5eab87903b56b82e842ae39) |
| APOW /&nbsp;USDC | [`0x2C525f1457BD635732169A195Fbb79796D33aB7a`](https://snowscan.xyz/address/0x2C525f1457BD635732169A195Fbb79796D33aB7a) | [`0xf528c747460003C209056b23ce1c7179bae50a91`](https://snowscan.xyz/address/0xf528c747460003C209056b23ce1c7179bae50a91) |
| APOW /&nbsp;USDT | [`0x2F39Ca51396Ce7596BE11D7f5846bf44d30aF221`](https://snowscan.xyz/address/0x2F39Ca51396Ce7596BE11D7f5846bf44d30aF221) | [`0x40Cd2f557FDEdAB3d1EdE38635B268473806495E`](https://snowscan.xyz/address/0x40Cd2f557FDEdAB3d1EdE38635B268473806495E) |
| XPOW /&nbsp;WAVAX | [`0x1C46701608e4877cdE7F7B4A451289DF943CbC3b`](https://snowscan.xyz/address/0x1C46701608e4877cdE7F7B4A451289DF943CbC3b) | [`0x885074D9D51fd0cf7c34F87D2366A61000cbe321`](https://snowscan.xyz/address/0x885074D9D51fd0cf7c34F87D2366A61000cbe321) |
| XPOW /&nbsp;USDC | [`0x0C9640C228Df8DB4F52D9b3B075F570E2b1B725A`](https://snowscan.xyz/address/0x0C9640C228Df8DB4F52D9b3B075F570E2b1B725A) | [`0xD6043383E4F87Cc4DCEDDb44eFC18c615029C955`](https://snowscan.xyz/address/0xD6043383E4F87Cc4DCEDDb44eFC18c615029C955) |
| XPOW /&nbsp;USDT | [`0x7EAfE345f0EF74E6092a173A65a4b16cF5404612`](https://snowscan.xyz/address/0x7EAfE345f0EF74E6092a173A65a4b16cF5404612) | [`0xC10dCf6d550a302466FE08A43999f710fB3c10d3`](https://snowscan.xyz/address/0xC10dCf6d550a302466FE08A43999f710fB3c10d3) |

Per-pool position contracts (supply position, borrow position, vault) are read off the pool itself:

```solidity
IPool pool = IPool(0x7624b910563b2286b1eC8caa695F30e0659d5329);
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
