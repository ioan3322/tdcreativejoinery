import type { SupabaseClient } from "@supabase/supabase-js";

// In-memory, per server instance: Vercel runs several, so siteWideLimitReached is the limit they share.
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

// Counts rows saved site-wide in the window, so the cap holds across every server instance.
export async function siteWideLimitReached(supabase: SupabaseClient, table: string, max: number, windowMs: number) {
  const since = new Date(Date.now() - windowMs).toISOString();
  const { count, error } = await supabase.from(table).select("id", { count: "exact", head: true }).gte("created_at", since);
  if (error) console.error(`Rate limit count on ${table} failed:`, error.code);
  return !error && (count ?? 0) >= max;
}
