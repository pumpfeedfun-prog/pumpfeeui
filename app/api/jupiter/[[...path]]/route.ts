import { NextRequest } from "next/server";
import { getJupiterUpstreamBaseUrl, getJupiterServerApiKey } from "@/lib/server/secrets";
import { checkMemoryRateLimit, getClientIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 90;

async function proxy(req: NextRequest, pathSegments: string[]) {
  const ip = getClientIp(req);
  if (!checkMemoryRateLimit(`jup:${ip}`, MAX_PER_WINDOW, WINDOW_MS)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }

  const base = getJupiterUpstreamBaseUrl().replace(/\/$/, "");
  const subpath = pathSegments.length ? pathSegments.join("/") : "";
  const url = new URL(req.url);
  const target = subpath ? `${base}/${subpath}${url.search}` : `${base}${url.search}`;

  const apiKey = getJupiterServerApiKey();
  const headers = new Headers();
  const ct = req.headers.get("content-type");
  if (ct) headers.set("Content-Type", ct);
  if (apiKey) headers.set("x-api-key", apiKey);

  const init: RequestInit = {
    method: req.method,
    headers,
    redirect: "follow",
  };
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.arrayBuffer();
  }

  const upstream = await fetch(target, init);
  const resHeaders = new Headers();
  const passCt = upstream.headers.get("content-type");
  if (passCt) resHeaders.set("Content-Type", passCt);
  return new Response(upstream.body, { status: upstream.status, headers: resHeaders });
}

export async function GET(req: NextRequest, ctx: { params: { path?: string[] } }) {
  return proxy(req, ctx.params.path ?? []);
}

export async function POST(req: NextRequest, ctx: { params: { path?: string[] } }) {
  return proxy(req, ctx.params.path ?? []);
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}
