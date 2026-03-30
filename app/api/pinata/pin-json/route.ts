import { NextRequest } from "next/server";
import { getPinataJwt } from "@/lib/server/secrets";
import { checkMemoryRateLimit, getClientIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
const MAX_BODY_BYTES = 512_000;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkMemoryRateLimit(`pinj:${ip}`, MAX_PER_WINDOW, WINDOW_MS)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }

  const jwt = getPinataJwt();
  if (!jwt) {
    return Response.json(
      { error: "Pinata is not configured on the server. Set PINATA_JWT in Vercel env." },
      { status: 503 }
    );
  }

  const bodyText = await req.text();
  if (bodyText.length > MAX_BODY_BYTES) {
    return Response.json({ error: "Payload too large" }, { status: 413 });
  }

  const upstream = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwt}`,
    },
    body: bodyText,
  });

  const text = await upstream.text();
  return new Response(text, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("Content-Type") || "application/json" },
  });
}
