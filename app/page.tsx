import Link from "next/link";
import EditorialImage from "@/components/EditorialImage";
import JsonLd from "@/components/JsonLd";
import { projects } from "@/lib/data";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import { portfolioCategories } from "@/lib/portfolio";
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

export default async function Home() {
  const stored = await getPortfolioProjects({ onlyPhotographed: true });
  const selected = (stored ?? []).filter((project) => project.photos.length).slice(0, 3);
  const cover = selected.find((project) => project.category === "bucatarii") ?? selected[0];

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
          <EditorialImage src={cover?.photos[0].url ?? projects[0].image}
            alt={cover?.title ?? "Interior de bucătărie, imagine de inspirație"} priority sizes="100vw" />
        </figure>
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroCopy} data-enter>
            <p>Atelier de mobilier la comandă</p>
            <h1 id="titlu-acasa">Mobilier cu suflet,<br /> creat pentru tine</h1>
            <span className={styles.dimension} aria-hidden="true"><span>Proiectat la milimetru</span></span>
            <Link href="/portofoliu" className={styles.heroLink}>Explorează portofoliul <span aria-hidden="true">↗</span></Link>
          </div>
          {cover ? <Link className={styles.caption} href={`/portofoliu/${cover.id}`}>{cover.title} <span aria-hidden="true">↗</span></Link> :
            <span className={styles.caption}>Imagine de inspirație</span>}
        </div>
      </section>

      <section className={`container ${styles.intro}`}>
        <p className="eyebrow">TD Creative Joinery</p>
        <div>
          <h2>Mobilier proiectat în jurul spațiului tău.</h2>
          <p>Proiectăm, producem și montăm mobilier la comandă pentru locuințe și spații comerciale. Pornim de la măsurători și de la felul în care folosești încăperea.</p>
          <Link className="text-link" href="/servicii">Descoperă serviciile</Link>
        </div>
      </section>

      {selected.length > 0 && (
        <section className={`container ${styles.selection}`}>
          <div className={styles.sectionHeading}>
            <h2>Proiecte recente</h2>
            <Link className="text-link" href="/portofoliu">Toate proiectele</Link>
          </div>
          <ul className={styles.selectionGrid}>
            {selected.map((project) => (
              <li key={project.id}>
                <Link className={styles.project} href={`/portofoliu/${project.id}`}>
                  <div className={styles.projectImage} data-editorial-reveal>
                    <EditorialImage src={project.photos[0].url} alt="" sizes="(max-width: 700px) 90vw, 55vw" />
                  </div>
                  <p>{portfolioCategories.find((category) => category.id === project.category)?.label}</p>
                  <h3>{project.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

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
