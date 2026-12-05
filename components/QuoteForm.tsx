"use client";

import { FormEvent, useState } from "react";

export default function QuoteForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Solicitarea nu a putut fi trimisă.");
      setSent(true);
      form.reset();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "A apărut o eroare. Încearcă din nou.");
    } finally {
      setSubmitting(false);
    }
  }
  if (sent) return <div className="form-panel" role="status"><h2>Solicitarea ta a fost trimisă.</h2><p>Te vom contacta pentru a discuta proiectul.</p></div>;

  return (
    <form method="post" onSubmit={submit} className="form-panel quote-form" aria-labelledby="titlu-formular">
      <h2 className="form-heading" id="titlu-formular">Despre proiectul tău</h2>
      <label>Nume și prenume<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label><span>Telefon <small>(opțional)</small></span><input name="phone" type="tel" autoComplete="tel" maxLength={50} /></label>
      <label>Tipul proiectului
        <select name="projectType" defaultValue="">
          <option value="">Alege o categorie</option>
          <option>Bucătărie</option><option>Dormitor</option><option>Living</option><option>Dressing</option>
          <option>Baie</option><option>Hol</option><option>Spațiu comercial</option><option>Alt tip de mobilier</option>
        </select>
      </label>
      <label>Detalii despre proiect<textarea name="message" required minLength={10} maxLength={5000} rows={5} /></label>
      {/* Honeypot: hidden from people, bots that fill it are dropped by the API. */}
      <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {error && <p role="alert" style={{ color: "#a33d2f", margin: 0 }}>{error}</p>}
      <button className="btn dark" type="submit" disabled={submitting}>{submitting ? "Se trimite…" : "Trimite solicitarea"}</button>
    </form>
  );
}
