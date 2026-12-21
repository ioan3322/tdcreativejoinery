// shortcut: in-memory, per server instance; move to a shared store (e.g. Upstash/Supabase) if spam gets through.
export function createRateLimiter(max: number, windowMs: number) {
  const recentByKey = new Map<string, number[]>();
  return function isRateLimited(key: string) {
    const now = Date.now();
    const hits = (recentByKey.get(key) ?? []).filter((time) => now - time < windowMs);
    if (hits.length >= max) return true;
    hits.push(now);
    recentByKey.set(key, hits);
    if (recentByKey.size > 10_000) recentByKey.clear();
    return false;
  };
}

export function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}
