import Link from "next/link";
import Reveal from "@/components/Reveal";

export default function Checkout() { return <main className="container page-space"><Reveal><p className="eyebrow">Finalizare comandă</p><h1 className="page-title">Date de <em>livrare.</em></h1><div style={{ maxWidth: 650 }}><p style={{ color: "#6e675e", lineHeight: 1.7 }}>Trimite o solicitare pentru a discuta prețul și livrarea cu atelierul.</p><Link href="/solicita-oferta" className="btn dark">Solicită o ofertă</Link></div></Reveal></main>; }
