import { NextRequest } from "next/server";
import { getHeliusUpstreamRpcUrl } from "@/lib/server/secrets";
import { checkMemoryRateLimit, getClientIp } from "@/lib/server/rate-limit";
import type { Network } from "@/lib/config";

export const runtime = "nodejs";
export const maxDuration = 60;

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 120;
const MAX_BODY_BYTES = 2_500_000;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkMemoryRateLimit(`rpc:${ip}`, MAX_PER_WINDOW, WINDOW_MS)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }

  const networkParam = req.nextUrl.searchParams.get("network") || "mainnet-beta";
  if (networkParam !== "mainnet-beta" && networkParam !== "devnet") {
    return Response.json({ error: "Invalid network" }, { status: 400 });
  }

  const cl = req.headers.get("content-length");
  if (cl && parseInt(cl, 10) > MAX_BODY_BYTES) {
    return Response.json({ error: "Payload too large" }, { status: 413 });
  }

  const bodyText = await req.text();
  if (bodyText.length > MAX_BODY_BYTES) {
    return Response.json({ error: "Payload too large" }, { status: 413 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (parsed === null || typeof parsed !== "object" || !("method" in parsed)) {
    return Response.json({ error: "Invalid JSON-RPC body" }, { status: 400 });
  }

  const upstream = getHeliusUpstreamRpcUrl(networkParam as Network);
  let upstreamRes = await fetch(upstream, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: bodyText,
  });

  // If configured Helius upstream rejects auth, fall back to public RPC.
  if (
    (upstreamRes.status === 401 || upstreamRes.status === 403) &&
    upstream.includes("helius-rpc.com")
  ) {
    const publicRpc =
      networkParam === "devnet"
        ? "https://api.devnet.solana.com"
        : "https://api.mainnet-beta.solana.com";
    upstreamRes = await fetch(publicRpc, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: bodyText,
    });
  }

  const outText = await upstreamRes.text();
  return new Response(outText, {
    status: upstreamRes.status,
    headers: {
      "Content-Type": upstreamRes.headers.get("Content-Type") || "application/json",
    },
  });
}
