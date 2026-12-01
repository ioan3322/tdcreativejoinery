import Link from "next/link";
import EditorialImage from "@/components/EditorialImage";
import ProductCard from "@/components/ProductCard";
import { getCatalogProducts } from "@/lib/catalog";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import { projects } from "@/lib/data";
import styles from "./shop.module.css";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Magazin de mobilier la comandă", "Explorează catalogul TD Creative Joinery. Descoperă mobilier cu dimensiuni și finisaje adaptate spațiului tău și cere o ofertă pentru proiectul ales.", "/magazin");

export const dynamic = "force-dynamic";

export default async function Shop({ searchParams }: { searchParams: Promise<{ categorie?: string | string[] }> }) {
  const { categorie } = await searchParams;
  const [products, portfolio] = await Promise.all([getCatalogProducts(), getPortfolioProjects({ limit: 1, onlyPhotographed: true })]);
  const categoryCounts = new Map<string, number>();
  for (const product of products) {
    categoryCounts.set(product.category, (categoryCounts.get(product.category) ?? 0) + 1);
  }
  const filters = [...categoryCounts].sort(([first], [second]) => first.localeCompare(second, "ro"));
  const selected = typeof categorie === "string" && categoryCounts.has(categorie) ? categorie : undefined;
  const visibleProducts = selected ? products.filter((product) => product.category === selected) : products;
  const cover = portfolio?.[0];
  const coverImage = cover?.photos[0]?.url ?? projects[0].image;

  return (
    <main>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <div>
            <p className={styles.kicker}>Colecția TD</p>
            <h1>Magazin de <em>mobilier.</em></h1>
            <p>Mobilier realizat la comandă, cu finisaje și dimensiuni adaptate spațiului tău.</p>
            <a href="#catalog" className={styles.heroLink}>Explorează catalogul <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <EditorialImage className={styles.heroImage} src={coverImage} alt={cover?.title ?? "Mobilier realizat la comandă"} priority sizes="(max-width: 760px) 100vw, 50vw" />
        {cover && <span className={styles.heroCaption}>Proiect realizat · {cover.title}</span>}
      </header>

      <section id="catalog" className={`container ${styles.catalog}`} aria-labelledby="titlu-catalog">
        {filters.length > 0 && (
          <nav aria-label="Categorii de produse" className={styles.filters}>
            <p className={styles.filterTitle}>Categorii</p>
            <Link href="/magazin#catalog" aria-current={selected === undefined ? "page" : undefined}>
              <span>Toate produsele</span><span>{products.length}</span>
            </Link>
            {filters.map(([category, count]) => (
              <Link key={category} href={{ pathname: "/magazin", query: { categorie: category }, hash: "catalog" }}
                aria-current={category === selected ? "page" : undefined}>
                <span>{category}</span><span>{count}</span>
              </Link>
            ))}
          </nav>
        )}

        <div className={styles.results}>
          <div className={styles.resultsHeader}>
            <h2 id="titlu-catalog">{selected ?? "Toate produsele"}</h2>
            <p>{visibleProducts.length === 1 ? "1 produs" : `${visibleProducts.length} produse`}</p>
          </div>
          {visibleProducts.length === 0 ? (
            <div className={styles.empty}>
              <p>Momentan nu sunt produse disponibile în catalog.</p>
              <Link href="/solicita-oferta" className="btn dark">Solicită o ofertă</Link>
            </div>
          ) : (
            <ul className={styles.grid}>
              {visibleProducts.map((product) => (
                <li key={product.id}><ProductCard product={product} catalog /></li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
