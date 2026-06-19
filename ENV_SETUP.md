# PumpFeed environment variables

Create a `.env.local` file in the project root for local development. Restart `npm run dev` after any change.

## Required for full functionality

| Variable | Scope | Purpose |
|----------|-------|---------|
| `NEXT_PUBLIC_REOWN_PROJECT_ID` | Public | Reown AppKit project ID from [cloud.reown.com](https://cloud.reown.com) — **not** a Jupiter `jup_*` key |
| `HELIUS_API_KEY` or `HELIUS_API_KEY_MAINNET` + `HELIUS_API_KEY_DEVNET` | Server | Helius RPC (via `/api/rpc` proxy on mainnet) |
| `JUPITER_API_KEY` | Server | Jupiter swap quotes (via `/api/jupiter` proxy) |
| `PINATA_JWT` | Server | Token image/metadata IPFS uploads |

## Recommended for devnet on Vercel

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_HELIUS_API_KEY_DEVNET` | Devnet RPC goes **direct to Helius** in the browser (bypasses `/api/rpc` proxy, avoids Vercel timeouts) |
| `NEXT_PUBLIC_APP_URL` | Canonical URL (`http://localhost:3000` locally) |
| `NEXT_PUBLIC_USE_API_PROXY` | Default `true` — keeps mainnet API keys server-side |
| `NEXT_PUBLIC_SOLANA_NETWORK` | Default `mainnet-beta` or `devnet` |
| `NEXT_PUBLIC_PLATFORM_FEE_WALLET` | SOL fee recipient override |
| `NEXT_PUBLIC_BOT_URL` | External Surge bot link |

## Admin shortcuts (hidden)

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+E` | Toggle mainnet ↔ devnet (logo dot: neon = mainnet, white = devnet) |
| `Ctrl+Shift+S` | Clear local token/pool memory |

## Troubleshooting

- **403 WalletConnect / Reown (`api.web3modal.org`, `pulse.walletconnect.org`):** `NEXT_PUBLIC_REOWN_PROJECT_ID` must be a 32-character hex ID from [cloud.reown.com](https://cloud.reown.com). Do **not** put your Jupiter `jup_*` key here — that belongs in `JUPITER_API_KEY`. Add your domain under **Allowed Domains** in the Reown dashboard.
- **503 devnet RPC (`/api/rpc?network=devnet`):** Public Solana devnet RPC is frequently down. Set `HELIUS_API_KEY` on the server, or `NEXT_PUBLIC_HELIUS_API_KEY_DEVNET` for direct devnet RPC (recommended on Vercel).
- **504 devnet RPC on Vercel (`FUNCTION_INVOCATION_TIMEOUT`):** Either add `HELIUS_API_KEY` in Vercel env vars **or** set `NEXT_PUBLIC_HELIUS_API_KEY_DEVNET` so devnet bypasses the serverless proxy entirely. Redeploy after changes.
- **503 Pinata:** Set `PINATA_JWT` in `.env` and restart dev server.

## Security

- Do not commit `.env` or files containing API keys.
- Prefer server-only vars (`HELIUS_API_KEY`, `JUPITER_API_KEY`, `PINATA_JWT`) for mainnet production.
- `NEXT_PUBLIC_HELIUS_API_KEY_DEVNET` is acceptable for devnet testing only (devnet has no real funds).
