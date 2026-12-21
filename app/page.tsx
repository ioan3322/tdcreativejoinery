import Link from "next/link";
import EditorialImage from "@/components/EditorialImage";
import JsonLd from "@/components/JsonLd";
import HeroSlideshow from "@/components/HeroSlideshow";
import { getHeroPhotos } from "@/lib/hero";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import { portfolioCategories } from "@/lib/portfolio";
import { audiences, reasons } from "@/lib/marketing";
import { getApprovedReviews } from "@/lib/reviews";
import ReviewList from "@/components/ReviewList";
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

// Used until background photos are added in /admin.
const defaultSlides = [
  { src: "/prezentare/bucatarie-verde.webp", alt: "Bucătărie verde cu blat de cuarț, realizată în atelierul TD Creative Joinery" },
  ...showcase.filter((item) => ["receptie-nuc", "stand-comercial", "comoda-nuc"].some((name) => item.src.includes(name))),
];

const services = [
  { title: "Mobilă la comandă", text: "Bucătării, mobilier pentru casă și amenajări comerciale, construite pe dimensiunile exacte ale spațiului tău." },
  { title: "Refacere corpuri și fronturi", text: "Dai un aer nou mobilierului fără să schimbi tot: păstrăm ce e bun și refacem doar ce s-a uzat." },
  { title: "Frezare CNC în MDF și PAL", text: "Fronturi cu model, panouri, grile și decupaje executate precis pe CNC-ul din atelier, după desenul tău sau proiectate de noi." },
];

export default async function Home() {
  const [heroPhotos, portfolio, reviews] = await Promise.all([getHeroPhotos(), getPortfolioProjects({ limit: 3, onlyPhotographed: true }), getApprovedReviews()]);
  const latest = portfolio?.filter((project) => project.photos.length > 0);
  const slides = heroPhotos?.length
    ? heroPhotos.map((photo) => ({ src: photo.url, alt: "Mobilier realizat în atelierul TD Creative Joinery" }))
    : defaultSlides;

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
        {/* Media switch: photos managed in /admin (Poze de fundal); thumbnails under the title pick one */}
        <HeroSlideshow slides={slides} styles={styles}
          title={<><h1 id="titlu-acasa" className={styles.heroTitle}><span className={styles.line}><span>Mobilier cu suflet,</span></span> <span className={styles.line}><span>creat pentru tine</span></span></h1><span className={styles.dimension} aria-hidden="true" /></>}
          action={<Link href="/portofoliu" className={styles.heroLink}>Explorează portofoliul</Link>} />
      </section>

      <section className={`container ${styles.intro}`}>
        <div>
          <h2>Mobilier proiectat în jurul spațiului tău.</h2>
          <p>La TD Creative Joinery, fiecare piesă pornește de la măsurătorile tale și de la felul în care folosești încăperea. Proiectăm, producem în atelierul nostru și montăm mobilier pentru locuințe și spații comerciale, așa că ai un singur partener de la primul desen până la ultimul front reglat.</p>
          <Link className="text-link" href="/servicii">Descoperă serviciile</Link>
        </div>
        <ul className={styles.services}>
          {services.map((service) => (
            <li key={service.title}><h3>{service.title}</h3><p>{service.text}</p></li>
          ))}
        </ul>
      </section>

      <section className={`container ${styles.reviews}`} aria-labelledby="titlu-recenzii">
        <div className={styles.sectionHeading}>
          <h2 id="titlu-recenzii">Ce spun clienții</h2>
          <Link className="text-link" href="/servicii#recenzii">Lasă o recenzie</Link>
        </div>
        {reviews && reviews.length > 0
          ? <ReviewList reviews={reviews} />
          : <p className={styles.reviewsEmpty}>Încă nu avem recenzii pe site. Dacă ai lucrat cu noi, poți fi primul care spune cum a fost.</p>}
      </section>

      <section className={`container ${styles.why}`} aria-labelledby="titlu-de-ce">
        <h2 id="titlu-de-ce">De ce să lucrezi cu noi</h2>
        <ul className={styles.reasons}>
          {reasons.map((reason) => <li key={reason.title}><h3>{reason.title}</h3><p>{reason.text}</p></li>)}
        </ul>
        <div className={styles.audiences}>
          {audiences.map((audience) => <div key={audience.title}><h3>{audience.title}</h3><p>{audience.text}</p></div>)}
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

      {latest && latest.length > 0 && (
        <section className={`container ${styles.latest}`} aria-labelledby="titlu-proiecte">
          <div className={styles.sectionHeading}>
            <h2 id="titlu-proiecte">Proiecte recente</h2>
            <Link className="text-link" href="/portofoliu">Tot portofoliul</Link>
          </div>
          <ul className={styles.latestGrid}>
            {latest.map((project) => (
              <li key={project.id}>
                <Link href={`/portofoliu/${project.id}`} className={styles.latestCard}>
                  <div className={styles.latestImage}>
                    <EditorialImage src={project.photos[0].url} alt={project.title} sizes="(max-width: 700px) 90vw, 31vw" />
                  </div>
                  <h3>{project.title}</h3>
                  <p>{portfolioCategories.find((category) => category.id === project.category)?.label}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={`container ${styles.partners}`} aria-labelledby="titlu-parteneri">
        <div className={styles.sectionHeading}>
          <h2 id="titlu-parteneri">Lucrăm cu materiale<br /> de la producători de top</h2>
        </div>
        <ul className={styles.partnerGrid}>
          {partners.map((partner) => (
            <li key={partner.name}>
              <a href={partner.url} target="_blank" rel="noopener noreferrer" className={styles.partner}
                aria-label={`${partner.name}, site oficial (se deschide într-un tab nou)`}>
                <img src={partner.logo} alt={`Logo ${partner.name}`} loading="lazy" className={partner.invert ? styles.logoInk : undefined} />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.inquiry}>
        <div className={`container ${styles.inquiryInner}`}>
          <div>
            <h2>Ce ai vrea să construim?</h2>
            <address className={styles.contactLine}>
              <a href={contactInfo.phoneHref}>{contactInfo.phone}</a>
              <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
              <span>Luni–Vineri, 09:00–18:00</span>
            </address>
          </div>
          <Link className="btn" href="/solicita-oferta">Solicită o ofertă</Link>
        </div>
      </section>
    </main>
  );
}
