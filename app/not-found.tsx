import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container" style={{ padding: "80px 0" }}>
      <h1>Pagina nu a fost găsită</h1>
      <Link href="/" className="btn dark">Înapoi la pagina principală</Link>
    </main>
  );
}
