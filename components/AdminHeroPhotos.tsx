"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { preparePhoto } from "@/components/AdminPortfolioForm";
import type { HeroPhoto } from "@/lib/hero";

export default function AdminHeroPhotos({ photos }: { photos: HeroPhoto[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(input: RequestInfo, init: RequestInit) {
    setError("");
    setBusy(true);
    try {
      const response = await fetch(input, init);
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Operația nu a reușit.");
      router.refresh();
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Operația nu a reușit.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const files = new FormData(form).getAll("photos").filter((entry): entry is File => entry instanceof File && entry.size > 0);
    if (!files.length) return setError("Alege cel puțin o poză.");
    const body = new FormData();
    try {
      for (const file of files) body.append("photos", await preparePhoto(file));
    } catch (caught) {
      return setError(caught instanceof Error ? caught.message : "Poza nu poate fi pregătită.");
    }
    if (await send("/api/admin/hero", { method: "POST", body })) form.reset();
  }

  const query = (path: string) => `/api/admin/hero?path=${encodeURIComponent(path)}`;

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <p style={{ color: "var(--muted)", margin: 0 }}>Pozele se schimbă pe rând pe prima pagină, la fiecare 6 secunde, în ordinea de mai jos. Fără poze aici, site-ul folosește pozele implicite din atelier.</p>
      {photos.length > 0 && (
        <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14, margin: 0, padding: 0, listStyle: "none" }}>
          {photos.map((photo, index) => (
            <li key={photo.path} style={{ display: "grid", gap: 8 }}>
              <img src={photo.url} alt={`Poza de fundal ${index + 1}`} style={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover", background: "var(--mist)" }} />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {index > 0 && <button type="button" className="btn" disabled={busy} onClick={() => send(query(photo.path), { method: "PATCH" })}>Pune prima</button>}
                <button type="button" className="btn" disabled={busy} onClick={() => confirm("Ștergi această poză de fundal?") && send(query(photo.path), { method: "DELETE" })}>Șterge</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end" }}>
        <label>Adaugă poze<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple /></label>
        <button className="btn dark" disabled={busy}>{busy ? "Se salvează..." : "Încarcă"}</button>
      </form>
      {error && <p role="alert" style={{ color: "#a33d2f", margin: 0 }}>{error}</p>}
    </div>
  );
}
