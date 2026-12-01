import QuoteForm from "@/components/QuoteForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Solicită o ofertă pentru mobilier la comandă", "Trimite dimensiunile, ideile și detaliile proiectului tău pentru o ofertă de mobilier personalizat de la TD Creative Joinery.", "/solicita-oferta");

export default function QuotePage() {
  return (
    <main className="container page-space quote-layout">
      <div>
        <p className="eyebrow">Mobilier personalizat</p>
        <h1 className="page-title">Solicită <em>o ofertă.</em></h1>
        <p className="body-lead">Spune-ne ce tip de mobilier cauți, ce dimensiuni are spațiul și ce materiale sau finisaje ai în vedere. Revenim ca să discutăm detaliile.</p>
      </div>
      <QuoteForm />
    </main>
  );
}
