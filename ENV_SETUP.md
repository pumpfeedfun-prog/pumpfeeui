# PumpFeed environment variables

Create a `.env` file in the project root for local development. Restart `npm run dev` after any change.

## Required for full functionality

| Variable | Scope | Purpose |
|----------|-------|---------|
| `NEXT_PUBLIC_REOWN_PROJECT_ID` | Public | Reown AppKit project ID from [cloud.reown.com](https://cloud.reown.com) — **not** a Jupiter `jup_*` key |
| `HELIUS_API_KEY` | Server | Helius RPC (via `/api/rpc` proxy) |
| `JUPITER_API_KEY` | Server | Jupiter swap quotes (via `/api/jupiter` proxy) |
| `PINATA_JWT` | Server | Token image/metadata IPFS uploads |

## Recommended

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_APP_URL` | Canonical URL (`http://localhost:3000` locally) |
| `NEXT_PUBLIC_USE_API_PROXY` | Default `true` — keeps API keys server-side |
| `NEXT_PUBLIC_SOLANA_NETWORK` | Default `mainnet-beta` or `devnet` |
| `NEXT_PUBLIC_PLATFORM_FEE_WALLET` | SOL fee recipient override |
| `NEXT_PUBLIC_BOT_URL` | External Surge bot link |

## Admin shortcuts (hidden)

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+E` | Toggle mainnet ↔ devnet (logo dot: neon = mainnet, white = devnet) |
| `Ctrl+Shift+S` | Clear local token/pool memory |

## Troubleshooting

- **401 WalletConnect / empty `projectId`:** Set a valid `NEXT_PUBLIC_REOWN_PROJECT_ID` from Reown dashboard.
- **503 Pinata:** Set `PINATA_JWT` in `.env` and restart dev server.
- **403 RPC:** Set `HELIUS_API_KEY` or use devnet (`Ctrl+Shift+E`) for public RPC fallback.

## Security

- Do not commit `.env` or files containing API keys.
- Prefer server-only vars (`HELIUS_API_KEY`, `JUPITER_API_KEY`, `PINATA_JWT`) with `NEXT_PUBLIC_USE_API_PROXY=true`.
