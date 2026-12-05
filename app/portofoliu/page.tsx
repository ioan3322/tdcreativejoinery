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
  const projects = (stored ?? []).filter((project) => project.photos.length || project.videoUrl);
  const visible = selected ? projects.filter((project) => project.category === selected.id) : projects;

  return (
    <main className={`container page-space ${styles.archive}`}>
      <header className={styles.masthead} data-enter>
        <h1 className="page-title">Portofoliu</h1>
        <p className="body-lead">Mobilier la comandă pentru spații locuite, de la bucătării și dressinguri la birouri și magazine.</p>
      </header>
      <section id="galerie" aria-label="Galerie de proiecte">
        <nav className={styles.filters} aria-label="Categorii portofoliu">
          <Link href="/portofoliu#galerie" aria-current={!selected ? "page" : undefined}>Toate</Link>
          {portfolioCategories.map((category) => (
            <Link key={category.id} href={{ pathname: "/portofoliu", query: { categorie: category.id }, hash: "galerie" }}
              aria-current={selected?.id === category.id ? "page" : undefined}>{category.label}</Link>
          ))}
        </nav>

        {visible.length ? (
          <ul className={styles.archiveList}>
            {visible.map((project, index) => (
              <li key={project.id}>
                <Link className={styles.entry} href={`/portofoliu/${project.id}`}>
                  <div className={styles.entryImage}>
                    {project.photos[0] ? <EditorialImage src={project.photos[0].url} alt=""
                      priority={index === 0} sizes="(max-width: 760px) 94vw, 65vw" /> :
                      <span>Film de proiect</span>}
                  </div>
                  <div className={styles.entryText}>
                    <p className="eyebrow">{portfolioCategories.find((category) => category.id === project.category)?.label}</p>
                    <h2>{project.title}</h2>
                    <span className="text-link">Vezi proiectul <span aria-hidden="true">↗</span></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className={styles.empty}>{stored ? "Momentan nu sunt proiecte publicate în această selecție." : "Portofoliul este momentan indisponibil."}</p>}

        <aside className={styles.inquiry}>
          <h2>Ai un proiect în minte?</h2>
          <Link href="/solicita-oferta" className="btn dark">Solicită o ofertă</Link>
        </aside>
      </section>
    </main>
  );
}
