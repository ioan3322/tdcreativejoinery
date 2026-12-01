import { NextResponse } from "next/server";
import { BodyTooLargeError, readLimitedBody } from "@/lib/request-body";
import { getSupabaseServerClient, hasSupabaseServerConfig } from "@/lib/supabase/server";
import { createSupabaseServerAuthClient, hasSupabaseAuthConfig, isAdmin } from "@/lib/supabase/server-auth";

export const runtime = "nodejs";
const productsBucket = "Produse";
const maxImageSize = 4 * 1024 * 1024;
const invalidProduct = "Datele produsului sau imaginea nu sunt valide.";

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

async function authorize(request: Request) {
  const requestUrl = new URL(request.url);
  const localOrigin = ["localhost", "127.0.0.1", "[::1]"].includes(requestUrl.hostname) ? requestUrl.origin : undefined;
  const expectedOrigin = process.env.APP_ORIGIN || (process.env.NODE_ENV !== "production" ? localOrigin : undefined);
  if (!expectedOrigin || request.headers.get("origin") !== expectedOrigin) return failure("Originea cererii nu este permisă.", 403);
  if (!hasSupabaseAuthConfig() || !hasSupabaseServerConfig()) return failure("Administrarea nu este disponibilă momentan.", 503);

  const auth = await createSupabaseServerAuthClient();
  const { data: { user }, error } = await auth.auth.getUser();
  if (error || !user) return failure("Autentificare necesară.", 401);
  if (!isAdmin(user)) return failure("Acces restricționat.", 403);
  return getSupabaseServerClient();
}

async function parseForm(request: Request) {
  if (!/^multipart\/form-data\s*;/i.test(request.headers.get("content-type") ?? "")) {
    return failure("Formatul cererii nu este acceptat.", 415);
  }
  try {
    return await (await readLimitedBody(request, maxImageSize + 64 * 1024)).formData();
  } catch (error) {
    return error instanceof BodyTooLargeError ? failure("Cererea este prea mare.", 413) : failure(invalidProduct, 400);
  }
}

function getProductFields(form: FormData) {
  const name = form.get("name");
  const slug = form.get("slug");
  const category = form.get("category");
  const description = form.get("description");
  const priceValue = form.get("price") ?? "";
  const tag = form.get("tag") ?? "";
  if (typeof name !== "string" || typeof slug !== "string" || typeof category !== "string" ||
      typeof description !== "string" || typeof priceValue !== "string" || typeof tag !== "string") return null;
  if (name.trim().length < 2 || name.length > 150 || slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      category.trim().length < 2 || category.length > 80 || description.trim().length < 10 ||
      description.length > 5000 || tag.length > 100 ||
      (priceValue !== "" && !/^\d{1,10}(?:\.\d{1,2})?$/.test(priceValue))) return null;

  return {
    name: name.trim(), slug, category: category.trim(), description: description.trim(),
    price: priceValue === "" ? null : Number(priceValue), tag: tag.trim() || null,
  };
}

function getProductId(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  return id && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id) ? id : null;
}

function getImagePath(imageUrl: string) {
  try {
    const url = new URL(imageUrl);
    const prefix = `/storage/v1/object/public/${productsBucket}/`;
    if (url.origin !== new URL(process.env.SUPABASE_URL!).origin || !url.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(url.pathname.slice(prefix.length));
    return /^[\w.-]+-[\da-f-]{36}\.[a-z0-9]+$/i.test(path) ? path : null;
  } catch {
    return null;
  }
}

type ServerClient = ReturnType<typeof getSupabaseServerClient>;

async function uploadImage(supabase: ServerClient, file: File, slug: string) {
  if (file.size === 0 || file.size > maxImageSize) return failure("Imaginea trebuie să aibă cel mult 4 MB.", 400);

  const bytes = Buffer.from(await file.arrayBuffer());
  let extension: string;
  if (file.type === "image/jpeg" && bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    extension = "jpg";
  } else if (file.type === "image/png" && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    extension = "png";
  } else if (file.type === "image/webp" && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") {
    extension = "webp";
  } else {
    return failure("Formate acceptate: JPEG, PNG și WebP.", 400);
  }

  const path = `${slug}-${crypto.randomUUID()}.${extension}`;
  const bucket = supabase.storage.from(productsBucket);
  const { error } = await bucket.upload(path, bytes, { contentType: file.type, upsert: false });
  if (error) {
    console.error("Product image upload failed:", error.name);
    return failure("Imaginea nu a putut fi încărcată.", 500);
  }
  return { path, url: bucket.getPublicUrl(path).data.publicUrl };
}

async function removeImage(supabase: ServerClient, path: string | null) {
  if (!path) return;
  const { error } = await supabase.storage.from(productsBucket).remove([path]);
  if (error) console.error("Product image cleanup failed:", error.name);
}

export async function POST(request: Request) {
  const supabase = await authorize(request);
  if (supabase instanceof Response) return supabase;
  const form = await parseForm(request);
  if (form instanceof Response) return form;
  const fields = getProductFields(form);
  const image = form.get("image");
  if (!fields || !(image instanceof File)) return failure(invalidProduct, 400);

  const upload = await uploadImage(supabase, image, fields.slug);
  if (upload instanceof Response) return upload;
  const { error } = await supabase.from("products").insert({ ...fields, image_url: upload.url });
  if (error) {
    await removeImage(supabase, upload.path);
    return error.code === "23505" ? failure("Slug-ul există deja.", 409) : failure("Produsul nu a putut fi salvat.", 500);
  }
  return NextResponse.json({ success: true }, { status: 201 });
}

export async function PATCH(request: Request) {
  const supabase = await authorize(request);
  if (supabase instanceof Response) return supabase;
  const id = getProductId(request);
  if (!id) return failure(invalidProduct, 400);
  const form = await parseForm(request);
  if (form instanceof Response) return form;
  const fields = getProductFields(form);
  const image = form.get("image");
  if (!fields || (image !== null && !(image instanceof File))) return failure(invalidProduct, 400);

  const { data: current, error: readError } = await supabase.from("products").select("image_url,updated_at").eq("id", id).maybeSingle();
  if (readError) return failure("Produsul nu a putut fi citit.", 500);
  if (!current) return failure("Produsul nu a fost găsit.", 404);

  const upload = image && (image.name || image.size) ? await uploadImage(supabase, image, fields.slug) : null;
  if (upload instanceof Response) return upload;
  const { data, error } = await supabase.from("products")
    .update({ ...fields, ...(upload ? { image_url: upload.url } : {}), updated_at: new Date().toISOString() })
    .eq("id", id).eq("updated_at", current.updated_at).select("id").maybeSingle();
  if (error || !data) {
    if (upload) await removeImage(supabase, upload.path);
    if (!error) return failure("Produsul a fost schimbat. Reîncarcă pagina și încearcă din nou.", 409);
    return error.code === "23505" ? failure("Slug-ul există deja.", 409) : failure("Produsul nu a putut fi actualizat.", 500);
  }
  if (upload) await removeImage(supabase, getImagePath(current.image_url));
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const supabase = await authorize(request);
  if (supabase instanceof Response) return supabase;
  const id = getProductId(request);
  if (!id) return failure("Produsul nu a fost specificat corect.", 400);

  const { data, error } = await supabase.from("products").delete().eq("id", id).select("image_url").maybeSingle();
  if (error) return failure("Produsul nu a putut fi șters.", 500);
  if (!data) return failure("Produsul nu a fost găsit.", 404);
  await removeImage(supabase, getImagePath(data.image_url));
  return NextResponse.json({ success: true });
}
