import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import styles from "./services.module.css";
import ReviewForm from "@/components/ReviewForm";
import ReviewList from "@/components/ReviewList";
import { getApprovedReviews } from "@/lib/reviews";

export const metadata = pageMetadata("Servicii de mobilier la comandă", "Mobilă la comandă completă, refacere corpuri și fronturi, frezare CNC în MDF și PAL.", "/servicii");

const services = [
  {
    id: "mobila-completa",
    label: "Mobilă la comandă completă",
    description: "Bucătării, dormitoare, livinguri, dressinguri și mobilier pentru spații comerciale, de la primul desen la montaj.",
    includes: ["Măsurători la fața locului", "Proiect și alegerea finisajelor", "Producție în atelier și montaj"],
  },
  {
    id: "refacere-corpuri",
    label: "Refacere corpuri",
    description: "Corpurile uzate sau deteriorate se refac ori se înlocuiesc, iar ce e încă bun rămâne pe loc.",
    includes: ["Corpuri noi pe dimensiunile existente", "Balamale, glisiere și sertare noi", "Demontare și montaj"],
  },
  {
    id: "refacere-fronturi",
    label: "Refacere fronturi",
    description: "Fronturi noi pe corpurile existente, pentru un aspect nou fără să schimbi tot mobilierul.",
    includes: ["Fronturi din MDF sau PAL", "Mânere și balamale noi", "Corpurile rămân neatinse"],
  },
  {
    id: "frezare-cnc",
    label: "Frezare CNC în MDF și PAL",
    description: "Modele, profile și decupaje executate precis pe CNC-ul din atelier.",
    includes: ["Fronturi cu model frezat", "Panouri, grile și decupaje", "După desenul tău sau proiectat de noi"],
  },
];

export const dynamic = "force-dynamic";

export default async function Services() {
  const reviews = await getApprovedReviews(4);
  return (
    <main className="container page-space">
      <header className={styles.intro} data-enter>
        <h1 className="page-title">Mobilier<br /> la comandă</h1>
        <div>
          <p className="body-lead">Proiectăm, producem și montăm mobilier pentru locuințe și spații comerciale. Discutăm întâi dimensiunile, utilizarea și finisajele potrivite fiecărui spațiu.</p>
          <Link href="/solicita-oferta" className="btn dark">Solicită o ofertă</Link>
        </div>
      </header>
      <ul className={styles.grid} aria-label="Servicii">
        {services.map(({ id, label, description, includes }) => (
          <li key={id} className={styles.service}>
            <h2 id={`serviciu-${id}`}>{label}</h2>
            <p>{description}</p>
            <ul className={styles.includes} aria-label={`Ce include: ${label}`}>
              {includes.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <Link className={styles.action} href="/solicita-oferta" aria-describedby={`serviciu-${id}`}>
              Cere ofertă
            </Link>
          </li>
        ))}
      </ul>
      <section id="recenzii" className={styles.reviews} aria-labelledby="titlu-recenzii-clienti">
        <div>
          <h2 id="titlu-recenzii-clienti">Recenzii de la clienți</h2>
          <p>Ai lucrat cu noi? Spune-ne cum a fost. Folosește numărul comenzii primit de la noi, ca să știm că recenzia vine de la un client real.</p>
          {reviews && reviews.length > 0 && <ReviewList reviews={reviews} />}
        </div>
        <ReviewForm />
      </section>
    </main>
  );
}
