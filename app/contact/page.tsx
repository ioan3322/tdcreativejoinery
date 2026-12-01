import QuoteForm from "@/components/QuoteForm";
import Reveal from "@/components/Reveal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Contact atelier mobilier la comandă", "Contactează TD Creative Joinery pentru întrebări despre materiale, finisaje și proiecte de mobilier personalizat.", "/contact");

export default function Contact() { return <main className="container" style={{ padding: "90px 0" }}><div className="quote-layout"><Reveal><div><p className="eyebrow">Solicită o ofertă</p><h1 style={{ fontSize: "clamp(2.6rem, 8vw, 4.25rem)", lineHeight: 1.05, margin: "18px 0 25px" }}>Povestește-ne despre <em>spațiul tău.</em></h1><p style={{ color: "#6e675e", lineHeight: 1.8, maxWidth: 430 }}>Trimite-ne câteva detalii despre proiect. Revenim cu întrebări, idei și următorii pași.</p><div className="line" style={{ marginTop: 55, paddingTop: 22, color: "#6e675e", lineHeight: 1.8 }}><a href="mailto:hello@tdcreativejoinery.ro" style={{ color: "#25231f", fontWeight: 600 }}>hello@tdcreativejoinery.ro</a><br />Luni–Vineri, 09:00–18:00</div></div></Reveal><Reveal delay={120}><div><QuoteForm /></div></Reveal></div></main>; }
