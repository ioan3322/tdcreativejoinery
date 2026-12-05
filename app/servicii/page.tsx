import Link from "next/link";
import EditorialImage from "@/components/EditorialImage";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import { portfolioCategories } from "@/lib/portfolio";
import { pageMetadata } from "@/lib/seo";
import styles from "./services.module.css";

export const metadata = pageMetadata("Servicii de mobilier la comandă", "Proiectare, producție și montaj pentru mobilier la comandă în locuințe și spații comerciale.", "/servicii");

const descriptions: Record<(typeof portfolioCategories)[number]["id"], string> = {
  bucatarii: "Fronturi, insule și depozitare în jurul modului în care gătești.",
  dormitoare: "Mobilier integrat și piese adaptate dimensiunilor camerei.",
  livinguri: "Biblioteci, comode și depozitare pentru zona de zi.",
  "spatii-comerciale": "Mobilier la comandă pentru magazine și birouri.",
  bai: "Mobilier adaptat spațiului disponibil și obiectelor de zi cu zi.",
  holuri: "Depozitare pentru încălțăminte, haine și obiectele de la intrare.",
  dressinguri: "Compartimentare după spațiu și felul în care îți organizezi hainele.",
};

export const dynamic = "force-dynamic";

export default async function Services() {
  const portfolio = await getPortfolioProjects({ onlyPhotographed: true });
  const kitchenPhoto = portfolio?.find((project) => project.category === "bucatarii" && project.photos.length)?.photos[0];
  return (
    <main className="container page-space">
      <header className={styles.intro} data-enter>
        <h1 className="page-title">Mobilier<br /> la comandă</h1>
        <div>
          <p className="body-lead">Proiectăm, producem și montăm mobilier pentru locuințe și spații comerciale. Discutăm întâi dimensiunile, utilizarea și finisajele potrivite fiecărui spațiu.</p>
          <Link href="/solicita-oferta" className="btn dark">Solicită o ofertă</Link>
        </div>
      </header>
      <ul className={styles.grid} aria-label="Tipuri de mobilier">
        {portfolioCategories.map(({ id, label }) => (
          <li key={id} className={id === "bucatarii" ? styles.featured : undefined}>
            <Link className={styles.tile} href={{ pathname: "/portofoliu", query: { categorie: id }, hash: "galerie" }}
              aria-labelledby={`serviciu-${id} proiecte-${id}`} aria-describedby={`descriere-${id}`}>
              {id === "bucatarii" && kitchenPhoto && (
                <EditorialImage className={styles.photo} src={kitchenPhoto.url} alt="" sizes="(max-width: 760px) 90vw, (max-width: 1050px) 640px, 36vw" />
              )}
              <div>
                <h2 id={`serviciu-${id}`}>{label}</h2>
                <p id={`descriere-${id}`}>{descriptions[id]}</p>
              </div>
              <span className={styles.action} id={`proiecte-${id}`}>Vezi proiecte <span aria-hidden="true">↗</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
