"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Message = { id: string; name: string; email: string; phone: string | null; project_type: string | null; message: string; status: string; created_at: string };

// Labels map onto the statuses allowed by the quote_requests check constraint.
const statusLabels: Record<string, string> = { new: "Nou", in_review: "Citit", contacted: "În progres", closed: "Finalizat" };
const formatDate = new Intl.DateTimeFormat("ro-RO", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Bucharest" });

export default function AdminMessageList({ messages }: { messages: Message[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function send(id: string, init: RequestInit, failMessage: string) {
    setBusyId(id); setError("");
    try {
      const response = await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, init);
      if (!response.ok) setError(((await response.json()) as { error?: string }).error ?? failMessage);
      else router.refresh();
    } catch {
      setError(failMessage);
    } finally {
      setBusyId(null);
    }
  }

  const setStatus = (id: string, status: string) =>
    send(id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }, "Starea nu a putut fi salvată.");
  const remove = (m: Message) => {
    if (window.confirm(`Ștergi definitiv mesajul de la ${m.name}?`)) send(m.id, { method: "DELETE" }, "Mesajul nu a putut fi șters.");
  };

  if (!messages.length) return <p>Nu ai primit încă mesaje.</p>;
  return (
    <>
      {error && <p role="alert" style={{ color: "#a33d2f" }}>{error}</p>}
      {messages.map((m) => (
        <details key={m.id} style={{ margin: "12px 0", border: "1px solid var(--line)", padding: 16, opacity: m.status === "closed" ? 0.6 : 1 }}>
          <summary style={{ cursor: "pointer" }}>
            {m.status === "new" ? <strong>● {m.name}</strong> : m.name} — <time dateTime={m.created_at}>{formatDate.format(new Date(m.created_at))}</time>
            {m.project_type ? ` · ${m.project_type}` : ""} · <em>{statusLabels[m.status] ?? m.status}</em>
          </summary>
          <p style={{ margin: "12px 0 6px" }}><a href={`mailto:${m.email}`}>{m.email}</a>{m.phone ? <> · <a href={`tel:${m.phone}`}>{m.phone}</a></> : null}</p>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, margin: 0 }}>{m.message}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 14 }}>
            <label>Stare:{" "}
              <select value={m.status} disabled={busyId !== null} onChange={(event) => setStatus(m.id, event.target.value)}>
                {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <button type="button" className="btn" disabled={busyId !== null} onClick={() => remove(m)}>{busyId === m.id ? "Se procesează..." : "Șterge mesajul"}</button>
          </div>
        </details>
      ))}
    </>
  );
}
