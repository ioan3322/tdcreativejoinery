import Link from "next/link";
import Image from "next/image";
import EditorialImage from "@/components/EditorialImage";
import HomeMotion from "@/components/HomeMotion";
import JsonLd from "@/components/JsonLd";
import { projects } from "@/lib/data";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import { portfolioCategories } from "@/lib/portfolio";
import { contactInfo } from "@/lib/contact";
import { homeDescription, homeTitle, pageMetadata, siteName, siteUrl } from "@/lib/seo";
import styles from "./home.module.css";

export const metadata = { ...pageMetadata("Mobilier la comandă", homeDescription, "/"), title: { absolute: homeTitle } };
export const dynamic = "force-dynamic";

const services = [
  { title: "Bucătării", label: "Fronturi, insule și depozitare", category: "bucatarii" },
  { title: "Dormitoare", label: "Mobilier integrat și piese la comandă", category: "dormitoare" },
  { title: "Dressinguri", label: "Depozitare adaptată spațiului", category: "dressinguri" },
  { title: "Spații comerciale", label: "Mobilier pentru magazine și birouri", category: "spatii-comerciale" },
];

export default async function Home() {
  const portfolio = await getPortfolioProjects({ limit: 3, onlyPhotographed: true });
  const actual = portfolio?.filter((project) => project.photos[0]) ?? [];
  const selected = (actual.length ? actual.map((project) => ({
    title: project.title,
    label: portfolioCategories.find((category) => category.id === project.category)?.label ?? project.category,
    category: project.category,
    image: project.photos[0].url,
    video: project.videoUrl,
  })) : projects.slice(0, 3).map((project) => ({
    title: project.title,
    label: project.category,
    category: portfolioCategories.find((category) => category.example === project.category)?.id,
    image: project.image,
    video: null,
  })));
  const mainImage = selected[0];

  return (
    <main data-home-root>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: siteName, inLanguage: "ro", publisher: { "@id": `${siteUrl}/#organization` } },
          {
            "@type": "Organization",
            "@id": `${siteUrl}/#organization`,
            url: siteUrl,
            name: siteName,
            email: contactInfo.email,
            telephone: contactInfo.telephone,
            geo: { "@type": "GeoCoordinates", latitude: contactInfo.location.latitude, longitude: contactInfo.location.longitude },
          },
        ],
      }} />

      <section className={styles.hero} data-home-hero>
        <div className={styles.heroCopy}>
          <div className={styles.heroCopyInner}>
            <p className="eyebrow" data-home-intro>Atelier de mobilier la comandă · România</p>
            <h1 data-home-intro>Mobilier făcut <em>pentru viața ta.</em></h1>
            <p data-home-intro>Proiectat pentru spațiul tău. Lucrat cu grijă, de la idee până la montaj.</p>
            <div className={styles.heroActions} data-home-intro>
              <Link className="btn dark" href="/solicita-oferta">Cere o ofertă <span aria-hidden="true">↗</span></Link>
              <Link className="text-link" href="/portofoliu">Vezi lucrările <span aria-hidden="true">→</span></Link>
            </div>
            <p className={styles.heroMeta}>Proiectare <span>·</span> Producție <span>·</span> Montaj</p>
          </div>
        </div>
        <figure className={styles.heroVisual}>
          <div className={styles.heroMedia} data-home-hero-media>
            {mainImage.video ? <video controls playsInline preload="none" poster={mainImage.image} aria-label={`Film de prezentare — ${mainImage.title}`}><source src={mainImage.video} /></video> :
              <EditorialImage src={mainImage.image} alt={mainImage.title} priority sizes="(max-width: 760px) 100vw, 56vw" />}
          </div>
          <figcaption><span>Proiect realizat</span>{mainImage.title}</figcaption>
        </figure>
      </section>

      <section className={`container ${styles.services}`} aria-labelledby="servicii" data-home-services>
        <div className={styles.sectionHeading}>
          <div><p className="eyebrow">Mobilier la comandă</p><h2 id="servicii">Pentru fiecare <em>spațiu.</em></h2></div>
          <Link href="/portofoliu" className="text-link">Toate lucrările <span aria-hidden="true">→</span></Link>
        </div>
        <ul className={styles.serviceList}>
          {services.map(({ title, label, category }, index) => (
            <li key={category}>
              <Link data-home-service href={{ pathname: "/portofoliu", query: { categorie: category }, hash: "galerie" }}>
                <span className={styles.serviceIndex}>0{index + 1}</span><strong>{title}</strong><span className={styles.serviceLabel}>{label}</span><span className={styles.serviceArrow} aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.selection} data-home-selection>
        <div className="container">
          <div className={styles.sectionHeading}>
            <div><p className="eyebrow">Din portofoliu</p><h2>Lucrări <em>recente.</em></h2></div>
            <Link className="text-link" href="/portofoliu">Explorează portofoliul <span aria-hidden="true">→</span></Link>
          </div>
          <ul className={styles.selectionGrid}>
            {selected.map((project) => (
              <li key={project.title}>
                <Link className={styles.project} data-home-project href={{ pathname: "/portofoliu", query: { categorie: project.category }, hash: "galerie" }}>
                  <div className={styles.projectImage}>
                    <EditorialImage src={project.image} alt={project.title} sizes="(max-width: 760px) 92vw, 31vw" />
                  </div>
                  <div className={styles.projectText}><p>{project.label}</p><h3>{project.title}</h3><span aria-hidden="true">↗</span></div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`container ${styles.contactSection}`} data-home-contact>
        <div className={styles.contactInner}>
          <div className={styles.contactLead}><p className="eyebrow">Următorul pas</p><h2>Ai un proiect <em>în minte?</em></h2></div>
          <div className={styles.contactAside}>
            <Image className={styles.contactLogo} src="/brand/td-creative-joinery.png" alt="Sigla TD Creative Joinery, înființat în 2025" width={1956} height={2560} sizes="92px" loading="lazy" />
            <Link className="btn" href="/solicita-oferta">Hai să vorbim <span aria-hidden="true">↗</span></Link>
          </div>
          <div className={styles.contactDetails}>
            <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
            <a href={contactInfo.phoneHref}>{contactInfo.phone}</a>
          </div>
        </div>
      </section>
      <HomeMotion />
    </main>
  );
}
