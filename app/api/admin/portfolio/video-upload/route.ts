import { authorizeAdminRequest } from "@/lib/admin-request";
import { BodyTooLargeError, readLimitedBody } from "@/lib/request-body";
import { maxProjectVideoBytes } from "@/lib/portfolio";
import { portfolioBucket } from "@/lib/portfolio-server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

export async function POST(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;

  let payload: unknown;
  try {
    payload = await (await readLimitedBody(request, 4096)).json();
  } catch (error) {
    if (error instanceof BodyTooLargeError) return NextResponse.json({ error: "Cererea este prea mare." }, { status: 413 });
    return NextResponse.json({ error: "Cererea nu poate fi citită." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") return NextResponse.json({ error: "Detaliile clipului nu sunt valide." }, { status: 400 });
  const { id, contentType, size } = payload as Record<string, unknown>;
  if (typeof id !== "string" || !uuid.test(id) ||
      !["video/mp4", "video/webm"].includes(String(contentType)) ||
      typeof size !== "number" || !Number.isSafeInteger(size) || size < 12 || size > maxProjectVideoBytes) {
    return NextResponse.json({ error: "Clipul trebuie să fie MP4 sau WebM și să aibă cel mult 16 MB." }, { status: 400 });
  }

  const schema = await supabase.from("portfolio_projects").select("video_path").limit(0);
  if (schema.error) {
    return NextResponse.json({ error: "Aplică migrarea video din supabase/migrations înainte să adaugi clipuri." }, { status: 503 });
  }

  const extension = contentType === "video/mp4" ? "mp4" : "webm";
  const path = `${id}/${crypto.randomUUID()}.${extension}`;
  const { data, error } = await supabase.storage.from(portfolioBucket).createSignedUploadUrl(path);
  if (error || !data?.token) {
    console.error("Portfolio signed video upload failed:", error?.name);
    return NextResponse.json({ error: "Încărcarea clipului nu poate fi pregătită momentan." }, { status: 503 });
  }

  return NextResponse.json({ path, token: data.token });
}
