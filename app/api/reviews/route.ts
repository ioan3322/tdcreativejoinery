import { NextResponse } from "next/server";
import { getSupabaseServerClient, hasSupabaseServerConfig } from "@/lib/supabase/server";
import { BodyTooLargeError, readLimitedBody } from "@/lib/request-body";
import { clientIp, createRateLimiter, siteWideLimitReached } from "@/lib/rate-limit";

const isRateLimited = createRateLimiter(3, 10 * 60 * 1000);
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && process.env.APP_ORIGIN && origin !== process.env.APP_ORIGIN) {
    return NextResponse.json({ error: "Originea cererii nu este permisă." }, { status: 403 });
  }
  if (isRateLimited(clientIp(request))) {
    return NextResponse.json({ error: "Ai trimis prea multe recenzii. Încearcă din nou peste câteva minute." }, { status: 429 });
  }
  let payload: Record<string, unknown>;
  try {
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return NextResponse.json({ error: "Formatul cererii nu este acceptat." }, { status: 415 });
    }
    const value: unknown = await (await readLimitedBody(request, 20 * 1024)).json();
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid review");
    payload = value as Record<string, unknown>;
  } catch (error) {
    if (error instanceof BodyTooLargeError) return NextResponse.json({ error: "Recenzia este prea lungă." }, { status: 413 });
    return NextResponse.json({ error: "Datele trimise nu sunt valide." }, { status: 400 });
  }
  // Honeypot filled: pretend success so the bot doesn't adapt.
  if (text(payload.website)) return NextResponse.json({ success: true }, { status: 201 });

  const name = text(payload.name);
  const orderNumber = text(payload.orderNumber);
  const message = text(payload.message);
  const rating = Number(payload.rating);
  if (name.length < 2 || name.length > 100) return NextResponse.json({ error: "Completează numele." }, { status: 400 });
  if (!orderNumber || orderNumber.length > 50) return NextResponse.json({ error: "Completează numărul comenzii." }, { status: 400 });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return NextResponse.json({ error: "Alege o notă de la 1 la 5." }, { status: 400 });
  if (message.length < 10 || message.length > 2000) return NextResponse.json({ error: "Scrie o recenzie de cel puțin 10 caractere." }, { status: 400 });
  if (!hasSupabaseServerConfig()) return NextResponse.json({ error: "Formularul nu este activ încă." }, { status: 503 });

  const supabase = getSupabaseServerClient();
  if (await siteWideLimitReached(supabase, "reviews", 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Am primit multe recenzii în ultima oră. Încearcă din nou mai târziu." }, { status: 429 });
  }
  const { count: duplicates } = await supabase.from("reviews").select("id", { count: "exact", head: true }).eq("message", message);
  if (duplicates) return NextResponse.json({ error: "Această recenzie a fost deja trimisă." }, { status: 409 });

  const { error } = await supabase.from("reviews").insert({ name, order_number: orderNumber, rating, message });
  if (error) {
    console.error("Supabase review insert failed:", error.code);
    return NextResponse.json({ error: "Recenzia nu a putut fi salvată. Încearcă din nou." }, { status: 500 });
  }
  return NextResponse.json({ success: true }, { status: 201 });
}
