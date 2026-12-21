import Link from "next/link";
import QuoteForm from "@/components/QuoteForm";
import LocationMap from "@/components/LocationMap";
import { contactInfo } from "@/lib/contact";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Contact atelier mobilier la comandă", "Contactează TD Creative Joinery pentru întrebări despre materiale, finisaje și proiecte de mobilier personalizat.", "/contact");

export default function Contact() {
  return (
    <main className="container page-space">
      <div className="quote-layout">
        <div>
          <h1 className="page-title">Hai să vorbim.</h1>
          <p className="body-lead">Spune-ne ce vrei să schimbi în spațiul tău. Dacă ai dimensiuni aproximative și o idee de finisaj, le poți include în mesaj.</p>
          <address className="contact-details">
            <a className="text-link" href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
            <a className="text-link" href={contactInfo.phoneHref}>{contactInfo.phone}</a>
            <p className="body-lead">Luni–Vineri, 09:00–18:00</p>
          </address>
          <Link className="text-link" href="/portofoliu">Vezi portofoliul</Link>
        </div>
        <QuoteForm />
      </div>
      <section className="contact-map-section" aria-labelledby="contact-map-title">
        <h2 className="page-title" id="contact-map-title">Ne găsești aici.</h2>
        <LocationMap />
      </section>
    </main>
  );
}
