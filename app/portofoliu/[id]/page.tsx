import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialImage from "@/components/EditorialImage";
import ProjectDescription from "@/components/ProjectDescription";
import ProjectGallery from "@/components/ProjectGallery";
import { portfolioCategories } from "@/lib/portfolio";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import { pageMetadata } from "@/lib/seo";
import styles from "../portfolio.module.css";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

const getProjects = cache(async () => {
  const projects = await getPortfolioProjects();

  return (projects ?? []).filter((project) => project.photos.length || project.videoUrl);
});

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const projects = await getProjects();
  const project = projects.find((item) => item.id === id);
  if (!project) return { title: "Proiect indisponibil", robots: { index: false, follow: true } };
  return pageMetadata(project.title, project.description || "Proiect de mobilier la comandă realizat de TD Creative Joinery.", `/portofoliu/${project.id}`);
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const projects = await getProjects();
  const project = projects.find((item) => item.id === id);
  if (!project) notFound();
  const category = portfolioCategories.find((item) => item.id === project.category);


  const otherProjects = projects.filter((item) => item.id !== id && !item.exampleImage);
  const suggestions = [
    ...otherProjects.filter((item) => item.category === project.category),
    ...otherProjects.filter((item) => item.category !== project.category),
  ].slice(0, 3);

  return (
    <main className="container page-space">
      <Link href="/portofoliu#galerie" className="text-link"><span aria-hidden="true">←</span> Portofoliu</Link>
      <header className={styles.projectHeader} data-enter>
        {category && <p className="eyebrow">{category.label}</p>}
        <h1 className="page-title">{project.title}</h1>
      </header>
      {project.photos[0] && (
        <figure className={styles.projectCover}>
          <EditorialImage src={project.photos[0].url} alt={project.title} priority sizes="(min-width: 1536px) 940px, 94vw" />
        </figure>
      )}
      {project.description && <ProjectDescription key={project.id} text={project.description} />}
      {project.photos.length > 1 && (
        <section className={styles.additionalPhotos} aria-labelledby="titlu-fotografii">
                    <ProjectGallery key={project.id} photos={project.photos.slice(1)} title={project.title} />
        </section>
      )}
      {project.videoUrl && (
        <section className={styles.film} aria-labelledby="titlu-film">
          <h2 id="titlu-film">Filmul proiectului</h2>
          <video controls playsInline preload="none" poster={project.photos[0]?.url} aria-labelledby="titlu-film">
            <source src={project.videoUrl} />
          </video>
        </section>
      )}
      {suggestions.length > 0 && (
        <section className={styles.related} aria-labelledby="titlu-alte-proiecte">
          <h2 id="titlu-alte-proiecte">Alte proiecte din portofoliu</h2>
          <ul className={styles.relatedGrid}>
            {suggestions.map((item) => (
              <li key={item.id}>
                <Link className={styles.relatedLink} href={`/portofoliu/${item.id}`}>
                  <div className={styles.entryImage}>
                    {item.photos[0] ? <EditorialImage src={item.photos[0].url} alt=""
                      sizes="(max-width: 600px) 90vw, (max-width: 1000px) 44vw, 380px" /> : <span>Film de proiect</span>}
                  </div>
                  <p className="eyebrow">{portfolioCategories.find((category) => category.id === item.category)?.label}</p>
                  <h3>{item.title} <span aria-hidden="true">↗</span></h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <aside className={styles.inquiry}>
        <h2>Discută cu atelierul</h2>
        <Link href="/solicita-oferta" className="btn dark">Solicită o ofertă</Link>
      </aside>
    </main>
  );
}
