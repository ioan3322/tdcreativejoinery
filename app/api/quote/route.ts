import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { contactInfo } from "@/lib/contact";
import { getSupabaseServerClient } from "@/lib/supabase/server";

import { BodyTooLargeError, readLimitedBody } from "@/lib/request-body";

type QuotePayload = { name?: unknown; email?: unknown; phone?: unknown; projectType?: unknown; message?: unknown; website?: unknown };
const isString = (value: unknown): value is string => typeof value === "string";

// shortcut: in-memory, per server instance; move to a shared store (e.g. Upstash/Supabase) if spam gets through.
const recentByIp = new Map<string, number[]>();
const rateWindowMs = 10 * 60 * 1000;
const rateMax = 5;
function isRateLimited(ip: string) {
  const now = Date.now();
  const hits = (recentByIp.get(ip) ?? []).filter((time) => now - time < rateWindowMs);
  if (hits.length >= rateMax) return true;
  hits.push(now);
  recentByIp.set(ip, hits);
  if (recentByIp.size > 10_000) recentByIp.clear();
  return false;
}

async function notifyWorkshop(quote: {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  message: string;
}) {
  const subject = "Cerere nouă de ofertă — TD Creative Joinery";
  const text = [
    `Nume: ${quote.name}`,
    `E-mail: ${quote.email}`,
    `Telefon: ${quote.phone || "Nespecificat"}`,
    `Tipul proiectului: ${quote.projectType || "Nespecificat"}`,
    "",
    quote.message,
  ].join("\n");
  const gmailUser = process.env.QUOTE_GMAIL_USER?.trim();
  const recipient = process.env.QUOTE_EMAIL_TO?.trim();

  const password = process.env.QUOTE_GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (gmailUser && !password) console.warn("Gmail app password is missing; falling back to Resend.");
  if (gmailUser && password) {
    try {
      const transport = nodemailer.createTransport({
        service: "gmail",
        auth: { user: gmailUser, pass: password },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 5000,
      });
      await transport.sendMail({
        from: { name: "TD Creative Joinery", address: gmailUser },
        to: recipient || gmailUser,
        replyTo: quote.email,
        subject,
        text,
      });
    } catch (error) {
      const code = error instanceof Error && "code" in error ? error.code : "UNKNOWN";
      console.error("Gmail quote notification failed:", code);
    }
    return;
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.QUOTE_EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    console.warn("Quote email notification is not configured.");
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        from,
        to: [recipient || contactInfo.email],
        subject,
        reply_to: quote.email,
        text,
      }),
    });

    if (!response.ok) console.error("Quote email notification rejected:", response.status);
  } catch {
    console.error("Quote email notification failed.");
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && process.env.APP_ORIGIN && origin !== process.env.APP_ORIGIN) {
    return NextResponse.json({ error: "Originea cererii nu este permisă." }, { status: 403 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Ai trimis prea multe solicitări. Încearcă din nou peste câteva minute." }, { status: 429 });
  }

  let payload: QuotePayload;
  try {
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return NextResponse.json({ error: "Formatul cererii nu este acceptat." }, { status: 415 });
    }
    const value: unknown = await (await readLimitedBody(request, 40 * 1024)).json();
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid quote");
    payload = value as QuotePayload;
  } catch (error) {
    if (error instanceof BodyTooLargeError) return NextResponse.json({ error: "Cererea este prea mare." }, { status: 413 });
    return NextResponse.json({ error: "Datele trimise nu sunt valide." }, { status: 400 });
  }
  // Honeypot filled: pretend success so the bot doesn't adapt.
  if (isString(payload.website) && payload.website.trim()) return NextResponse.json({ success: true }, { status: 201 });
  const name = isString(payload.name) ? payload.name.trim() : "";
  const email = isString(payload.email) ? payload.email.trim() : "";
  const phone = isString(payload.phone) ? payload.phone.trim() : "";
  const projectType = isString(payload.projectType) ? payload.projectType.trim() : "";
  const message = isString(payload.message) ? payload.message.trim() : "";
  if (name.length < 2 || name.length > 100 || message.length < 10 || message.length > 5000) return NextResponse.json({ error: "Completează numele și descrierea proiectului cu informații valide." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Adresa de e-mail nu este validă." }, { status: 400 });
  if (phone.length > 50 || projectType.length > 100) return NextResponse.json({ error: "Datele opționale trimise nu sunt valide." }, { status: 400 });
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Formularul nu este activ încă. Încearcă din nou mai târziu." }, { status: 503 });
  }

  try {
    const supabase = getSupabaseServerClient();
    const { error } = await supabase.from("quote_requests").insert({
      name,
      email,
      phone: phone || null,
      project_type: projectType || null,
      message,
    });

    if (error) {
      console.error("Supabase quote request insert failed:", error.code);
      return NextResponse.json({ error: "Solicitarea nu a putut fi salvată. Încearcă din nou." }, { status: 500 });
    }

    await notifyWorkshop({ name, email, phone, projectType, message });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Supabase configuration failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Serviciul de solicitări nu este disponibil momentan." }, { status: 503 });
  }
}
