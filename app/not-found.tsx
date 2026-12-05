import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container page-space">
      <h1 className="page-title">Pagina nu a fost găsită</h1>
      <Link href="/" className="btn dark">Înapoi la pagina principală</Link>
    </main>
  );
}
