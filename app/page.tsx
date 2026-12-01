import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { projects } from "@/lib/data";
import { getCatalogProducts } from "@/lib/catalog";
import Reveal from "@/components/Reveal";
import JsonLd from "@/components/JsonLd";
import { homeDescription, homeTitle, pageMetadata, siteName, siteUrl } from "@/lib/seo";

export const metadata = {
  ...pageMetadata("Mobilier la comandă", homeDescription, "/"),
  title: { absolute: homeTitle },
};

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getCatalogProducts();
  return <main><JsonLd data={{
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: siteName, inLanguage: "ro", publisher: { "@id": `${siteUrl}/#organization` } },
      { "@type": "Organization", "@id": `${siteUrl}/#organization`, url: siteUrl, name: siteName, email: "hello@tdcreativejoinery.ro" },
    ],
  }} /><section className="home-hero"><div className="container hero-copy" style={{ gridColumn: "1", alignSelf: "center", paddingTop: 70, paddingBottom: 70 }}><p className="eyebrow">Atelier de mobilier personalizat</p><h1 style={{ fontSize: "clamp(3.4rem, 7vw, 6.8rem)", lineHeight: .98, margin: "26px 0" }}>Mobilier creat<br /><em>pentru spațiul tău.</em></h1><p style={{ maxWidth: 420, color: "#6e675e", lineHeight: 1.7 }}>Proiectăm și realizăm mobilier personalizat, îmbinând designul contemporan cu atenția pentru fiecare detaliu.</p><div style={{ display: "flex", gap: 12, marginTop: 34, flexWrap: "wrap" }}><Link className="btn dark" href="/magazin">Descoperă colecția</Link><Link className="btn" href="/contact">Solicită o ofertă</Link></div></div><div className="hero-image"><img src={projects[0].image} alt="Bucătărie luminoasă cu mobilier în tonuri naturale" fetchPriority="high" /></div></section>
    <Reveal><section className="container" style={{ paddingTop: 110 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", marginBottom: 35 }}><div><p className="eyebrow">Portofoliu selectat</p><h2 style={{ fontSize: 42, margin: "12px 0 0" }}>Spații <em>cu personalitate.</em></h2></div><Link className="btn" href="/portofoliu">Vezi toate proiectele</Link></div><div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr", gap: 16 }}>{projects.map((project, index) => <Link className="project-card" key={project.title} href="/portofoliu" style={{ display: "block" }}><div className="image-hover" style={{ height: index === 0 ? 470 : 360, background: `url(${project.image}) center/cover` }} /><p style={{ margin: "14px 0 4px", fontSize: 15 }}>{project.title}</p><p style={{ margin: 0, color: "#81786d", fontSize: 12 }}>{project.category}</p></Link>)}</div></section></Reveal>
    <Reveal delay={100}><section className="container" style={{ padding: "130px 0" }}><div style={{ maxWidth: 620 }}><p className="eyebrow">De ce mobilier la comandă?</p><h2 style={{ fontSize: 45, lineHeight: 1.1 }}>Frumos este atunci când se potrivește <em>perfect.</em></h2><p style={{ color: "#6e675e", lineHeight: 1.8 }}>Fiecare locuință are ritmul și nevoile ei. De aceea pornim de la spațiul tău, de la felul în care îl folosești și de la materialele care te inspiră.</p></div><div className="line" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 30, paddingTop: 25, marginTop: 50 }}><div><b className="accent-text">01</b><h3>Ascultăm</h3><p style={{ color: "#6e675e", lineHeight: 1.6 }}>Înțelegem nevoile și atmosfera pe care vrei să o creezi.</p></div><div><b className="accent-text">02</b><h3>Proiectăm</h3><p style={{ color: "#6e675e", lineHeight: 1.6 }}>Transformăm ideile în soluții clare, cu proporții și materiale potrivite.</p></div><div><b className="accent-text">03</b><h3>Construim</h3><p style={{ color: "#6e675e", lineHeight: 1.6 }}>Realizăm fiecare piesă cu grijă, în atelierul nostru.</p></div></div></section></Reveal>
    {products.length > 0 && <section className="section-wash" style={{ padding: "80px 0" }}><div className="container"><Reveal><div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", marginBottom: 30 }}><div><p className="eyebrow">Din magazin</p><h2 style={{ fontSize: 42, margin: "12px 0 0" }}>Piese <em>cu caracter.</em></h2></div><Link className="btn" href="/magazin">Vezi magazinul</Link></div></Reveal><div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18 }}>{products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}</div></div></section>}
    <Reveal><section className="container" style={{ padding: "120px 0", textAlign: "center" }}><p className="eyebrow">Începem cu o conversație</p><h2 style={{ fontSize: 52, maxWidth: 700, margin: "20px auto 30px" }}>Ai un spațiu care așteaptă să <em>prindă formă?</em></h2><Link className="btn dark" href="/contact">Solicită o ofertă personalizată</Link></section></Reveal>
  </main>;
}
