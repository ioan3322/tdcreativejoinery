"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AdminLogin() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const { error: signInError } = await createSupabaseBrowserClient().auth.signInWithPassword({
        email: String(form.get("email")), password: String(form.get("password")),
      });
      if (signInError) setError("Autentificarea nu a reușit. Verifică datele și încearcă din nou.");
      else {
        router.replace("/admin");
        router.refresh();
      }
    } catch {
      setError("Serviciul de autentificare nu este disponibil momentan.");
    } finally {
      setPending(false);
    }
  }
  async function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const { error: resetError } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(String(form.get("email")), {
        redirectTo: `${window.location.origin}/admin/resetare-parola`,
      });
      // Same message whether or not the account exists, so the form can't be used to discover e-mails.
      if (resetError?.status === 429) setError("Prea multe cereri. Încearcă din nou peste câteva minute.");
      else setResetSent(true);
    } catch {
      setError("Serviciul de autentificare nu este disponibil momentan.");
    } finally {
      setPending(false);
    }
  }
  const linkButton = { background: "none", border: 0, padding: 0, color: "var(--oak-ink)", cursor: "pointer", textDecoration: "underline", justifySelf: "start" } as const;
  const switchMode = (reset: boolean) => { setResetMode(reset); setResetSent(false); setError(""); };

  if (resetMode) {
    return <main className="container" style={{ maxWidth: 520, padding: "90px 0" }}><p className="eyebrow">Administrare</p><h1>Resetează parola</h1>
      {resetSent
        ? <p role="status">Dacă adresa aparține unui cont, vei primi un e-mail cu un link pentru o parolă nouă. Deschide linkul în acest browser.</p>
        : <form method="post" onSubmit={requestReset} style={{ display: "grid", gap: 14 }}><input name="email" type="email" required autoComplete="email" placeholder="E-mail" />{error && <p role="alert" style={{ color: "#a33d2f" }}>{error}</p>}<button className="btn dark" type="submit" disabled={pending}>Trimite linkul de resetare</button></form>}
      <button type="button" onClick={() => switchMode(false)} style={{ ...linkButton, marginTop: 18 }}>Înapoi la autentificare</button></main>;
  }

  return <main className="container" style={{ maxWidth: 520, padding: "90px 0" }}><p className="eyebrow">Administrare</p><h1>Intră în panoul de administrare</h1><form method="post" onSubmit={submit} style={{ display: "grid", gap: 14 }}><input name="email" type="email" required autoComplete="email" placeholder="E-mail" /><input name="password" type="password" required autoComplete="current-password" placeholder="Parolă" />{error && <p role="alert" style={{ color: "#a33d2f" }}>{error}</p>}<button className="btn dark" type="submit" disabled={pending}>Autentificare</button><button type="button" onClick={() => switchMode(true)} style={linkButton}>Ai uitat parola?</button></form></main>;
}
