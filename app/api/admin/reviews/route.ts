import { NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-request";
import { readLimitedBody } from "@/lib/request-body";

export const runtime = "nodejs";

function getReviewId(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  return id && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id) ? id : null;
}

// Show or hide a review: body { status: "approved" | "hidden" }.
export async function PATCH(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;
  const id = getReviewId(request);
  let status: unknown;
  try {
    status = ((await (await readLimitedBody(request, 1024)).json()) as { status?: unknown })?.status;
  } catch {
    status = null;
  }
  if (!id || (status !== "approved" && status !== "hidden")) return NextResponse.json({ error: "Date invalide." }, { status: 400 });
  const { error } = await supabase.from("reviews").update({ status }).eq("id", id);
  if (error) {
    console.error("Supabase review update failed:", error.code);
    return NextResponse.json({ error: "Recenzia nu a putut fi actualizată." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;
  const id = getReviewId(request);
  if (!id) return NextResponse.json({ error: "Date invalide." }, { status: 400 });
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) {
    console.error("Supabase review delete failed:", error.code);
    return NextResponse.json({ error: "Recenzia nu a putut fi ștearsă." }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
