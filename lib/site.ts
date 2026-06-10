export const SITE_NAME = "PumpFeed";
export const SITE_TITLE = "PumpFeed — Deploy. Burn. Trend.";
export const SITE_DESCRIPTION =
  "The fastest Solana token launchpad. Volume-gamified, Meteora DAMM v2 powered. Create tokens, liquidity, swap, and surge.";
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://pumpfeed.fun");
