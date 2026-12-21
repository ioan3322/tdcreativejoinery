import { NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-request";
import { readLimitedBody } from "@/lib/request-body";

export const runtime = "nodejs";
const statuses = ["new", "in_review", "contacted", "closed"];

function getMessageId(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  return id && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id) ? id : null;
}

export async function PATCH(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;
  const id = getMessageId(request);
  let status: unknown;
  try {
    status = ((await (await readLimitedBody(request, 1024)).json()) as { status?: unknown })?.status;
  } catch {
    status = null;
  }
  if (!id || typeof status !== "string" || !statuses.includes(status)) return NextResponse.json({ error: "Date invalide." }, { status: 400 });
  const { error } = await supabase.from("quote_requests").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) {
    console.error("Supabase message status update failed:", error.code);
    return NextResponse.json({ error: "Starea nu a putut fi salvată." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;
  const id = getMessageId(request);
  if (!id) return NextResponse.json({ error: "Date invalide." }, { status: 400 });
  const { error } = await supabase.from("quote_requests").delete().eq("id", id);
  if (error) {
    console.error("Supabase message delete failed:", error.code);
    return NextResponse.json({ error: "Mesajul nu a putut fi șters." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
