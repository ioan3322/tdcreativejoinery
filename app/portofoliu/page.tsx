import Link from "next/link";
import EditorialImage from "@/components/EditorialImage";
import { portfolioCategories } from "@/lib/portfolio";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import { pageMetadata } from "@/lib/seo";
import styles from "./portfolio.module.css";

export const metadata = pageMetadata(
  "Portofoliu de mobilier la comandă",
  "Descoperă portofoliul TD Creative Joinery pentru bucătării, dormitoare, livinguri, băi, holuri, dressinguri și spații comerciale.",
  "/portofoliu",
);

export default async function Portfolio({ searchParams }: { searchParams: Promise<{ categorie?: string | string[] }> }) {
  const { categorie } = await searchParams;
  const selected = portfolioCategories.find((category) => category.id === categorie);
  const stored = await getPortfolioProjects();
  const portfolio = (stored ?? []).filter((project) => project.photos.length > 0);
  const visibleProjects = selected ? portfolio.filter((project) => project.category === selected.id) : portfolio;
  const cover = portfolio[0];

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>Portofoliu</p>
            <h1>Mobilier pentru <em>spații cu caracter.</em></h1>
            <p>De la bucătării și dressinguri la spații comerciale, proiectăm mobilier în jurul felului în care folosești fiecare spațiu.</p>
            <a className={styles.heroLink} href="#galerie">Explorează galeria <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <figure className={styles.heroVisual}>
          {cover?.videoUrl ? <video controls playsInline preload="none" poster={cover.photos[0]?.url}
            aria-label={`Film de prezentare — ${cover.title}`}><source src={cover.videoUrl} /></video> :
            cover?.photos[0] && <EditorialImage src={cover.photos[0].url} alt={cover.title} priority sizes="(max-width: 760px) 100vw, 58vw" />}
          <figcaption>{cover?.title ?? "Proiectele atelierului"}</figcaption>
        </figure>
      </header>

      <section id="galerie" className={`container ${styles.gallery}`} aria-labelledby="titlu-galerie">
        <nav className={styles.filters} aria-label="Categorii portofoliu">
          <Link href="/portofoliu#galerie" aria-current={!selected ? "page" : undefined}>Toate</Link>
          {portfolioCategories.map((category) => (
            <Link
              key={category.id}
              href={{ pathname: "/portofoliu", query: { categorie: category.id }, hash: "galerie" }}
              aria-current={selected?.id === category.id ? "page" : undefined}
            >
              {category.label}
            </Link>
          ))}
        </nav>

        <div className={styles.galleryHeader}>
          <h2 id="titlu-galerie">{selected?.label ?? "Galerie"}</h2>

        </div>

        {visibleProjects.length > 0 ? (
          <ul className={styles.grid}>
            {visibleProjects.map((project) => (
              <li key={project.id}>
                <figure className={styles.project}>
                  <div className={styles.projectImage}>
                    {project.videoUrl ? <video src={project.videoUrl} controls playsInline preload="none"
                      poster={project.photos[0]?.url} aria-label={`Film — ${project.title}`} /> :
                      <EditorialImage src={project.photos[0].url} alt={project.title} sizes="(max-width: 520px) 94vw, 96vw" />}
                  </div>
                  <figcaption>
                    <p className={styles.category}>
                      {portfolioCategories.find((category) => category.id === project.category)?.label}
                    </p>
                    <h3>{project.title}</h3>
                    <p className={styles.description}>{project.description}</p>
                  </figcaption>
                </figure>
                {project.photos.length > 1 && (
                  <ul className={styles.photos} aria-label={`Fotografii suplimentare — ${project.title}`}>
                    {project.photos.slice(1).map((photo, index) => (
                      <li key={photo.path}>
                        <a href={photo.url}>
                          <img src={photo.url} alt={`${project.title} — fotografia ${index + 2}`} loading="lazy" decoding="async" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}><p>Proiectele din această categorie vor apărea aici după ce le adaugi din panoul de administrare.</p><Link className="text-link" href="/admin/login">Intră în administrare <span aria-hidden="true">↗</span></Link></div>
        )}

        <aside className={styles.inquiry}>
          <h2>Ai un proiect în minte?</h2>
          <Link href="/solicita-oferta" className="btn dark">Solicită o ofertă <span aria-hidden="true">↗</span></Link>
        </aside>
      </section>
    </main>
  );
}
