# AMMForge environment variables

Create a `.env.local` in the project root for local development. These variables are used by the app for RPC, Jupiter, wallet, and token metadata.

## Required for full functionality

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SOLANA_RPC_MAINNET` | Mainnet RPC URL (optional; falls back to public or Helius if key set) |
| `NEXT_PUBLIC_SOLANA_RPC_DEVNET` | Devnet RPC URL (optional; falls back to public or Helius if key set) |
| `NEXT_PUBLIC_HELIUS_API_KEY_MAINNET` | Helius mainnet API key (optional; used for mainnet RPC) |
| `NEXT_PUBLIC_HELIUS_API_KEY_DEVNET` | Helius devnet API key (optional; used for devnet RPC) |
| `NEXT_PUBLIC_JUPITER_API_KEY` | Jupiter API key for swap quotes and transactions ([portal.jup.ag](https://portal.jup.ag)) |
| `NEXT_PUBLIC_REOWN_PROJECT_ID` | Reown (WalletConnect) AppKit project ID for Solana wallet connection |
| `NEXT_PUBLIC_PINATA_JWT` | Pinata JWT for token image/metadata uploads (Create Token flow) |

## Optional

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_JUPITER_ULTRA_ENDPOINT` | Jupiter API base URL (default: `https://api.jup.ag`) |
| `NEXT_PUBLIC_SOLANA_NETWORK` | Default network: `mainnet-beta` or `devnet` |
| `NEXT_PUBLIC_PLATFORM_FEE_WALLET` | SOL address that receives all platform fees (token creation, pool init, add/remove/lock/claim/burn liquidity, swap). Example: `Gk8veQaHnhXQ5WEPFqLUBrPXBDwmz6GYCgbREyX5gCZ`. If unset, a default address is used. |

## Security

- Do **not** commit `.env.local` or any file containing API keys or JWTs.
- All variables above are `NEXT_PUBLIC_*` and are exposed to the client; do not put server-only secrets here.
- The app does not log API keys or sensitive wallet data.

## Troubleshooting

- **"No project ID is configured" / Reown 403:** Set `NEXT_PUBLIC_REOWN_PROJECT_ID` in `.env.local` (create a project at [dashboard.reown.com](https://dashboard.reown.com)).
- **"Pinata JWT not configured" / image upload fails:** Set `NEXT_PUBLIC_PINATA_JWT` in `.env.local` (get a JWT from [Pinata](https://app.pinata.cloud)).

## Testing

- Use **devnet** first: set `NEXT_PUBLIC_SOLANA_NETWORK=devnet` or switch network in the app (Ctrl+Shift+E).
- Ensure devnet RPC and Jupiter (devnet) work for token creation, pool init, add/remove liquidity, and swap before using mainnet.
