import { authorizeAdminRequest } from "@/lib/admin-request";
import { BodyTooLargeError, readLimitedBody } from "@/lib/request-body";
import { maxProjectPhotoBytes, maxProjectPhotos, maxProjectVideoBytes, portfolioCategories } from "@/lib/portfolio";
import { portfolioBucket } from "@/lib/portfolio-server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

function failure(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

async function saveProject(request: Request, editing: boolean) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;
  if (!/^multipart\/form-data\s*;/i.test(request.headers.get("content-type") ?? "")) return failure("Formatul cererii nu este acceptat.", 415);

  let form: FormData;
  try {
    form = await (await readLimitedBody(request, 4 * 1024 * 1024)).formData();
  } catch (error) {
    return error instanceof BodyTooLargeError ? failure("Fotografiile depășesc limita de încărcare.", 413) : failure("Formularul nu poate fi citit.");
  }

  const title = form.get("title");
  const category = form.get("category");
  const description = form.get("description");
  if (typeof title !== "string" || title.trim().length < 2 || title.length > 150 ||
      typeof description !== "string" || description.trim().length < 10 || description.length > 3000 ||
      typeof category !== "string" || !portfolioCategories.some((item) => item.id === category)) {
    return failure("Verifică titlul, categoria și descrierea proiectului.");
  }

  const id = form.get("id");
  if (typeof id !== "string" || !uuid.test(id)) return failure("Proiectul nu este valid.");
  const kept = form.getAll("keep");
  if (kept.some((path) => typeof path !== "string") || new Set(kept).size !== kept.length) return failure("Selecția fotografiilor nu este validă.");

  const files = form.getAll("photos");
  if (files.length + kept.length > maxProjectPhotos) return failure(`Poți încărca cel mult ${maxProjectPhotos} fotografii.`);
  const images: Buffer[] = [];
  for (const file of files) {
    if (!(file instanceof File) || file.type !== "image/jpeg" || file.size < 3 || file.size > maxProjectPhotoBytes) {
      return failure("Fotografiile trebuie încărcate prin formularul de administrare.");
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return failure("O fotografie JPEG nu este validă.");
    images.push(bytes);
  }

  if (form.get("video") instanceof File && (form.get("video") as File).size > 0) return failure("Clipul trebuie încărcat prin formularul de administrare.");
  const submittedVideoPath = form.get("video_path");
  if (submittedVideoPath !== null && typeof submittedVideoPath !== "string") return failure("Clipul video nu este valid.");

  let previous: { image_paths: string[]; video_path: string | null; example_image_url: string | null; updated_at: string } | null = null;
  const videoColumn = await supabase.from("portfolio_projects").select("video_path").limit(0);
  const hasVideoColumn = !videoColumn.error;
  if (videoColumn.error && !["42703", "PGRST204"].includes(videoColumn.error.code ?? "")) {
    return failure("Proiectele nu pot fi verificate momentan.", 503);
  }
  if (submittedVideoPath && !hasVideoColumn) {
    return failure("Aplică migrarea video din supabase/migrations înainte să adaugi clipuri.", 503);
  }

  if (editing) {
    const columns = hasVideoColumn ? "image_paths,video_path,example_image_url,updated_at" : "image_paths,example_image_url,updated_at";
    const { data: rawData, error } = await supabase.from("portfolio_projects").select(columns).eq("id", id).maybeSingle();
    if (error) return failure("Proiectul nu a putut fi citit.", 503);
    const projectData = rawData as unknown as { image_paths: string[]; video_path?: string | null; example_image_url: string | null; updated_at: string } | null;
    const data = projectData ? { ...projectData, video_path: projectData.video_path ?? null } : null;
    if (!data) return failure("Proiectul nu mai există.", 404);
    previous = data;
    if (previous?.updated_at !== form.get("version")) return failure("Proiectul a fost modificat între timp. Reîncarcă pagina.", 409);
  }
  const retained = kept.filter((path): path is string => typeof path === "string" && (previous?.image_paths.includes(path) ?? false));
  if (retained.length !== kept.length) return failure("Unele fotografii nu aparțin proiectului.");
  const cover = form.get("cover");
  if (typeof cover === "string" && retained.includes(cover)) {
    retained.splice(retained.indexOf(cover), 1);
    retained.unshift(cover);
  }

  const example = images.length === 0 && retained.length === 0 ? previous?.example_image_url ?? null : null;
  const removeVideo = form.get("remove_video") === "on" && !submittedVideoPath;
  const previousVideoPath = previous?.video_path ?? null;
  const nextVideoPath = removeVideo ? null : (typeof submittedVideoPath === "string" ? submittedVideoPath : previousVideoPath);
  if (!example && !images.length && !retained.length) return failure("Păstrează sau adaugă cel puțin o fotografie.");

  const bucket = supabase.storage.from(portfolioBucket);
  const added: string[] = [];
  async function cleanup(paths: string[]) {
    if (!paths.length) return;
    const { error } = await bucket.remove(paths);
    if (error) console.error("Portfolio image cleanup failed:", error.name);
  }

  for (const bytes of images) {
    const path = `${id}/${crypto.randomUUID()}.jpg`;
    const { error } = await bucket.upload(path, bytes, { contentType: "image/jpeg", upsert: false, cacheControl: "31536000" });
    if (error) {
      await cleanup([...added, path]);
      return failure("Fotografiile nu au putut fi salvate în Supabase Storage.", 503);
    }
    added.push(path);
  }

  if (nextVideoPath && nextVideoPath !== previousVideoPath) {
    const pathPattern = new RegExp(`^${id}/[\\da-f]{8}-(?:[\\da-f]{4}-){3}[\\da-f]{12}\\.(?:mp4|webm)$`, "i");
    if (!pathPattern.test(nextVideoPath)) {
      await cleanup(added);
      return failure("Clipul video nu aparține acestui proiect.");
    }
    const fileName = nextVideoPath.slice(id.length + 1);
    const { data: files, error } = await bucket.list(id, { search: fileName, limit: 10 });
    const storedVideo = files?.find((file) => file.name === fileName);
    const metadata = storedVideo?.metadata as { mimetype?: unknown; size?: unknown } | null;
    const size = Number(metadata?.size);
    const expectedMime = nextVideoPath.endsWith(".webm") ? "video/webm" : "video/mp4";
    if (error || !storedVideo || metadata?.mimetype !== expectedMime || !Number.isSafeInteger(size) || size < 12 || size > maxProjectVideoBytes) {
      await cleanup(added);
      return failure("Clipul nu a fost încărcat corect. Încearcă să îl alegi din nou.");
    }
    added.push(nextVideoPath);
  }

  const fields = {
    title: title.trim(), category, description: description.trim(),
    image_paths: [...retained, ...added.filter((path) => path.endsWith(".jpg"))],
    ...(hasVideoColumn ? { video_path: nextVideoPath } : {}),
    example_image_url: example, updated_at: new Date().toISOString(),
  };
  if (previous) {
    const { data, error, status } = await supabase.from("portfolio_projects")
      .update(fields).eq("id", id).eq("updated_at", previous.updated_at).select("id").maybeSingle();
    if (error || !data) {
      if ((!error && !data) || (status >= 400 && status < 500)) await cleanup(added);
      return error ? failure("Proiectul nu a putut fi actualizat.", 503) : failure("Proiectul a fost modificat între timp.", 409);
    }
    await cleanup(previous.image_paths.filter((path) => path.startsWith(`${id}/`) && !retained.includes(path)));
    if (previousVideoPath && previousVideoPath !== nextVideoPath) await cleanup([previousVideoPath]);
  } else {
    const { error, status } = await supabase.from("portfolio_projects").insert({ id, ...fields });
    if (error) {
      if (status >= 400 && status < 500) await cleanup(added);
      return failure("Proiectul nu a putut fi salvat.", 503);
    }
  }

  return NextResponse.json({ success: true }, { status: editing ? 200 : 201 });
}

export function POST(request: Request) {
  return saveProject(request, false);
}

export function PATCH(request: Request) {
  return saveProject(request, true);
}

export async function DELETE(request: Request) {
  const supabase = await authorizeAdminRequest(request);
  if (supabase instanceof Response) return supabase;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const version = searchParams.get("version");
  if (!id || !uuid.test(id) || !version || !Number.isFinite(Date.parse(version))) {
    return failure("Proiectul nu a fost specificat corect.");
  }

  const { data, error } = await supabase.from("portfolio_projects")
    .delete().eq("id", id).eq("updated_at", version).select().maybeSingle();
  if (error) return failure("Proiectul nu a putut fi șters.", 503);
  if (!data) return failure("Proiectul a fost modificat sau șters între timp. Reîncarcă pagina.", 409);

  const project = data as { image_paths: string[]; video_path?: string | null };
  const paths = [...new Set([...project.image_paths, project.video_path]
    .filter((path): path is string => typeof path === "string" && path.startsWith(`${id}/`)))];
  if (paths.length) {
    const { error: storageError } = await supabase.storage.from(portfolioBucket).remove(paths);
    if (storageError) console.error("Deleted portfolio project media cleanup failed:", id, storageError.name);
  }

  return NextResponse.json({ success: true });
}
