"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { maxProjectPhotoBytes, maxProjectPhotos, portfolioCategories, type PortfolioProject } from "@/lib/portfolio";

export async function preparePhoto(file: File) {
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error(`Fotografia „${file.name}” nu poate fi deschisă. Alege un fișier JPEG, PNG sau WebP.`);
  }

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Browserul nu poate pregăti fotografiile.");

    for (const [maxSide, quality] of [[1800, .88], [1600, .8], [1300, .73], [1000, .65]]) {
      const ratio = Math.min(1, maxSide / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob?.size && blob.size <= maxProjectPhotoBytes) {
        return new File([blob], "fotografie.jpg", { type: "image/jpeg" });
      }
    }
    throw new Error(`Fotografia „${file.name}” este prea mare. Alege o versiune mai mică.`);
  } finally {
    image.close();
  }
}

export default function AdminPortfolioForm({ project }: { project?: PortfolioProject }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [newProjectId, setNewProjectId] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    const id = (project?.id ?? newProjectId) || crypto.randomUUID();
    body.set("id", id);
    if (!project && !newProjectId) setNewProjectId(id);
    const files = body.getAll("photos").filter((entry): entry is File => entry instanceof File && entry.size > 0);
    body.delete("photos");
    const video = body.get("video");
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (files.length + body.getAll("keep").length > maxProjectPhotos) {
        throw new Error(`Poți păstra cel mult ${maxProjectPhotos} fotografii pentru un proiect.`);
      }
      if (video instanceof File && video.size > 16 * 1024 * 1024) {
        throw new Error("Clipul video trebuie să aibă cel mult 16 MB.");
      }
      if (!files.length && !body.getAll("keep").length && !project?.exampleImage) {
        throw new Error("Adaugă cel puțin o fotografie.");
      }
      for (const file of files) body.append("photos", await preparePhoto(file));

      if (video instanceof File && video.size > 0) {
        if (!["video/mp4", "video/webm"].includes(video.type)) throw new Error("Alege un clip MP4 sau WebM.");
        const signedResponse = await fetch("/api/admin/portfolio/video-upload", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, contentType: video.type, size: video.size }),
        });
        const signed = await signedResponse.json() as { error?: string; path?: string; token?: string };
        if (!signedResponse.ok || !signed.path || !signed.token) throw new Error(signed.error ?? "Nu am putut pregăti încărcarea clipului.");
        const client = createSupabaseBrowserClient();
        const { error: uploadError } = await client.storage.from("portofoliu")
          .uploadToSignedUrl(signed.path, signed.token, video, { contentType: video.type, cacheControl: "31536000" });
        if (uploadError) throw new Error("Clipul nu a putut fi încărcat în Supabase Storage.");
        body.delete("video");
        body.set("video_path", signed.path);
      } else {
        body.delete("video");
        const currentVideo = body.get("current_video");
        if (body.get("remove_video") !== "on" && typeof currentVideo === "string" && currentVideo) body.set("video_path", currentVideo);
        else body.delete("video_path");
      }

      const response = await fetch("/api/admin/portfolio", { method: project ? "PATCH" : "POST", body });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(result?.error ?? "Proiectul nu a putut fi salvat.");
      }
      if (!project) {
        form.reset();
        setNewProjectId("");
      }
      else {
        const uploads = form.elements.namedItem("photos");
        if (uploads instanceof HTMLInputElement) uploads.value = "";
        const videoInput = form.elements.namedItem("video");
        if (videoInput instanceof HTMLInputElement) videoInput.value = "";
      }
      setNotice(project ? "Proiectul a fost actualizat." : "Proiectul a fost adăugat.");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Proiectul nu a putut fi salvat.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!project || busy || deleting) return;
    if (!window.confirm(`Ștergi definitiv proiectul „${project.title}” și fișierele lui?`)) return;

    setError("");
    setNotice("");
    setDeleting(true);
    try {
      const query = new URLSearchParams({ id: project.id, version: project.updated_at });
      const response = await fetch(`/api/admin/portfolio?${query}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(result?.error ?? "Proiectul nu a putut fi șters.");
      }
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Proiectul nu a putut fi șters.");
      setDeleting(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} style={{ maxWidth: 720 }}>
      {project && <>
        <input type="hidden" name="id" value={project.id} />
        <input type="hidden" name="version" value={project.updated_at} />
      </>}
      <input type="hidden" name="current_video" value={project?.videoPath ?? ""} />
      <fieldset disabled={busy || deleting} style={{ border: 0, display: "grid", gap: 14, margin: 0, padding: "16px 0" }}>
        <label>Titlu <input name="title" defaultValue={project?.title} required minLength={2} maxLength={150} /></label>
        <label>
          Categorie
          <select name="category" defaultValue={project?.category ?? ""} required>
            <option value="" disabled>Alege o categorie</option>
            {portfolioCategories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label>Descriere <textarea name="description" rows={4} defaultValue={project?.description} required minLength={10} maxLength={3000} /></label>
        {project && project.photos.length > 0 && (
          <fieldset style={{ border: "1px solid var(--line)", padding: 14, minWidth: 0 }}>
            <legend>Fotografii salvate</legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
              {project.photos.map((photo, index) => (
                <div key={photo.path} style={{ width: 130 }}>
                  <img src={photo.url} alt={`Fotografia ${index + 1} — ${project.title}`} loading="lazy"
                    style={{ width: 130, height: 95, objectFit: "cover" }} />
                  <label><input type="checkbox" name="keep" value={photo.path} defaultChecked style={{ width: "auto" }} /> Păstrează</label>
                  <br />
                  <label><input type="radio" name="cover" value={photo.path} defaultChecked={index === 0} style={{ width: "auto" }} /> Copertă</label>
                </div>
              ))}
            </div>
          </fieldset>
        )}
        {project?.exampleImage && (
          <div>
            <img src={project.exampleImage} alt="Imagine de inspirație existentă" width={160} />
            <p>Adaugă fotografiile tale pentru a înlocui imaginea de inspirație.</p>
          </div>
        )}
        {project?.videoUrl && (
          <div style={{ maxWidth: 420 }}>
            <p>Film salvat</p>
            <video src={project.videoUrl} poster={project.photos[0]?.url} controls playsInline preload="metadata"
              style={{ display: "block", width: "100%", background: "#242820" }} />
            <label style={{ display: "inline-flex", gap: 8, alignItems: "center", marginTop: 10 }}>
              <input type="checkbox" name="remove_video" style={{ width: "auto" }} /> Elimină filmul actual
            </label>
          </div>
        )}
        <label>
          {project ? "Adaugă fotografii" : "Fotografii"}
          <input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple required={!project} />
        </label>
        <small>JPEG, PNG sau WebP. Maximum {maxProjectPhotos} fotografii pe proiect. Prima fotografie este coperta implicită.</small>
        <label>
          {project?.videoUrl ? "Înlocuiește filmul" : "Film de prezentare · opțional"}
          <input type="file" name="video" accept="video/mp4,video/webm" />
        </label>
        <small>MP4 sau WebM · maximum 16 MB. Filmul este găzduit în Supabase și apare în pagina publică a proiectului.</small>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button type="submit" className="btn dark">
            {busy ? "Se salvează…" : project ? "Salvează modificările" : "Adaugă proiectul"}
          </button>
          {project && (
            <button type="button" className="btn" onClick={remove}>
              {deleting ? "Se șterge…" : "Șterge proiectul"}
            </button>
          )}
        </div>
      </fieldset>
      {error && <p role="alert" style={{ color: "#a33d2f" }}>{error}</p>}
      {notice && <p role="status" style={{ color: "#3f704a" }}>{notice}</p>}
    </form>
  );
}
