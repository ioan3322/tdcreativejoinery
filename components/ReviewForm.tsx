"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const ratings = [
  [5, "5 stele, excelent"],
  [4, "4 stele, foarte bine"],
  [3, "3 stele, bine"],
  [2, "2 stele, slab"],
  [1, "1 stea, nemulțumit"],
] as const;

export default function ReviewForm() {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(null);
    setSubmitting(true);
    try {
      const data = Object.fromEntries(new FormData(form));
      const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, rating: Number(data.rating) }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Recenzia nu a putut fi trimisă.");
      setSent(true);
      form.reset();
      router.refresh();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "A apărut o eroare. Încearcă din nou.");
    } finally {
      setSubmitting(false);
    }
  }
  if (sent) return <div className="form-panel" role="status"><h2 className="form-heading">Mulțumim pentru recenzie.</h2><p>Recenzia ta apare acum pe site.</p></div>;

  return (
    <form method="post" onSubmit={submit} className="form-panel quote-form review-form" aria-labelledby="titlu-recenzie">
      <h2 className="form-heading" id="titlu-recenzie">Lasă o recenzie</h2>
      <label>Nume și prenume<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label>Număr comandă<input name="orderNumber" required maxLength={50} /></label>
      <label>Nota ta
        <select name="rating" required defaultValue="5">
          {ratings.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>Recenzia ta<textarea name="message" required minLength={10} maxLength={2000} rows={5} /></label>
      {/* Honeypot: hidden from people, bots that fill it are dropped by the API. */}
      <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {error && <p role="alert" style={{ color: "#a33d2f", margin: 0 }}>{error}</p>}
      <button className="btn dark" type="submit" disabled={submitting}>{submitting ? "Se trimite…" : "Trimite recenzia"}</button>
    </form>
  );
}
