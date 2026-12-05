import Link from "next/link";
import EditorialImage from "@/components/EditorialImage";
import Reveal from "@/components/Reveal";
import { projects } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import styles from "./about.module.css";

export const metadata = pageMetadata("Despre atelierul de mobilier", "Află cum proiectează și realizează TD Creative Joinery mobilier personalizat, de la alegerea materialelor și a finisajelor până la piesa finală.", "/despre-noi");

const steps = [
  { title: "Măsurăm", text: "Înțelegem camera, circulația și lucrurile care au nevoie de un loc al lor." },
  { title: "Desenăm", text: "Fixăm proporțiile și discutăm materialele, finisajele și fiecare detaliu." },
  { title: "Montăm", text: "Realizăm piesele, potrivim finisajele și le montăm în spațiul lor." },
];

export const dynamic = "force-dynamic";

export default async function About() {
  const portfolio = await getPortfolioProjects({ limit: 6, onlyPhotographed: true });
  const featured = portfolio?.[0];
  const film = portfolio?.find((project) => project.videoUrl);
  return (
    <main className="container page-space">
      <section className={styles.intro}>
        <div data-enter>
          <p className="eyebrow">Despre atelier</p>
          <h1 className="page-title">Atelierul, de la schiță la montaj</h1>
          <p className="body-lead">TD Creative Joinery proiectează și realizează mobilier personalizat pentru locuințe și spații comerciale. Lucrăm cu lemn, furnir și finisaje alese în funcție de felul în care va fi folosită fiecare piesă.</p>
          <Link className="text-link" href="/portofoliu">Explorează portofoliul <span aria-hidden="true">→</span></Link>
        </div>
        <figure className={styles.image}>
          <EditorialImage src={featured?.photos[0]?.url ?? projects[2].image} alt={featured?.title ?? "Detaliu de interior și mobilier"} priority sizes="(max-width: 760px) 94vw, 46vw" />
          <figcaption>{featured?.title ?? "Imagine de inspirație"}</figcaption>
        </figure>
      </section>

      {film?.videoUrl && (
        <section className={styles.film} aria-labelledby="film-title">
          <div>
            <p className="eyebrow">Dintr-un proiect recent</p>
            <h2 id="film-title">Lucrurile bune se văd <em>de aproape.</em></h2>
            <p>Un cadru real din proiectul „{film.title}”.</p>
          </div>
          <video controls playsInline preload="none" poster={film.photos[0]?.url} aria-label={`Film de prezentare — ${film.title}`}><source src={film.videoUrl} /></video>
        </section>
      )}

      <section className={styles.process}>
        <Reveal>
          <h2>Cum lucrăm</h2>
          <ol>
            {steps.map((step, index) => <li key={step.title}><span>0{index + 1} / 03</span><h3>{step.title}</h3><p>{step.text}</p></li>)}
          </ol>
          <Link className="btn dark" href="/solicita-oferta">Discută proiectul <span aria-hidden="true">↗</span></Link>
        </Reveal>
      </section>
    </main>
  );
}
