# AMMForge (Next.js + TypeScript)

A full clone of the **AMMForge** design and functionality, built with **Next.js 14** and **TypeScript (TSX)**.

- **Design**: Industrial dark forge × Solana DeFi — Forge Orange `#FF6420`, Electric Blue `#00D9FF`, Molten Gold `#FFD700`, Deep Forge Black `#060810`. Fonts: Exo 2, Plus Jakarta Sans, DM Mono.
- **Landing**: Ticker, nav, hero, meme coin showcase (ticking rows), How it works, Features, Forge Academy CTA, FAQ, final CTA, footer.
- **App**: Wallet modal (Phantom, Solflare, Backpack, Coinbase), sidebar with Create Token, Liquidity, Swap, Portfolio, Forge Academy.
- **Create Token**: 3-step wizard (Token DNA → Brand Forge → Launch Forge) with authority toggles and confetti on “Forge”.
- **Liquidity**: Tabs for Initialize Pool, Add Liquidity, Remove, Burn LP, Burn & Earn (Meteora DAMM v2 styling).
- **Swap**: Jupiter-style swap terminal with flip and slippage.
- **Portfolio**: Stats, token holdings, LP positions table.
- **Forge Academy**: Category filter and full tutorial guides with steps and tips.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For RPC, Jupiter, wallet (Reown), and token image upload (Pinata), set the environment variables described in [ENV_SETUP.md](./ENV_SETUP.md). For Vercel, add the same variables in Project → Settings → Environment Variables.

## Build

```bash
npm run build
npm start
```

## Structure

- `app/` — layout, globals.css, page (renders `<App />`)
- `components/` — BgScene, Logo, CoinCard, MemeCoinShowcase, Landing, WalletModal, Sidebar, TopBar, F, CreatePage, LiquidityPage, SwapPage, PortfolioPage, TutorialsPage, Dashboard, App
- `lib/` — data.ts (MEME_COINS, FEATS, STEPS, FAQS, TUTS, etc.), confetti.ts

All behavior and copy match the original `ammforge.jsx`; styling is in `app/globals.css` with the same classes and keyframes.
