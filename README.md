# PumpFeed (Next.js)

Solana token launchpad with PumpFeed neon design — feature parity with AMMForge backend, distinct UI.

## Pages

- **The Feed** — Trending + new pair live feed
- **Token Forge** — SPL token creation with authority revocations
- **Meteora Engine** — DAMM v2 liquidity (init, add, remove, burn, burn & earn)
- **Swap Terminal** — Jupiter swaps
- **Portfolio** — Holdings and LP positions
- **Surge Engine** — External volume bot CTA
- **Academy** — Tutorials

## Run

```bash
cd pumpfeed-next
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` and set Reown, Helius, Pinata, Jupiter keys (see `ENV_SETUP.md`).

## Build

```bash
npm run build
npm start
```
