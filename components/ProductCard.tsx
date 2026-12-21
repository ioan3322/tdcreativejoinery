"use client";

import Link from "next/link";
import AddToCartButton from "./AddToCartButton";
import { useCart } from "@/lib/store";
import { formatPrice, type Product } from "@/lib/data";

export default function ProductCard({ product, catalog = false }: { product: Product; catalog?: boolean }) {
  const add = useCart((state) => state.add);
  if (catalog) {
    const href = `/magazin/${product.id}`;
    return (
      <article className="catalog-card">
        <Link href={href} className="catalog-card-image" tabIndex={-1} aria-hidden="true">
          <img src={product.image} alt="" loading="lazy" decoding="async" />
        </Link>
        <div className="catalog-card-body">
          <p className="catalog-card-category">{product.category}</p>
          <h3><Link href={href}>{product.name}</Link></h3>
          <div className="catalog-card-actions">
            {product.price === null ? (
              <>
                <span>La ofertă</span>
                <Link href={href} className="catalog-card-details">Vezi detalii</Link>
              </>
            ) : (
              <>
                <strong>{formatPrice(product.price)}</strong>
                <AddToCartButton product={product} />
              </>
            )}
          </div>
        </div>
      </article>
    );
  }
  return <article className="product-card"><Link href={`/magazin/${product.id}`}><div className="product-card-image" style={{ aspectRatio: "1 / 1", background: "var(--mist)" }}><img src={product.image} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div></Link><div style={{ paddingTop: 14 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><div><p style={{ margin: 0, fontSize: "var(--fs-body)" }}>{product.name}</p><p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: "var(--fs-small)" }}>{product.category}</p></div>{product.price !== null ? <strong style={{ fontSize: "var(--fs-small)" }}>{formatPrice(product.price)}</strong> : <span style={{ color: "var(--oak-ink)", fontSize: "var(--fs-small)" }}>La ofertă</span>}</div>{product.price !== null && <button onClick={() => add(product)} style={{ marginTop: 14, background: "none", border: 0, borderBottom: "1px solid var(--oak-ink)", padding: "0 0 4px", color: "var(--oak-ink)", cursor: "pointer", fontSize: "var(--fs-small)", textTransform: "uppercase", letterSpacing: ".1em" }}>Adaugă în coș</button>}</div></article>;
}
