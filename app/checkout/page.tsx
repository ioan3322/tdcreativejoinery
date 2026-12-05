import Link from "next/link";

export default function Checkout() {
  return (
    <main className="container page-space">
      <Link href="/cos" className="text-link">← Înapoi la coș</Link>
      <section className="checkout-inquiry" data-enter>
        <h1 className="page-title">Date de livrare</h1>
        <div>
          <p className="body-lead">Trimite o solicitare pentru a discuta prețul și livrarea cu atelierul.</p>
          <Link href="/solicita-oferta" className="btn dark">Solicită o ofertă</Link>
        </div>
      </section>
    </main>
  );
}
