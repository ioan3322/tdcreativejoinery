"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function ResetPassword() {
  const router = useRouter();
  const [ready, setReady] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const auth = createSupabaseBrowserClient().auth;
    // The client exchanges the ?code from the e-mail link for a session on load.
    const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    auth.getSession().then(({ data }) => setReady(Boolean(data.session)));
    return () => subscription.unsubscribe();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 8) return setError("Parola trebuie să aibă cel puțin 8 caractere.");
    if (password !== form.get("confirm")) return setError("Parolele nu coincid.");
    setPending(true);
    try {
      const { error: updateError } = await createSupabaseBrowserClient().auth.updateUser({ password });
      if (updateError) setError(updateError.code === "same_password" ? "Alege o parolă diferită de cea veche." : "Parola nu a putut fi schimbată. Cere un link nou.");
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

  return <main className="container" style={{ maxWidth: 520, padding: "90px 0" }}><p className="eyebrow">Administrare</p><h1>Setează o parolă nouă</h1>
    {ready === null && <p>Se verifică linkul…</p>}
    {ready === false && <p role="alert">Linkul de resetare nu este valid sau a expirat. <Link className="text-link" href="/admin/login">Cere un link nou</Link>.</p>}
    {ready && <form method="post" onSubmit={submit} style={{ display: "grid", gap: 14 }}><input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="Parolă nouă" /><input name="confirm" type="password" required minLength={8} autoComplete="new-password" placeholder="Confirmă parola" />{error && <p role="alert" style={{ color: "#a33d2f" }}>{error}</p>}<button className="btn dark" type="submit" disabled={pending}>Salvează parola</button></form>}
  </main>;
}
