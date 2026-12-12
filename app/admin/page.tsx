import { redirect, unstable_rethrow } from "next/navigation";
import { createSupabaseServerAuthClient, hasSupabaseAuthConfig, isAdmin } from "@/lib/supabase/server-auth";
import AdminPortfolioForm from "@/components/AdminPortfolioForm";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import AdminProductForm from "@/components/AdminProductForm";
import AdminProductList from "@/components/AdminProductList";
import AdminLogoutButton from "@/components/AdminLogoutButton";
import { getSupabaseServerClient, hasSupabaseServerConfig } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!hasSupabaseAuthConfig() || !hasSupabaseServerConfig()) {
    return <main className="container" style={{ maxWidth: 900, padding: "80px 0" }}><p className="eyebrow">Administrare</p><h1>Panoul de administrare nu este configurat</h1><p style={{ color: "var(--muted)", lineHeight: 1.7 }}>Configurează credențialele Supabase în variabilele de mediu ale aplicației, apoi reîncarcă pagina.</p></main>;
  }

  try {
    const auth = await createSupabaseServerAuthClient();
    const authResult = await auth.auth.getUser();
    if (authResult.error?.name === "AuthSessionMissingError") redirect("/admin/login");
    if (authResult.error) {
      logAdminError("Supabase admin authentication failed", authResult.error);
      return <AdminUnavailable />;
    }
    const user = authResult.data.user;
    if (!user) redirect("/admin/login");
    if (!isAdmin(user)) return <main className="container"><h1>Acces restricționat</h1><p>Acest cont nu are rol de administrator.</p><AdminLogoutButton /></main>;

    const supabase = getSupabaseServerClient();
    const [portfolio, { data: products, error }, { data: messages, error: messagesError }] = await Promise.all([
      getPortfolioProjects(),
      supabase.from("products").select("id,slug,name,category,price,image_url,description,tag").order("created_at", { ascending: false }),
      // shortcut: last 200 only, add paging if the inbox grows past that.
      supabase.from("quote_requests").select("id,name,email,phone,project_type,message,created_at").order("created_at", { ascending: false }).limit(200),
    ]);
    if (error) console.error("Supabase admin product list failed:", error.code);
    if (messagesError) console.error("Supabase admin message list failed:", messagesError.code);
    const formatDate = new Intl.DateTimeFormat("ro-RO", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Bucharest" });

    return (
      <main className="container" style={{ maxWidth: 900, padding: "80px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <h1>Administrare</h1>
          <AdminLogoutButton />
        </div>
        <nav aria-label="Secțiuni de administrare" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <a className="btn" href="#mesaje">Mesaje{messages?.length ? ` (${messages.length})` : ""}</a>
          <a className="btn" href="#produse">Produse</a>
          <a className="btn" href="#proiecte">Portofoliu</a>
        </nav>
        <section id="mesaje" style={{ marginTop: 55, scrollMarginTop: 95 }}>
          <h2>Mesaje primite</h2>
          {messagesError ? <p>Mesajele nu sunt disponibile momentan.</p> : !messages?.length ? <p>Nu ai primit încă mesaje.</p> : messages.map((m) => (
            <details key={m.id} style={{ margin: "12px 0", border: "1px solid var(--line)", padding: 16 }}>
              <summary style={{ cursor: "pointer" }}><strong>{m.name}</strong> — <time dateTime={m.created_at}>{formatDate.format(new Date(m.created_at))}</time>{m.project_type ? ` · ${m.project_type}` : ""}</summary>
              <p style={{ margin: "12px 0 6px" }}><a href={`mailto:${m.email}`}>{m.email}</a>{m.phone ? <> · <a href={`tel:${m.phone}`}>{m.phone}</a></> : null}</p>
              <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, margin: 0 }}>{m.message}</p>
            </details>
          ))}
        </section>
        <section id="produse" style={{ marginTop: 70, scrollMarginTop: 95 }}>
          <h2>Gestionează magazinul</h2>
          {error ? <p>Catalogul de produse nu este disponibil momentan.</p> : (
            <>
              <AdminProductForm />
              <AdminProductList products={products ?? []} />
            </>
          )}
        </section>
        <section id="proiecte" style={{ marginTop: 70, scrollMarginTop: 95 }}>
          <h2>Proiecte de portofoliu</h2>
          {portfolio === null ? <p>Portofoliul nu este disponibil. Verifică dacă migrarea Supabase pentru proiecte a fost aplicată.</p> : (
            <>
              <h3>Proiect nou</h3>
              <AdminPortfolioForm />
              {portfolio.map((project) => (
                <details key={project.id} style={{ margin: "16px 0", border: "1px solid var(--line)", padding: 16 }}>
                  <summary style={{ cursor: "pointer" }}>{project.title} — Editează proiectul</summary>
                  <AdminPortfolioForm key={project.updated_at} project={project} />
                </details>
              ))}
            </>
          )}
        </section>
      </main>
    );
  } catch (error) {
    unstable_rethrow(error);
    logAdminError("Admin page render failed", error);
    return <AdminUnavailable />;
  }
}

function logAdminError(context: string, error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`${context}: ${message}`);
}

function AdminUnavailable() {
  return <main className="container" style={{ maxWidth: 900, padding: "80px 0" }}><p className="eyebrow">Administrare</p><h1>Panoul de administrare nu este disponibil</h1><p style={{ color: "var(--muted)", lineHeight: 1.7 }}>Serviciul de administrare nu a putut fi contactat. Verifică variabilele Supabase și încearcă din nou.</p></main>;
}
