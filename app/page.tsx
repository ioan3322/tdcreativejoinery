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

      <section className={styles.inquiry}>
        <div className={`container ${styles.inquiryInner}`}>
          <h2>Ce ai vrea să construim?</h2>
          <Link className="btn" href="/solicita-oferta">Solicită o ofertă <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </main>
  );
}
