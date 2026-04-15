export interface MemeCoin {
  sym: string;
  name: string;
  emoji: string;
  g1: string;
  g2: string;
  chg: string;
  pos: boolean;
}

export const MEME_COINS: MemeCoin[] = [
  { sym: "BONK", name: "Bonk", emoji: "🐕", g1: "#F7931A", g2: "#FF6420", chg: "+12.4%", pos: true },
  { sym: "WIF", name: "dogwifhat", emoji: "🎩", g1: "#A855F7", g2: "#7C3AED", chg: "+8.7%", pos: true },
  { sym: "POPCAT", name: "Popcat", emoji: "😸", g1: "#EC4899", g2: "#F43F5E", chg: "-3.2%", pos: false },
  { sym: "BOME", name: "Book of Meme", emoji: "📖", g1: "#06B6D4", g2: "#0EA5E9", chg: "+21.1%", pos: true },
  { sym: "MEW", name: "cat in a dogs world", emoji: "🐱", g1: "#F97316", g2: "#EF4444", chg: "+5.8%", pos: true },
  { sym: "MYRO", name: "Myro", emoji: "🐶", g1: "#10B981", g2: "#059669", chg: "+14.3%", pos: true },
  { sym: "PONKE", name: "Ponke", emoji: "🐒", g1: "#FF6B35", g2: "#FF8C42", chg: "-1.9%", pos: false },
  { sym: "SLERF", name: "Slerf", emoji: "😴", g1: "#8B5CF6", g2: "#6D28D9", chg: "+33.2%", pos: true },
  { sym: "GIGA", name: "Gigachad", emoji: "💪", g1: "#1D4ED8", g2: "#2563EB", chg: "+7.5%", pos: true },
  { sym: "MOODENG", name: "Moo Deng", emoji: "🦛", g1: "#D97706", g2: "#B45309", chg: "+45.6%", pos: true },
  { sym: "PNUT", name: "Peanut the Squirrel", emoji: "🐿️", g1: "#92400E", g2: "#78350F", chg: "+18.9%", pos: true },
  { sym: "CHILLGUY", name: "Chill Guy", emoji: "🧘", g1: "#2DD4BF", g2: "#14B8A6", chg: "+62.1%", pos: true },
  { sym: "NEIRO", name: "Neiro", emoji: "🐕", g1: "#F59E0B", g2: "#D97706", chg: "-5.4%", pos: false },
  { sym: "FWOG", name: "Fwog", emoji: "🐸", g1: "#22C55E", g2: "#16A34A", chg: "+9.3%", pos: true },
  { sym: "GOAT", name: "Goat", emoji: "🐐", g1: "#E2E8F0", g2: "#94A3B8", chg: "+28.7%", pos: true },
  { sym: "ACT", name: "Act I: The AI Prophecy", emoji: "🤖", g1: "#7C3AED", g2: "#6D28D9", chg: "+11.2%", pos: true },
  { sym: "TRUMP", name: "TRUMP", emoji: "🇺🇸", g1: "#B91C1C", g2: "#991B1B", chg: "+4.1%", pos: true },
  { sym: "SAMO", name: "Samoyed Coin", emoji: "🐩", g1: "#0284C7", g2: "#0369A1", chg: "+2.8%", pos: true },
  { sym: "DOGGO", name: "Doggo", emoji: "🐕‍🦺", g1: "#CA8A04", g2: "#A16207", chg: "+6.2%", pos: true },
  { sym: "WOJAK", name: "Wojak", emoji: "😭", g1: "#475569", g2: "#334155", chg: "-8.7%", pos: false },
];

export const LANDING_TICKS = [
  "⚒️ 47,200+ Tokens Forged",
  "🌊 2,100+ Liquidity Pools",
  "💰 $18M+ Total Value Locked",
  "🔥 Powered by Meteora DAMM v2",
  "⚡ Built on Solana",
  "✅ 100% Non-Custodial",
  "🏆 #1 Solana Token Creator",
];

export const FEATS = [
  { i: "⚡", t: "Instant on Solana", d: "Deploy your SPL token in under 60 seconds. Roughly 0.1 SOL in fees. No code. No complexity.", c: "#FF6420" },
  { i: "🔐", t: "Full Authority Control", d: "Revoke mint, freeze & update authorities on-chain. Signal trust with permanent, cryptographic proof.", c: "#00D9FF" },
  { i: "🌊", t: "Meteora DAMM v2", d: "Cheapest pool creation on Solana at ~0.022 SOL. Anti-sniper schedules, LP NFTs & dynamic fees.", c: "#BB77FF" },
  { i: "🔄", t: "Jupiter Swap", d: "Best-execution swaps routed across every Solana DEX. Find the juiciest price on every single trade.", c: "#FFD700" },
  { i: "📈", t: "Live Portfolio", d: "Real-time PnL, LP fee tracking, pool positions and token analytics — all in one forge-hot dashboard.", c: "#FF2D55" },
  { i: "🎓", t: "Step-by-Step Guides", d: "From wallet setup to Burn & Earn mastery — our deep-dive tutorials make every feature crystal clear.", c: "#44BB66" },
];

export const STEPS = [
  { n: "01", e: "🔌", t: "Connect Wallet", d: "Plug in Phantom, Solflare or Backpack in one click. No sign-up, no KYC, no drama.", c: "#FF6420" },
  { n: "02", e: "⚒️", t: "Forge Your Token", d: "Name, brand, set supply. Two minutes of work. Looks like two months of engineering.", c: "#00D9FF" },
  { n: "03", e: "🌊", t: "Ignite Liquidity", d: "Initialize a Meteora DAMM v2 pool. Set price, fuel with tokens, watch the volume pour in.", c: "#BB77FF" },
  { n: "04", e: "🚀", t: "Launch & Conquer", d: "Swap, track your portfolio, earn LP fees. Your legend begins the moment you forge.", c: "#FFD700" },
];

export const FAQS = [
  { q: "How much SOL do I need?", a: "Approximately 0.1–0.15 SOL covers token mint, metadata rent, and our platform fee. Creating a Meteora DAMM v2 liquidity pool is an additional ~0.022 SOL. Extremely cheap compared to any EVM chain — you'll spend more on gas fees on Ethereum just saying hello." },
  { q: "What is 'revoking authority'?", a: "Solana SPL tokens have three authority types: Mint (can create more tokens), Freeze (can freeze holder wallets), and Update (can change metadata). Revoking any of these is permanent and on-chain. Revoking mint authority = fixed supply forever. This is the #1 trust signal in Solana DeFi." },
  { q: "What is Meteora DAMM v2?", a: "DAMM v2 is a next-generation constant-product AMM built by Meteora. Key advantages: 90% cheaper pool creation than DLMM (~0.022 SOL), anti-sniper fee scheduling to protect your launch from bots, LP Position NFTs (your LP stake is a tradeable NFT), single-sided deposits, and dynamic fee optimization. It's the best launch liquidity infrastructure on Solana right now." },
  { q: "Is AMMForge mobile-friendly?", a: "Yes. AMMForge is fully responsive and built mobile-first with React Native compatibility in mind. Every feature — token creation, liquidity management, swaps, and portfolio — works on any screen size." },
  { q: "Do you take a cut of my token supply?", a: "Never. AMMForge charges only a small flat SOL fee at token creation. You keep 100% of your token supply. We don't take protocol fees on swaps or liquidity. No hidden tokenomics. No rug. 🤝" },
];

export const TUTORIAL_LINKS = [
  { i: "🔌", t: "Connecting your wallet", l: "Beginner", c: "tg-grn" },
  { i: "⚒️", t: "Forging your first SPL token", l: "Beginner", c: "tg-grn" },
  { i: "🌊", t: "Setting up a DAMM v2 pool", l: "Intermediate", c: "tg-blue" },
  { i: "🔒", t: "Revoking authorities safely", l: "Beginner", c: "tg-grn" },
  { i: "💎", t: "Burn & Earn liquidity strategy", l: "Advanced", c: "tg-pur" },
];

export interface VideoChapter {
  time: string;
  seconds: number;
  title: string;
  blurb: string;
  anchorId?: string;
}

export interface LandingVideoSeries {
  id: string;
  title: string;
  subtitle: string;
  youtubeUrl: string;
  youtubeEmbedUrl: string;
  disclaimer: string;
  chapters: VideoChapter[];
}

export const LANDING_VIDEO_SERIES: LandingVideoSeries = {
  id: "launch-to-profit",
  title: "Launch to Profit on AMMForge",
  subtitle:
    "Wallet setup, creation, liquidity, promotion, and profit flow in one tactical walkthrough.",
  youtubeUrl: "https://youtu.be/HS_pi_L8hPQ",
  youtubeEmbedUrl: "https://www.youtube.com/embed/HS_pi_L8hPQ",
  disclaimer:
    "Educational content only. Not financial advice. Always do your own research before launching or trading any token.",
  chapters: [
    {
      time: "00:00",
      seconds: 0,
      title: "Introduction / Wallet Connection",
      blurb: "Quick onboarding for first-time builders before touching launch flows.",
    },
    {
      time: "00:20",
      seconds: 20,
      title: "DexScreener vs Pump.fun",
      blurb: "Covers launch surface differences and where visibility compounds faster.",
    },
    {
      time: "00:40",
      seconds: 40,
      title: "Viral Strategy",
      blurb: "Positioning and narrative setup that support traction after launch.",
    },
    {
      time: "00:55",
      seconds: 55,
      title: "Disclaimer",
      blurb: "Risk framing and responsibility reminder before execution.",
    },
    {
      time: "01:08",
      seconds: 68,
      title: "Picking the Right Method",
      blurb: "How to choose your path based on token goals and liquidity intent.",
    },
    {
      time: "02:00",
      seconds: 120,
      title: "Create Memecoin on AMMForge",
      blurb: "Token creation flow with practical setup decisions.",
      anchorId: "landing-how",
    },
    {
      time: "04:22",
      seconds: 262,
      title: "Add Liquidity",
      blurb: "Pool initialization and first liquidity deployment.",
      anchorId: "landing-features",
    },
    {
      time: "04:55",
      seconds: 295,
      title: "Memecoin Promotion (Volume Bot)",
      blurb: "Volume boost strategy and trend visibility acceleration.",
      anchorId: "landing-features",
    },
    {
      time: "06:30",
      seconds: 390,
      title: "Photon",
      blurb: "External trading ecosystem context and flow continuation.",
    },
    {
      time: "07:45",
      seconds: 465,
      title: "Remove Liquidity",
      blurb: "When and why to reduce liquidity exposure safely.",
      anchorId: "landing-features",
    },
    {
      time: "08:10",
      seconds: 490,
      title: "Profit Calculation",
      blurb: "Simple framework for evaluating realized outcomes.",
    },
    {
      time: "08:20",
      seconds: 500,
      title: "Outro",
      blurb: "Final launch reminders and next actions.",
      anchorId: "landing-contact",
    },
  ],
};

export interface TutStep {
  n: number;
  t: string;
  b: string;
  tip: string;
  type: "warn" | "info" | "ok";
}

export interface Tutorial {
  id: string;
  i: string;
  t: string;
  cat: string;
  lvl: string;
  time: string;
  c: string;
  intro: string;
  steps: TutStep[];
  warn: string;
}

export const TUTS: Tutorial[] = [
  {
    id: "wallet",
    i: "🔌",
    t: "Connecting Your Wallet",
    cat: "Getting Started",
    lvl: "Beginner",
    time: "2 min",
    c: "#FF6420",
    intro: "Before you can forge tokens, add liquidity, or swap — you need a Solana wallet. This guide walks through every step.",
    steps: [
      { n: 1, t: "Install a Wallet", b: "Go to phantom.app (Chrome/Firefox/Brave) or solflare.com and install their browser extension. On mobile, download from App Store or Google Play. Phantom is the most beginner-friendly and most widely supported wallet in the Solana ecosystem.", tip: "🔑 Write your 12-word seed phrase on paper and store it offline in a safe location. NEVER share it digitally or with anyone. This phrase = total access to your funds.", type: "warn" },
      { n: 2, t: "Click 'Launch App' on AMMForge", b: "On the AMMForge homepage, click the orange 'Launch App' button. A wallet selection modal will appear listing all supported wallets: Phantom, Solflare, Backpack, and Coinbase Wallet. Click the wallet you've installed.", tip: "💡 If your wallet isn't listed or you receive an error, make sure the browser extension is enabled and you're using a supported browser (Chrome, Firefox, or Brave).", type: "info" },
      { n: 3, t: "Approve the Connection", b: "Your wallet will pop up requesting permission to connect to ammforge.com. This is a read-only connection — it lets AMMForge see your public address and token balances, but cannot move your funds or sign transactions without your explicit approval each time.", tip: "✅ Always verify the domain shown in the wallet popup is ammforge.com before approving. Bookmark the official site to protect yourself from phishing.", type: "warn" },
      { n: 4, t: "Fund Your Wallet & You're In!", b: "You'll land on the AMMForge dashboard. To forge a token, you need about 0.15 SOL to cover fees. Buy SOL on any exchange (Coinbase, Kraken, Binance) and send it to your wallet address. Solana transaction fees are near-zero — roughly $0.0001 per tx.", tip: "⚡ Solana processes transactions in ~400ms and fees are so low you'll barely notice them. Night and day compared to any EVM chain.", type: "ok" },
    ],
    warn: "Always verify you're on the official AMMForge site. Bookmark ammforge.com to stay safe from phishing sites.",
  },
  {
    id: "create",
    i: "⚒️",
    t: "Forging Your First SPL Token",
    cat: "Getting Started",
    lvl: "Beginner",
    time: "5 min",
    c: "#FF6420",
    intro: "Creating a custom Solana token takes about 2 minutes and costs ~0.1 SOL. This guide walks through AMMForge's 3-step wizard.",
    steps: [
      { n: 1, t: "Step 1 — Token DNA: Name, Symbol & Supply", b: "Navigate to 'Create Token ⚒️' in the sidebar. Fill in your core details:\n• Name: Full token name (e.g. 'Forge Pepe'). Max 32 characters.\n• Symbol: The ticker (e.g. 'FRGE'). 3–6 characters works best.\n• Decimals: Leave at 9 (same as SOL). Only change if you have a specific technical reason.\n• Total Supply: 1,000,000,000 (1B) is popular for meme tokens. 100M for utility tokens. This is the TOTAL amount — ever.", tip: "🧠 Supply is permanent if you revoke mint authority (recommended). Think carefully. High supply = low unit price but more 'affordable' feel. Common meme coin supplies: 1B, 10B, 1T.", type: "info" },
      { n: 2, t: "Step 2 — Brand Forge: Image, Description & Socials", b: "Upload your token logo (PNG or JPG, minimum 200×200px, max 1MB). Square images work best. Write a compelling description — this appears on Solscan, Birdeye, and in Phantom wallets everywhere your token is held.\n\nAdd social links: website, Twitter/X, Telegram, Discord. These are stored directly in on-chain Metaplex metadata and appear automatically on every explorer and wallet.", tip: "🎨 Your logo is the single most important visual element. Spend real time on this. Use Canva, Figma, or hire a designer on Fiverr. A great logo converts skeptics into holders.", type: "info" },
      { n: 3, t: "Step 3 — Launch Forge: Authorities & Deploy", b: "Choose which authorities to revoke (see the Authority Guide for details). Our defaults (revoke Mint + Freeze) are recommended for any public launch. Revocation is permanent and builds massive trust.\n\nReview the launch summary to verify all details. Click 'Forge Token on Mainnet!' and approve the transaction in your wallet. Solana confirms in 1–3 seconds.", tip: "🚀 After the transaction confirms, you'll get a confetti burst 🎉 and your token's mint address. Copy this — it's your token's permanent on-chain ID. Share it with your community!", type: "ok" },
    ],
    warn: "All details are permanent after deployment — especially supply and symbol. Double-check everything before clicking Forge.",
  },
  {
    id: "revoke",
    i: "🔒",
    t: "Authority Revocation Guide",
    cat: "Getting Started",
    lvl: "Beginner",
    time: "3 min",
    c: "#FF6420",
    intro: "Authority revocation is the most powerful trust signal in Solana DeFi. This guide explains each authority and when to revoke it.",
    steps: [
      { n: 1, t: "Mint Authority — What It Is", b: "Mint Authority is the power to create additional tokens at any time. If you hold this, you could theoretically print unlimited tokens and dump on holders — this is the #1 rug pull vector on Solana.\n\nRevoking permanently fixes the supply. Once revoked, not even AMMForge can mint new tokens. This is a cryptographic, on-chain guarantee.", tip: "📊 Many Solana launchpads and DEX aggregators visually highlight tokens with active mint authority as higher risk. Revoking can immediately improve your token's perceived credibility.", type: "warn" },
      { n: 2, t: "Freeze Authority — What It Is", b: "Freeze Authority lets the creator freeze any token holder's account, preventing them from transferring tokens. It exists for regulatory compliance (e.g., stablecoins) but is a massive red flag for community tokens.\n\nRevoking proves you can never prevent anyone from moving their tokens — total holder sovereignty.", tip: "🔑 Phantom and other wallets now display explicit freeze authority warnings to users. Revoking this warning removes friction and builds confidence on day one.", type: "info" },
      { n: 3, t: "Update Authority — What It Is", b: "Update Authority controls your token's metadata — name, symbol, description, image, and social links. Keeping it active lets you update branding if you rebrand later.\n\nRevoking permanently locks all metadata. Most serious projects eventually do this to show maximum commitment, but it's the most optional of the three.", tip: "🤔 Recommendation: Revoke Mint + Freeze immediately on launch. Consider revoking Update after your brand is stable (typically 30–90 days post-launch).", type: "info" },
      { n: 4, t: "How to Revoke on AMMForge", b: "Revoke during token creation (Step 3 of the Forge Wizard) or anytime via Portfolio → Manage on your token.\n\nEach revocation is a separate on-chain transaction costing ~0.001 SOL. It processes in 1–3 seconds. The action is immediately visible on Solscan.io on your token's page.", tip: "✅ After revoking, share the transaction signature with your community as cryptographic proof. Tweet it, pin it in Telegram, post it everywhere. Transparency = trust = volume.", type: "ok" },
    ],
    warn: "Revocations are PERMANENT and cannot be undone by anyone. Be 100% certain before confirming. There is no undo button — on-chain or otherwise.",
  },
  {
    id: "damm",
    i: "🌊",
    t: "Setting Up a DAMM v2 Pool",
    cat: "Liquidity Management",
    lvl: "Intermediate",
    time: "8 min",
    c: "#00D9FF",
    intro: "Meteora DAMM v2 is the best AMM technology for Solana launches. This guide covers creating and initializing a pool for your token.",
    steps: [
      { n: 1, t: "Why DAMM v2?", b: "Meteora Dynamic AMM v2 was built specifically for new token launches. Key advantages over alternatives:\n• 90% cheaper pool creation (~0.022 SOL vs ~0.2 SOL for DLMM)\n• Anti-sniper fee scheduling (protect your launch from bots)\n• Single-sided deposit support (add only your token, no initial capital required)\n• LP Position NFTs (your stake = tradeable NFT in your wallet)\n• Dynamic fee optimization based on market conditions\n• Automatic listing on Meteora, Jupiter, and major aggregators", tip: "📈 Pools on Meteora DAMM v2 appear on Jupiter aggregator within minutes. This means any user searching for your token will find it immediately across all Solana DEX interfaces.", type: "info" },
      { n: 2, t: "Navigate to Liquidity → Initialize Pool", b: "In the AMMForge dashboard sidebar, click 'Liquidity 🌊' then select the 'Initialize Pool' tab.\n\nEnter your token's mint address in Token A. For Token B, enter:\n• SOL: So11111111111111111111111111111111111111112\n• USDC: EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v\n\nSOL pairs are most common for meme launches. USDC pairs suit more stable utility tokens.", tip: "💡 SOL pairs benefit from Solana's deep SOL liquidity network. When someone on Jupiter searches for your token, SOL is the most common routing currency, giving your pool more visibility.", type: "info" },
      { n: 3, t: "Set Price, Amount & Pool Mode", b: "Initial Price: How much Token B per 1 Token A. If launching 1 FRGE = 0.000001 SOL, enter 0.000001.\n\nLiquidity Mode:\n• Constant Product [0, ∞] — Spreads liquidity across all prices. Ideal for new tokens where price direction is unknown. RECOMMENDED for launches.\n• Concentrated [Min, Max] — Higher capital efficiency but requires you to predict a price range. If price leaves the range, you earn no fees.", tip: "🎯 Always use Constant Product for brand new token launches. You don't know where price will go. Concentrated positions become worthless if price moves outside your range — not ideal during volatile launch days.", type: "warn" },
      { n: 4, t: "Review Fees & Initialize", b: "Before confirming, the fee panel shows:\n• Base Fee: 0.25% per swap (you earn this forever)\n• Dynamic Fee: Auto-adjusted based on volatility (you earn more during high vol)\n• Anti-Sniper Schedule: High fee (e.g., 5%) at pool creation, decreasing to base fee over 1–4 hours. Protects against bots.\n\nClick 'Initialize Pool' and approve two wallet transactions: pool creation (~0.022 SOL) and initial liquidity deposit. After confirmation, your pool is live!", tip: "🚀 After launch, share the Meteora pool link with your community immediately. Post it in Telegram, Discord, Twitter. Link also appears on Birdeye and Dexscreener automatically.", type: "ok" },
    ],
    warn: "Once liquidity is added, trading begins immediately. Ensure your community knows the launch time to avoid chaos and disappointment from bots.",
  },
  {
    id: "addliq",
    i: "💧",
    t: "Managing Liquidity Positions",
    cat: "Liquidity Management",
    lvl: "Intermediate",
    time: "6 min",
    c: "#00D9FF",
    intro: "Learn how to add to existing pools, manage your LP Position NFTs, and optimize positions for maximum returns.",
    steps: [
      { n: 1, t: "Understanding LP Position NFTs", b: "In DAMM v2, your liquidity stake is a tradeable NFT in your wallet. This NFT:\n• Proves your share of the pool\n• Accumulates trading fees over time\n• Can be transferred, sold, or burned\n• Enables Burn & Earn mechanics\n\nYou can hold multiple position NFTs from the same or different pools. Each add creates a new Position NFT.", tip: "🖼️ Your position NFT appears in your Phantom wallet NFT tab like any other NFT. You can view it on Tensor or MagicEden. Some communities flex their LP positions as badges of commitment.", type: "info" },
      { n: 2, t: "Adding More Liquidity", b: "Navigate to Liquidity → Add Liquidity. Enter the pool address and the amounts you want to deposit.\n\nFor constant product pools, deposits must match the current price ratio. AMMForge auto-calculates — enter one amount and the other fills automatically.\n\nEach deposit creates a new Position NFT.", tip: "📊 Adding more liquidity grows your pool share and proportionally increases your fee earnings. More liquidity also means tighter spreads for traders, which drives more volume — creating a positive feedback loop.", type: "info" },
      { n: 3, t: "Claiming Fees", b: "Fees accumulate automatically in your position. To claim:\n1. Go to Portfolio → LP Positions\n2. Click 'Claim' on any position\n3. Approve the wallet transaction\n\nFees are paid in both token pair assets. No lock-up. Claim as often as you want. Minimum claim amount is whatever has accumulated.", tip: "💰 Pro strategy: compound your fees by re-adding them to the pool. If your APY is 200%, compounding monthly turns that into 600%+ effective yield. Let the forge work for you.", type: "ok" },
      { n: 4, t: "Impermanent Loss — The Reality", b: "Impermanent loss (IL) occurs when the price ratio of your tokens changes after depositing. If your token goes up 10x while you're providing liquidity, you end up with fewer tokens than if you'd just held.\n\nFor token creators: IL is usually not a concern because:\n• You received tokens at near-zero cost\n• Fee earnings typically exceed IL at high-volume pools\n• Your goal is ecosystem liquidity, not pure ROI", tip: "🧮 IL only becomes real when you remove liquidity. While your position is active, it's unrealized. If prices revert to original ratio, IL disappears entirely. Focus on growing volume, not worrying about IL.", type: "warn" },
    ],
    warn: "Only add liquidity you can afford to have locked in the pool. Early-stage token launches are volatile and subject to significant impermanent loss.",
  },
  {
    id: "burnearn",
    i: "💎",
    t: "Burn & Earn Strategy",
    cat: "Liquidity Management",
    lvl: "Advanced",
    time: "5 min",
    c: "#BB77FF",
    intro: "Burn & Earn is one of the most powerful trust moves a token creator can make. Lock liquidity permanently while continuing to earn fees forever.",
    steps: [
      { n: 1, t: "What is Burn & Earn?", b: "Burn & Earn lets you permanently lock your LP position while keeping 100% of the fee stream.\n\nNormal LP: Deposit → Earn Fees → Withdraw anytime\nBurn & Earn: Deposit → Earn Fees → NEVER withdraw (but earn fees forever)\n\nYour locked liquidity stays in the pool permanently, making it deeply liquid forever. This is mathematically impossible to rug — you've given up the ability to drain the pool.", tip: "🌟 When you Burn & Earn, you're making a cryptographic, immutable, on-chain promise that this liquidity will be here forever. That's not a marketing claim — it's a mathematical fact.", type: "info" },
      { n: 2, t: "Why It Builds Massive Community Trust", b: "The primary rug pull fear in DeFi is: 'What if they drain the liquidity pool?' Burn & Earn eliminates this fear completely.\n\nPublic benefits:\n• Verifiable on-chain by anyone (Solscan, Meteora explorer)\n• Required by many major KOLs and influencers before promoting\n• Listed as 'liquidity locked' on DEX aggregators (Birdeye, Dexscreener)\n• Demonstrates long-term conviction\n• Builds organic holder confidence = more buying pressure", tip: "📢 When you do Burn & Earn, announce it publicly with the transaction signature. Frame it as a forever commitment. Pin it. This single action can turn skeptics into believers and drive significant organic volume.", type: "info" },
      { n: 3, t: "How to Execute Burn & Earn", b: "Navigate to Liquidity → Burn & Earn tab. Enter your Position NFT address. Read the warning carefully. Check the confirmation checkbox. Click 'Enable Burn & Earn Mode'.\n\nTwo things happen on-chain:\n1. Your LP Position NFT is permanently burned (disappears from wallet)\n2. Fee claim rights are tied to your wallet address permanently\n\nThis is irreversible. There is no undo.", tip: "⚠️ After execution, your position NFT disappears from your wallet. This is expected and correct! Fee claims are now directly tied to your wallet — go to Portfolio → LP Positions to see your burned position and claim fees.", type: "warn" },
      { n: 4, t: "Claiming Fees from Burned Position", b: "Navigate to Portfolio → LP Positions. Burned positions show with a 💎 badge and 'Burn & Earn' label. Click 'Claim' to collect accumulated fees.\n\nFees accumulate forever as long as people trade the pair. More volume = more fees for you. With a deeply liquid pool, this generates real passive income indefinitely.", tip: "💡 Burned position fees are the purest passive income in DeFi — you'll never be able to withdraw principal, but fee claims are unconditional and eternal. Good marketing = volume = fees = your income. Pure alignment.", type: "ok" },
    ],
    warn: "Burn & Earn is PERMANENT. Only commit if you have genuine long-term conviction. You cannot reclaim principal under any circumstances, ever.",
  },
  {
    id: "sniper",
    i: "🛡️",
    t: "Anti-Sniper Fee Scheduling",
    cat: "Advanced Topics",
    lvl: "Advanced",
    time: "7 min",
    c: "#FF8C42",
    intro: "Bot snipers can destroy token launches before real buyers get a chance. DAMM v2's anti-sniper scheduler is your shield — here's how to use it.",
    steps: [
      { n: 1, t: "What is Bot Sniping?", b: "When a new liquidity pool goes live, automated bots scan the Solana mempool for pool creation transactions. In milliseconds, they execute a large buy at launch price using Jito bundles and MEV tips — then dump on organic buyers who come after.\n\nResult: Price pumps instantly then immediately crashes as bots sell. Real community members buy the dump. Morale collapses. The launch is destroyed.", tip: "🤖 Modern Solana sniping bots are extremely sophisticated. Without protection, assume multiple bots will hit your launch. The anti-sniper scheduler is not optional for high-expectation launches.", type: "warn" },
      { n: 2, t: "How the Fee Scheduler Protects You", b: "DAMM v2 lets you set a custom fee schedule that starts HIGH at launch and gradually decreases to your base fee:\n\nExample schedule:\n• Launch → 10 min: 5.0% fee\n• 10 → 30 min: 2.0% fee\n• 30 → 60 min: 0.5% fee\n• 60 min → forever: 0.25% base fee\n\nAt 5% fee, sniping is economically unviable. A bot would lose money on the round trip buy+sell. They move on to easier targets.", tip: "📐 Your initial fee percentage should reflect expected launch hype. Higher expected volume = more aggressive bots = higher needed initial fee. A 3% initial fee stops most bots. 5–10% stops essentially all.", type: "info" },
      { n: 3, t: "Configuring Your Schedule", b: "In the Initialize Pool flow, the fee configuration panel shows your options. Anti-sniper scheduling is enabled by default with Meteora's recommended settings.\n\nTo customize:\n• Set Initial Fee % (typically 3–10%)\n• Set Decay Period (total time to reach base fee, typically 30 min–4 hrs)\n• Set Decay Type:\n  - Linear: Fees decrease at steady rate\n  - Exponential: Fast initial drop, slow approach to base fee (recommended)\n\nThe schedule is baked into the pool's on-chain config and cannot be changed after creation.", tip: "🔧 Exponential decay is generally superior — fees drop fast in the first minutes (discouraging bots, who hit within seconds of launch) but stabilize quickly for regular organic traders who come minutes later.", type: "info" },
      { n: 4, t: "Announcing Your Schedule Publicly", b: "Your anti-sniper schedule is a marketing asset. Before launch:\n1. Share the fee schedule publicly — initial % and exact time it normalizes\n2. Frame it as community protection: 'We care about real holders'\n3. Share the Meteora pool link after creation showing the live fee tier\n4. Create a countdown to when fees normalize — creates anticipation\n\nThis turns a technical protection mechanism into a trust-building narrative.", tip: "🚀 Pro move: tweet 'Fees drop to 0.25% in T-minus 30 minutes' as the schedule runs down. Create a countdown. Real community members who waited get rewarded with normal fees. Bots who already paid 5% are already gone.", type: "ok" },
    ],
    warn: "Anti-sniper fee schedules cannot be modified after pool creation. Plan your exact schedule before initializing — you can't adjust it later.",
  },
  {
    id: "swap-g",
    i: "🔄",
    t: "Using the Swap Terminal",
    cat: "Advanced Topics",
    lvl: "Beginner",
    time: "3 min",
    c: "#FF2D55",
    intro: "AMMForge's built-in Swap Terminal uses Jupiter aggregation for best-execution swaps across all Solana DEXs.",
    steps: [
      { n: 1, t: "Open the Swap Terminal", b: "Click 'Swap 🔄' in the dashboard sidebar. The terminal loads with SOL as the default input. Jupiter aggregator runs in the background, scanning Raydium, Orca, Meteora, Whirlpool, and dozens of other DEXs to find the best price for your exact swap.", tip: "💡 Always ensure your wallet is connected and has enough SOL not just for the swap, but also for transaction fees (~0.0001 SOL per tx — barely anything on Solana).", type: "info" },
      { n: 2, t: "Select Tokens & Amount", b: "Click the token selector buttons to choose input and output tokens. You can search by name (e.g., 'BONK', 'WIF') or paste a mint address directly.\n\nEnter your input amount and the output calculates automatically based on current pool prices.", tip: "🔍 For very new tokens, search by mint address for accuracy. You can find mint addresses on Solscan.io, Birdeye.so, or in any official project announcements.", type: "info" },
      { n: 3, t: "Setting Slippage Tolerance", b: "Slippage is the maximum price difference you'll accept between quote and execution:\n• 0.1% — For major pairs (SOL/USDC)\n• 0.5% — Standard for most trades (recommended default)\n• 1.0% — For lower-liquidity or newly launched tokens\n\nHigher slippage = higher success rate but potentially worse price. Lower slippage = better price guarantee but may fail in volatile conditions.", tip: "⚠️ If transactions keep failing, increase slippage. New tokens with thin liquidity often need 1–2%. This is expected behavior and not a problem with the interface.", type: "warn" },
      { n: 4, t: "Review Route & Confirm", b: "The Best Route panel shows how Jupiter will execute your swap. It often routes through multiple pools (e.g., SOL → USDC → TOKEN) to get a better price than a direct swap.\n\nClick 'Swap Now' and approve in your wallet. Solana confirms in ~400ms. New tokens appear in your wallet immediately.", tip: "🎯 Jupiter scans 100+ liquidity sources simultaneously. You'll almost always get a better price through Jupiter routing than going to any individual DEX directly.", type: "ok" },
    ],
    warn: "Always verify you have the correct mint address when swapping new tokens. Scammers create fake tokens with identical names and similar-looking symbols.",
  },
  {
    id: "port-g",
    i: "📈",
    t: "Portfolio Analytics & PnL",
    cat: "Advanced Topics",
    lvl: "Intermediate",
    time: "5 min",
    c: "#FFD700",
    intro: "The AMMForge Portfolio page gives real-time visibility into your token holdings, LP positions, fee earnings, and overall performance.",
    steps: [
      { n: 1, t: "Overview Cards — Your Financial Snapshot", b: "The four stat cards at the top provide an at-a-glance summary:\n• Total Value: Combined USD value of all tokens + LP positions in your wallet\n• LP Fees Earned: All-time claimed fees from liquidity positions\n• Tokens Forged: Number of SPL tokens deployed via AMMForge\n• Active Positions: Current open DAMM v2 LP positions\n\nValues refresh every 30 seconds from Helius RPC and Birdeye price feeds.", tip: "📊 Your LP fees in the overview only show claimed amounts. Check individual positions for unclaimed accumulated fees — these can add up quickly during high-volume periods.", type: "info" },
      { n: 2, t: "Token Holdings Table", b: "Shows all SPL tokens in your connected wallet, sorted by USD value. Tokens you created on AMMForge show a '⚒️ Forged' badge.\n\nColumns:\n• Balance: Raw token quantity\n• Value: Current USD value (from Birdeye price feed)\n• Change: 24h price change %\n\nClick any row to open the Birdeye chart for that token.", tip: "📉 Early-stage token prices are highly volatile. Small trades can cause big % moves with thin liquidity. Judge your project's health by trading volume growth, not just price action.", type: "info" },
      { n: 3, t: "LP Positions Table", b: "Lists all DAMM v2 positions with key metrics:\n• TVL: Total pool value (higher = deeper liquidity = better token health)\n• Your Share: Your % of the pool\n• Fees Earned: Unclaimed fees (in both token pair assets)\n• APY: Annualized yield from fee income (can be 100-1000%+ for viral tokens)\n• Type: Active (withdrawable) or Burn & Earn (permanent)\n\nUse Claim to collect fees, Manage to adjust position.", tip: "🏆 Pool APY directly correlates with trading volume. A viral token can generate 1000%+ APY for LP providers. This is why bootstrapping deep liquidity from day one is so important — it attracts third-party LPs.", type: "ok" },
      { n: 4, t: "Tracking Your Token's Performance", b: "For tokens you've forged, clicking the row opens a performance view with:\n• Price history chart (powered by Birdeye)\n• 24h/7d trading volume\n• Market cap estimate\n• Holder count\n• Top holders list\n• Liquidity depth chart\n\nShare the Birdeye URL with potential investors as transparent performance proof.", tip: "📱 Pin your token's Birdeye page link in your community. Transparent data sharing builds trust. When your community can see growing volume and holder count in real time, they become your best promoters.", type: "ok" },
    ],
    warn: "All values are estimates based on current market prices. Crypto markets are highly volatile. Never make financial decisions based solely on portfolio displays.",
  },
];
