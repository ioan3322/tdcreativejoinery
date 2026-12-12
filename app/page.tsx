import Link from "next/link";
import EditorialImage from "@/components/EditorialImage";
import JsonLd from "@/components/JsonLd";
import { contactInfo } from "@/lib/contact";
import { homeDescription, homeTitle, pageMetadata, siteName, siteUrl } from "@/lib/seo";
import styles from "./home.module.css";

export const metadata = { ...pageMetadata("Mobilier la comandă", homeDescription, "/"), title: { absolute: homeTitle } };
export const dynamic = "force-dynamic";

// Logos downloaded from each company's official website (public/partners).
const partners = [
  { name: "EGGER", url: "https://www.egger.com/", logo: "/partners/egger.svg" },
  { name: "Blum", url: "https://www.blum.com/", logo: "/partners/blum.svg" },
  { name: "Grandex", url: "https://www.grandex.eu/", logo: "/partners/grandex.png", invert: true }, // official logo is white-only
  { name: "Danibrum", url: "https://www.danibrum.ro/", logo: "/partners/danibrum.svg" },
  { name: "Lamello", url: "https://lamello.com/", logo: "/partners/lamello.svg" },
  { name: "Kronospan", url: "https://www.kronospan.com/", logo: "/partners/kronospan.svg" },
];

// Fixed showcase photos from the workshop (public/prezentare), not from the database.
const showcase = [
  { src: "/prezentare/receptie-nuc.webp", alt: "Recepție din furnir de nuc cu iluminare ascunsă" },
  { src: "/prezentare/bucatarie-detaliu.webp", alt: "Chiuvetă neagră încastrată în blat de cuarț alb" },
  { src: "/prezentare/stand-comercial.webp", alt: "Stand comercial cu rafturi și blat de primire iluminat" },
  { src: "/prezentare/canapea-receptie.webp", alt: "Bancă curbată tapițată, cu jardinieră integrată și lumină la bază" },
  { src: "/prezentare/comoda-nuc.webp", alt: "Comodă cu sertare, cu fronturi din nuc" },
];

const services = [
  { title: "Mobilă la comandă", text: "Bucătării, mobilier pentru casă și amenajări comerciale, construite pe dimensiunile exacte ale spațiului tău." },
  { title: "Refacere corpuri și fronturi", text: "Dai un aer nou mobilierului fără să schimbi tot: păstrăm ce e bun și refacem doar ce s-a uzat." },
  { title: "Frezare CNC în MDF și PAL", text: "Fronturi cu model, panouri, grile și decupaje executate precis pe CNC-ul din atelier, după desenul tău sau proiectate de noi." },
];

export default function Home() {

  return (
    <main>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: siteName, inLanguage: "ro", publisher: { "@id": `${siteUrl}/#organization` } },
          { "@type": "Organization", "@id": `${siteUrl}/#organization`, url: siteUrl, name: siteName, email: contactInfo.email, telephone: contactInfo.telephone,
            geo: { "@type": "GeoCoordinates", latitude: contactInfo.location.latitude, longitude: contactInfo.location.longitude } },
        ],
      }} />

      <section className={styles.hero} aria-labelledby="titlu-acasa">
        <figure className={styles.cover}>
          <EditorialImage src="/prezentare/bucatarie-verde.webp" alt="Bucătărie verde cu blat de cuarț, realizată în atelierul TD Creative Joinery" priority sizes="100vw" />
          {/* Muted looping hero video; the photo stays underneath as poster and for reduced motion. */}
          <video src="/prezentare/hero.mp4" poster="/prezentare/bucatarie-verde.webp" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
        </figure>
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroCopy} data-enter>
            <p>Atelier de mobilier la comandă</p>
            <h1 id="titlu-acasa">Mobilier cu suflet,<br /> creat pentru tine</h1>
            <span className={styles.dimension} aria-hidden="true"><span>Proiectat la milimetru</span></span>
            <Link href="/portofoliu" className={styles.heroLink}>Explorează portofoliul <span aria-hidden="true">↗</span></Link>
          </div>
          <span className={styles.caption}>Bucătărie realizată în atelierul nostru</span>
        </div>
      </section>

      <section className={`container ${styles.intro}`}>
        <p className="eyebrow">Despre atelier</p>
        <div>
          <h2>Mobilier proiectat în jurul spațiului tău.</h2>
          <p>La TD Creative Joinery, fiecare piesă pornește de la măsurătorile tale și de la felul în care folosești încăperea. Proiectăm, producem în atelierul nostru și montăm mobilier pentru locuințe și spații comerciale, așa că ai un singur partener de la primul desen până la ultimul front reglat.</p>
          <ul className={styles.services}>
            {services.map((service) => (
              <li key={service.title}><h3>{service.title}</h3><p>{service.text}</p></li>
            ))}
          </ul>
          <Link className="text-link" href="/servicii">Descoperă serviciile</Link>
        </div>
      </section>

      <section className={`container ${styles.selection}`} aria-labelledby="titlu-atelier">
        <div className={styles.sectionHeading}>
          <h2 id="titlu-atelier">Din atelierul nostru</h2>
          <Link className="text-link" href="/portofoliu">Vezi portofoliul</Link>
        </div>
        <ul className={styles.showcaseGrid}>
          {showcase.map((item) => (
            <li key={item.src}>
              <figure className={styles.project}>
                <div className={styles.projectImage} data-editorial-reveal>
                  <EditorialImage src={item.src} alt={item.alt} sizes="(max-width: 700px) 90vw, 40vw" />
                </div>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section className={`container ${styles.partners}`} aria-labelledby="titlu-parteneri">
        <div className={styles.sectionHeading}>
          <h2 id="titlu-parteneri">Lucrăm cu materiale<br /> de la producători de top</h2>
          <p>Plăci, feronerie și sisteme de îmbinare de la parteneri în care avem încredere.</p>
        </div>
        <ul className={styles.partnerGrid}>
          {partners.map((partner, index) => (
            <li key={partner.name}>
              <a href={partner.url} target="_blank" rel="noopener noreferrer" className={styles.partner}
                aria-label={`${partner.name}, site oficial (se deschide într-un tab nou)`}>
                <span className={styles.partnerIndex} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <img src={partner.logo} alt={`Logo ${partner.name}`} loading="lazy" className={partner.invert ? styles.logoInk : undefined} />
                <span className={styles.partnerUrl} aria-hidden="true">{new URL(partner.url).hostname.replace("www.", "")} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.inquiry}>
        <div className={`container ${styles.inquiryInner}`}>
          <h2>Ce ai vrea să construim?</h2>
          <Link className="btn" href="/solicita-oferta">Solicită o ofertă <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </main>
  );
}
