import { NextRequest } from "next/server";
import { getPinataJwt } from "@/lib/server/secrets";
import { checkMemoryRateLimit, getClientIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkMemoryRateLimit(`pin:${ip}`, MAX_PER_WINDOW, WINDOW_MS)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }

  const jwt = getPinataJwt();
  if (!jwt) {
    return Response.json(
      { error: "Pinata is not configured on the server. Set PINATA_JWT in Vercel env." },
      { status: 503 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!file || !(file instanceof Blob)) {
    return Response.json({ error: "Missing file" }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return Response.json({ error: "File too large (max 10MB)" }, { status: 413 });
  }

  const out = new FormData();
  out.append("file", file);

  const upstream = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}` },
    body: out,
  });

  const text = await upstream.text();
  return new Response(text, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("Content-Type") || "application/json" },
  });
}
