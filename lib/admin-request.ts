import { NextResponse } from "next/server";
import { getSupabaseServerClient, hasSupabaseServerConfig } from "@/lib/supabase/server";
import { createSupabaseServerAuthClient, hasSupabaseAuthConfig, isAdmin } from "@/lib/supabase/server-auth";

function adminFailure(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function authorizeAdminRequest(request: Request) {
  const requestUrl = new URL(request.url);
  const localOrigin = ["localhost", "127.0.0.1", "[::1]"].includes(requestUrl.hostname) ? requestUrl.origin : undefined;
  const expectedOrigin = process.env.APP_ORIGIN || (process.env.NODE_ENV !== "production" ? localOrigin : undefined);
  if (!expectedOrigin || request.headers.get("origin") !== expectedOrigin) return adminFailure("Originea cererii nu este permisă.", 403);
  if (!hasSupabaseAuthConfig() || !hasSupabaseServerConfig()) return adminFailure("Administrarea nu este disponibilă momentan.", 503);

  const auth = await createSupabaseServerAuthClient();
  const { data: { user }, error } = await auth.auth.getUser();
  if (error || !user) return adminFailure("Autentificare necesară.", 401);
  if (!isAdmin(user)) return adminFailure("Acces restricționat.", 403);
  return getSupabaseServerClient();
}
