export type Network = "mainnet-beta" | "devnet";
export const NETWORK_STORAGE_KEY = "ammforge_network";

function extractApiKey(value: string | undefined): string | null {
  if (!value) return null;
  const m = value.match(/[?&]api-key=([^&]+)/);
  if (m) return m[1];
  return value.trim();
}

export function getRpcUrl(network: Network): string {
  if (network === "devnet") {
    const k = extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY_DEVNET);
    if (k) return "https://devnet.helius-rpc.com/?api-key=" + k;
    const g = extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY);
    if (g) return "https://devnet.helius-rpc.com/?api-key=" + g;
    return process.env.NEXT_PUBLIC_RPC_URL_DEVNET || "https://api.devnet.solana.com";
  }
  const k = extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY_MAINNET);
  if (k) return "https://mainnet.helius-rpc.com/?api-key=" + k;
  const g = extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY);
  if (g) return "https://mainnet.helius-rpc.com/?api-key=" + g;
  return process.env.NEXT_PUBLIC_RPC_URL_MAINNET || "https://api.mainnet-beta.solana.com";
}

export function getJupiterApiUrl(): string {
  return process.env.NEXT_PUBLIC_JUPITER_ULTRA_ENDPOINT || "https://api.jup.ag";
}

export function getJupiterApiKey(): string | undefined {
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

export const PLATFORM_FEES = {
  TOKEN_CREATION_BASE: 0.11,
  REVOKE_MINT_AUTHORITY: 0.11,
  REVOKE_FREEZE_AUTHORITY: 0.105,
  REVOKE_UPDATE_AUTHORITY: 0.1,
  ADVANCED_FEATURES: 0.06,
  LIQUIDITY_POOL_CREATION: 0.17,
  LIQUIDITY_ADD: 0.05,
  LIQUIDITY_REMOVE: 0.11,
  LOCK_LIQUIDITY: 0.11,
  CLAIM_FEES: 0.05,
  LIQUIDITY_BURN: 0.11,
  CLOSE_ACCOUNTS: 0.001,
  SWAP_PERCENTAGE: 0.01,
};

export const PLATFORM_FEES_DISPLAY = {
  TOKEN_CREATION_BASE: 0.1,
  REVOKE_MINT_AUTHORITY: 0.1,
  REVOKE_FREEZE_AUTHORITY: 0.1,
  REVOKE_UPDATE_AUTHORITY: 0.1,
  ADVANCED_FEATURES: 0.05,
  LIQUIDITY_POOL_CREATION: 0.15,
  LIQUIDITY_ADD: 0.05,
  LIQUIDITY_REMOVE: 0.1,
  LOCK_LIQUIDITY: 0.1,
  CLAIM_FEES: 0.05,
  LIQUIDITY_BURN: 0.1,
  CLOSE_ACCOUNTS: 0.001,
  SWAP_PERCENTAGE: 1,
};
