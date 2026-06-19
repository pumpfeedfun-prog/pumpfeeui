export type Network = "mainnet-beta" | "devnet";
export const NETWORK_STORAGE_KEY = "pumpfeed_network";

/** When true (default), RPC/Jupiter use same-origin /api/* proxies; secrets stay on the server. Set NEXT_PUBLIC_USE_API_PROXY=false to use legacy NEXT_PUBLIC_* URLs in the browser (not recommended for production). */
export function useApiProxy(): boolean {
  return process.env.NEXT_PUBLIC_USE_API_PROXY !== "false";
}

function extractApiKey(value: string | undefined): string | null {
  if (!value) return null;
  const m = value.match(/[?&]api-key=([^&]+)/);
  if (m) return m[1];
  return value.trim();
}

function getAppOrigin(): string {
  if (typeof window !== "undefined") return window.location.origin;
  const u = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (u) return u;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "";
}

const PUBLIC_DEVNET_RPC = "https://api.devnet.solana.com";
const PUBLIC_MAINNET_RPC = "https://api.mainnet-beta.solana.com";

/** Direct Helius/public RPC URLs (exposes keys if NEXT_PUBLIC_* — only when proxy is off or fallback). */
export function getDirectRpcUrl(network: Network): string {
  if (network === "devnet") {
    const k = extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY_DEVNET);
    if (k) return "https://devnet.helius-rpc.com/?api-key=" + k;
    const g = extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY);
    if (g) return "https://devnet.helius-rpc.com/?api-key=" + g;
    return process.env.NEXT_PUBLIC_RPC_URL_DEVNET || PUBLIC_DEVNET_RPC;
  }
  const k = extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY_MAINNET);
  if (k) return "https://mainnet.helius-rpc.com/?api-key=" + k;
  const g = extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY);
  if (g) return "https://mainnet.helius-rpc.com/?api-key=" + g;
  return process.env.NEXT_PUBLIC_RPC_URL_MAINNET || PUBLIC_MAINNET_RPC;
}

/**
 * Devnet: bypass the serverless /api/rpc proxy when the browser has a dedicated RPC URL
 * (Helius or custom). Avoids Vercel FUNCTION_INVOCATION_TIMEOUT on heavy devnet reads.
 * Mainnet always prefers the proxy so server-side HELIUS_API_KEY stays private.
 */
function shouldUseDirectDevnetRpc(): boolean {
  return getDirectRpcUrl("devnet") !== PUBLIC_DEVNET_RPC;
}

export function getRpcUrl(network: Network): string {
  if (network === "devnet" && shouldUseDirectDevnetRpc()) {
    return getDirectRpcUrl("devnet");
  }
  if (useApiProxy()) {
    const origin = getAppOrigin();
    if (origin) {
      return `${origin}/api/rpc?network=${encodeURIComponent(network)}`;
    }
  }
  return getDirectRpcUrl(network);
}

function toWsUrl(httpUrl: string): string {
  if (httpUrl.startsWith("https://")) return "wss://" + httpUrl.slice("https://".length);
  if (httpUrl.startsWith("http://")) return "ws://" + httpUrl.slice("http://".length);
  return httpUrl;
}

/**
 * Solana websocket endpoint for subscriptions.
 * Keep this direct because Next.js API routes do not support RPC websocket upgrade.
 */
export function getWsRpcUrl(network: Network): string {
  const direct = getDirectRpcUrl(network);

  // Prefer Helius/custom websocket when a non-public direct RPC is configured.
  if (direct.includes("helius-rpc.com") || (network === "devnet" && direct !== PUBLIC_DEVNET_RPC)) {
    return toWsUrl(direct);
  }

  if (useApiProxy() && getAppOrigin()) {
    return network === "devnet" ? "wss://api.devnet.solana.com" : "wss://api.mainnet-beta.solana.com";
  }
  return toWsUrl(direct);
}

export function getJupiterApiUrl(): string {
  if (useApiProxy()) {
    const origin = getAppOrigin();
    if (origin) return `${origin}/api/jupiter`;
  }
  return process.env.NEXT_PUBLIC_JUPITER_ULTRA_ENDPOINT || "https://api.jup.ag";
}

export function getJupiterApiKey(): string | undefined {
  if (useApiProxy()) return undefined;
  return process.env.NEXT_PUBLIC_JUPITER_API_KEY;
}

export function getDefaultNetwork(): Network {
  if (typeof window === "undefined")
    return (process.env.NEXT_PUBLIC_SOLANA_NETWORK as Network) || "mainnet-beta";
  const s = localStorage.getItem(NETWORK_STORAGE_KEY);
  if (s === "devnet" || s === "mainnet-beta") return s;
  return (process.env.NEXT_PUBLIC_SOLANA_NETWORK as Network) || "mainnet-beta";
}

export function getPlatformFeeWallet(): string {
  const w = process.env.NEXT_PUBLIC_PLATFORM_FEE_WALLET;
  if (w) return w.trim();
  return "Gk8veQaHnhXQ5WEPFqLUBrPXBDwmz6GYCgbREyX5gCZ";
}

export const getRandomFeeWallet = getPlatformFeeWallet;

/** Platform fees: AMMForge rates + 5%. PLATFORM_FEES = on-chain charges; DISPLAY = UI labels. */
export const PLATFORM_FEES = {
  TOKEN_CREATION_BASE: 0.1155,
  REVOKE_MINT_AUTHORITY: 0.1155,
  REVOKE_FREEZE_AUTHORITY: 0.11025,
  REVOKE_UPDATE_AUTHORITY: 0.105,
  ADVANCED_FEATURES: 0.063,
  LIQUIDITY_POOL_CREATION: 0.1785,
  LIQUIDITY_ADD: 0.0525,
  LIQUIDITY_REMOVE: 0.1155,
  LOCK_LIQUIDITY: 0.1155,
  CLAIM_FEES: 0.0525,
  LIQUIDITY_BURN: 0.1155,
  CLOSE_ACCOUNTS: 0.00105,
  SWAP_PERCENTAGE: 0.0105,
};

export function getBotUrl(): string {
  return process.env.NEXT_PUBLIC_BOT_URL || "https://bot.tokenclub.fun";
}

export const PLATFORM_FEES_DISPLAY = {
  TOKEN_CREATION_BASE: 0.105,
  REVOKE_MINT_AUTHORITY: 0.105,
  REVOKE_FREEZE_AUTHORITY: 0.105,
  REVOKE_UPDATE_AUTHORITY: 0.105,
  ADVANCED_FEATURES: 0.0525,
  LIQUIDITY_POOL_CREATION: 0.1575,
  LIQUIDITY_ADD: 0.0525,
  LIQUIDITY_REMOVE: 0.105,
  LOCK_LIQUIDITY: 0.105,
  CLAIM_FEES: 0.0525,
  LIQUIDITY_BURN: 0.105,
  CLOSE_ACCOUNTS: 0.00105,
  SWAP_PERCENTAGE: 1.05,
};
