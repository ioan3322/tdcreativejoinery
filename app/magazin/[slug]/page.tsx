import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { formatPrice } from "@/lib/data";
import { getCatalogProduct } from "@/lib/catalog";
import { pageMetadata, productPath, siteName, siteUrl } from "@/lib/seo";
import AddToCartButton from "@/components/AddToCartButton";
import JsonLd from "@/components/JsonLd";

export const dynamic = "force-dynamic";

type ProductPageProps = { params: Promise<{ slug: string }> };
const getProduct = cache(async (slug: string) => {
  const product = await getCatalogProduct(slug);
  if (!product) notFound();
  return product;
});

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  const description = product.description.replace(/\s+/g, " ").trim();
  const summary = description.length > 160 ? `${description.slice(0, 159).trimEnd()}…` : description;
  return pageMetadata(product.name, summary, productPath(product.id), product.image);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  const path = productPath(product.id);
  const url = `${siteUrl}${path}`;
  const breadcrumbs = [
    { name: "Acasă", path: "/" },
    { name: "Magazin", path: "/magazin" },
    { name: product.name, path },
  ];

  return (
    <main className="container" style={{ padding: "80px 0" }}>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbs.map((crumb, index) => ({
              "@type": "ListItem", position: index + 1, name: crumb.name, item: `${siteUrl}${crumb.path}`,
            })),
          },
          {
            "@type": "Product",
            "@id": `${url}#product`,
            url,
            name: product.name,
            description: product.description,
            image: [product.image],
            category: product.category,
            brand: { "@type": "Brand", name: siteName },
            ...(product.price !== null && Number.isFinite(product.price) && product.price > 0
              ? { offers: { "@type": "Offer", url, price: product.price, priceCurrency: "RON" } }
              : {}),
          },
        ],
      }} />
      <nav aria-label="Fir de navigare" className="eyebrow">
        <Link href="/">Acasă</Link> <span aria-hidden="true">/</span>{" "}
        <Link href="/magazin">Magazin</Link> <span aria-hidden="true">/</span>{" "}
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="product-detail">
        <div className="image-hover" style={{ background: "#e8e2d9" }}>
          <img src={product.image} alt={product.name} fetchPriority="high" style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover" }} />
        </div>
        <div style={{ alignSelf: "center" }}>
          <p className="eyebrow">{product.category}</p>
          <h1 style={{ fontSize: "clamp(2.8rem, 6vw, 5rem)", lineHeight: 1.05 }}>{product.name}</h1>
          <p style={{ color: "#6e675e", lineHeight: 1.8 }}>{product.description}</p>
          {product.price !== null ? (
            <>
              <strong style={{ display: "block", fontSize: 22, margin: "28px 0" }}>{formatPrice(product.price)}</strong>
              <AddToCartButton product={product} />
            </>
          ) : (
            <>
              <p style={{ color: "#936c4d", margin: "28px 0" }}>Prețul se stabilește în funcție de proiect.</p>
              <Link className="btn dark" href="/solicita-oferta">Solicită o ofertă</Link>
            </>
          )}
          <div className="line" style={{ marginTop: 36, paddingTop: 20, color: "#6e675e", fontSize: 13 }}>
            Dimensiuni și finisaje personalizabile. Livrarea se confirmă după evaluarea comenzii.
          </div>
        </div>
      </div>
    </main>
  );
}
