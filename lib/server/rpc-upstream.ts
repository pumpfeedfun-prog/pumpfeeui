/**
 * Server-side RPC upstream selection with fallbacks for transient provider failures.
 * Uses strict per-request timeouts so Vercel functions fail fast instead of hitting FUNCTION_INVOCATION_TIMEOUT.
 */

import type { Network } from "@/lib/config";
import { getHeliusUpstreamRpcUrl } from "@/lib/server/secrets";

const DEVNET_PUBLIC_RPC = "https://api.devnet.solana.com";

const DEVNET_PUBLIC_FALLBACKS = [
  DEVNET_PUBLIC_RPC,
  "https://devnet.rpcpool.com",
] as const;

const MAINNET_PUBLIC_FALLBACKS = ["https://api.mainnet-beta.solana.com"] as const;

/** Keep well under Vercel Hobby's 10s function limit (multiple URLs may be tried). */
const UPSTREAM_TIMEOUT_MS = 5_000;
const MAX_UPSTREAM_ATTEMPTS = 2;

export function shouldRetryRpcUpstream(status: number): boolean {
  return status === 401 || status === 403 || status === 429 || status === 502 || status === 503 || status === 504;
}

function uniqueUrls(urls: Array<string | undefined>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of urls) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

export function getRpcUpstreamUrls(network: Network): string[] {
  const primary = getHeliusUpstreamRpcUrl(network);
  const usesHelius = primary.includes("helius-rpc.com");

  // AMM pattern: when Helius auth fails on devnet, fall back to public devnet RPC.
  if (usesHelius && network === "devnet") {
    return uniqueUrls([primary, ...DEVNET_PUBLIC_FALLBACKS]);
  }
  if (usesHelius) {
    return [primary];
  }

  const configured =
    network === "devnet"
      ? [process.env.RPC_URL_DEVNET, process.env.NEXT_PUBLIC_RPC_URL_DEVNET]
      : [process.env.RPC_URL_MAINNET, process.env.NEXT_PUBLIC_RPC_URL_MAINNET];
  const publicFallbacks =
    network === "devnet" ? [...DEVNET_PUBLIC_FALLBACKS] : [...MAINNET_PUBLIC_FALLBACKS];

  return uniqueUrls([primary, ...configured, ...publicFallbacks]);
}

function timeoutResponse(): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      error: { code: 504, message: "Upstream RPC timeout" },
      id: null,
    }),
    { status: 504, headers: { "Content-Type": "application/json" } }
  );
}

export async function postJsonRpcUpstream(url: string, body: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    return await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return timeoutResponse();
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function postJsonRpcWithFallbacks(
  network: Network,
  body: string
): Promise<Response> {
  const urls = getRpcUpstreamUrls(network).slice(0, MAX_UPSTREAM_ATTEMPTS);
  let last: Response | null = null;

  for (const url of urls) {
    const res = await postJsonRpcUpstream(url, body);
    if (!shouldRetryRpcUpstream(res.status)) {
      return res;
    }
    last = res;
  }

  return last ?? Response.json({ error: "RPC unavailable" }, { status: 503 });
}
