/**
 * Server-only API credentials (Vercel env). Do not import from client components.
 * Falls back to NEXT_PUBLIC_* for migration / local dev.
 */

import type { Network } from "@/lib/config";

function extractApiKey(value: string | undefined): string | null {
  if (!value) return null;
  const m = value.match(/[?&]api-key=([^&]+)/);
  if (m) return m[1];
  return value.trim();
}

export function getHeliusUpstreamRpcUrl(network: Network): string {
  if (network === "devnet") {
    const k =
      extractApiKey(process.env.HELIUS_API_KEY_DEVNET) ||
      extractApiKey(process.env.HELIUS_API_KEY) ||
      extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY_DEVNET) ||
      extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY);
    if (k) return `https://devnet.helius-rpc.com/?api-key=${k}`;
    return (
      process.env.RPC_URL_DEVNET ||
      process.env.NEXT_PUBLIC_RPC_URL_DEVNET ||
      "https://api.devnet.solana.com"
    );
  }
  const k =
    extractApiKey(process.env.HELIUS_API_KEY_MAINNET) ||
    extractApiKey(process.env.HELIUS_API_KEY) ||
    extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY_MAINNET) ||
    extractApiKey(process.env.NEXT_PUBLIC_HELIUS_API_KEY);
  if (k) return `https://mainnet.helius-rpc.com/?api-key=${k}`;
  return (
    process.env.RPC_URL_MAINNET ||
    process.env.NEXT_PUBLIC_RPC_URL_MAINNET ||
    "https://api.mainnet-beta.solana.com"
  );
}

export function getJupiterUpstreamBaseUrl(): string {
  return process.env.JUPITER_ULTRA_ENDPOINT || process.env.NEXT_PUBLIC_JUPITER_ULTRA_ENDPOINT || "https://api.jup.ag";
}

export function getJupiterServerApiKey(): string | undefined {
  const k = process.env.JUPITER_API_KEY || process.env.NEXT_PUBLIC_JUPITER_API_KEY;
  return k?.trim() || undefined;
}

export function getPinataJwt(): string | undefined {
  const j = process.env.PINATA_JWT || process.env.NEXT_PUBLIC_PINATA_JWT;
  return j?.trim() || undefined;
}
