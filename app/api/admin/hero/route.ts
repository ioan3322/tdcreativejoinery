import { NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-request";
import { BodyTooLargeError, readLimitedBody } from "@/lib/request-body";
import { maxProjectPhotoBytes } from "@/lib/portfolio";
import { portfolioBucket } from "@/lib/portfolio-server";
import { getHeroPhotos, heroFolder, maxHeroPhotos } from "@/lib/hero";

export const runtime = "nodejs";
const heroPath = new RegExp(`^${heroFolder}/\\d{13}-[\\da-f]{8}-(?:[\\da-f]{4}-){3}[\\da-f]{12}\\.jpg$`, "i");

function failure(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

// Add photos (multipart "photos", JPEG prepared in the browser).
export async function POST(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;
  let form: FormData;
  try {
    form = await (await readLimitedBody(request, 4 * 1024 * 1024)).formData();
  } catch (error) {
    return error instanceof BodyTooLargeError ? failure("Pozele depășesc limita de încărcare.", 413) : failure("Formularul nu poate fi citit.");
  }
  const files = form.getAll("photos");
  const current = await getHeroPhotos();
  if (current === null) return failure("Pozele de fundal nu pot fi citite momentan.", 503);
  if (!files.length) return failure("Alege cel puțin o poză.");
  if (current.length + files.length > maxHeroPhotos) return failure(`Poți avea cel mult ${maxHeroPhotos} poze de fundal.`);

  const bucket = supabase.storage.from(portfolioBucket);
  for (const [index, file] of files.entries()) {
    if (!(file instanceof File) || file.type !== "image/jpeg" || file.size < 3 || file.size > maxProjectPhotoBytes) return failure("Pozele trebuie încărcate prin formularul de administrare.");
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return failure("O poză JPEG nu este validă.");
    const path = `${heroFolder}/${Date.now() + index}-${crypto.randomUUID()}.jpg`;
    const { error } = await bucket.upload(path, bytes, { contentType: "image/jpeg", upsert: false, cacheControl: "31536000" });
    if (error) return failure("Poza nu a putut fi salvată în Supabase Storage.", 503);
  }
  return NextResponse.json({ ok: true });
}

// Make a photo the first one (?path=...): renamed with a sort key before the current first.
export async function PATCH(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!heroPath.test(path)) return failure("Poza nu este validă.");
  const current = await getHeroPhotos();
  if (current === null) return failure("Pozele de fundal nu pot fi citite momentan.", 503);
  const first = current[0]?.path;
  if (!current.some((photo) => photo.path === path)) return failure("Poza nu mai există.", 404);
  if (first === path) return NextResponse.json({ ok: true });
  const firstKey = Number(first.slice(heroFolder.length + 1, heroFolder.length + 14));
  const target = `${heroFolder}/${String(firstKey - 1).padStart(13, "0")}-${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(portfolioBucket).move(path, target);
  if (error) return failure("Ordinea nu a putut fi schimbată.", 503);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!heroPath.test(path)) return failure("Poza nu este validă.");
  const { error } = await supabase.storage.from(portfolioBucket).remove([path]);
  if (error) return failure("Poza nu a putut fi ștearsă.", 503);
  return NextResponse.json({ ok: true });
}
