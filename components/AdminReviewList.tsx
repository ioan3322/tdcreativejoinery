"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Review } from "@/lib/reviews";

const formatDate = new Intl.DateTimeFormat("ro-RO", { dateStyle: "long", timeZone: "Europe/Bucharest" });

export default function AdminReviewList({ reviews }: { reviews: Review[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function send(id: string, init: RequestInit, failMessage: string) {
    setBusyId(id); setError("");
    try {
      const response = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, init);
      if (!response.ok) setError(((await response.json()) as { error?: string }).error ?? failMessage);
      else router.refresh();
    } catch {
      setError(failMessage);
    } finally {
      setBusyId(null);
    }
  }

  const setStatus = (id: string, status: Review["status"]) =>
    send(id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }, "Recenzia nu a putut fi actualizată.");
  const remove = (r: Review) => {
    if (window.confirm(`Ștergi definitiv recenzia de la ${r.name}?`)) send(r.id, { method: "DELETE" }, "Recenzia nu a putut fi ștearsă.");
  };

  if (!reviews.length) return <p>Nu ai primit încă recenzii.</p>;
  return (
    <>
      {error && <p role="alert" style={{ color: "#a33d2f" }}>{error}</p>}
      {reviews.map((r) => (
        <article key={r.id} style={{ margin: "12px 0", border: "1px solid var(--line)", padding: 16 }}>
          <p style={{ margin: 0 }}>
            {r.status === "hidden" ? <>{r.name} (ascunsă)</> : <strong>{r.name} (pe site)</strong>}
            {" · "}comanda {r.order_number} · {r.rating}/5 · <time dateTime={r.created_at}>{formatDate.format(new Date(r.created_at))}</time>
          </p>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, margin: "10px 0 0" }}>{r.message}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
            {r.status === "hidden"
              ? <button type="button" className="btn dark" disabled={busyId !== null} onClick={() => setStatus(r.id, "approved")}>Pune înapoi pe site</button>
              : <button type="button" className="btn" disabled={busyId !== null} onClick={() => setStatus(r.id, "hidden")}>Scoate de pe site</button>}
            <button type="button" className="btn" disabled={busyId !== null} onClick={() => remove(r)}>{busyId === r.id ? "Se procesează..." : "Șterge"}</button>
          </div>
        </article>
      ))}
    </>
  );
}
