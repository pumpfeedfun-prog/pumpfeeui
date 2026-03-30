/**
 * Per-IP in-memory sliding window (per serverless instance).
 * For global limits across Vercel instances, add Upstash Redis later.
 */

type Bucket = { ts: number[] };

const buckets = new Map<string, Bucket>();

function prune(ts: number[], windowMs: number, now: number): number[] {
  return ts.filter((t) => now - t < windowMs);
}

/** Returns true if allowed, false if rate limited. */
export function checkMemoryRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  const arr = b ? prune(b.ts, windowMs, now) : [];
  if (arr.length >= maxRequests) {
    buckets.set(key, { ts: arr });
    return false;
  }
  arr.push(now);
  buckets.set(key, { ts: arr });
  return true;
}

export function getClientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}
