"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number | string | null;
  image_url: string;
  description: string;
  tag: string | null;
};

export default function AdminProductList({ products }: { products: AdminProduct[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  async function update(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setSavingId(id); setError("");
    try {
      const response = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, { method: "PATCH", body: formData });
      const result = await response.json() as { error?: string };
      if (!response.ok) setError(result.error ?? "Produsul nu a putut fi actualizat.");
      else {
        setEditingId(null);
        router.refresh();
      }
    } catch {
      setError("Produsul nu a putut fi actualizat. Încearcă din nou.");
    } finally {
      setSavingId(null);
    }
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`Ștergi definitiv produsul „${name}” și imaginea lui?`)) return;
    setSavingId(id); setError("");
    try {
      const response = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const result = await response.json() as { error?: string };
      if (!response.ok) setError(result.error ?? "Produsul nu a putut fi șters.");
      else router.refresh();
    } catch {
      setError("Produsul nu a putut fi șters. Încearcă din nou.");
    } finally {
      setSavingId(null);
    }
  }

  return <section style={{ marginTop: 70 }}><p className="eyebrow">Catalog existent</p><h2>Produse adăugate ({products.length})</h2>{error && <p role="alert" style={{ color: "#a33d2f" }}>{error}</p>}{products.length === 0 ? <p style={{ color: "var(--muted)" }}>Nu există produse adăugate încă.</p> : <div style={{ display: "grid", gap: 20 }}>{products.map((product) => editingId === product.id ? <form method="post" key={product.id} onSubmit={(event) => update(event, product.id)} style={{ display: "grid", gap: 12, border: "1px solid var(--line)", padding: 20 }}><h3 style={{ margin: 0 }}>Editează {product.name}</h3><input name="name" required defaultValue={product.name} /><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={product.slug} /><input name="category" required defaultValue={product.category} /><input name="price" type="number" min="0" step="0.01" defaultValue={product.price ?? ""} /><input name="tag" defaultValue={product.tag ?? ""} /><textarea name="description" required minLength={10} rows={5} defaultValue={product.description} /><input name="image" type="file" accept="image/jpeg,image/png,image/webp" /><div style={{ display: "flex", gap: 10 }}><button className="btn dark" disabled={savingId !== null}>{savingId === product.id ? "Se salvează..." : "Salvează"}</button><button type="button" className="btn" onClick={() => setEditingId(null)}>Anulează</button></div></form> : <article key={product.id} style={{ display: "grid", gridTemplateColumns: "120px 1fr auto", gap: 18, alignItems: "center", border: "1px solid var(--line)", padding: 14 }}><img src={product.image_url} alt={product.name} style={{ width: 120, height: 100, objectFit: "cover" }} /><div><h3 style={{ margin: 0 }}>{product.name}</h3><p style={{ margin: "6px 0", color: "var(--muted)" }}>{product.category} · {product.price === null ? "La ofertă" : `${product.price} RON`}</p><p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>{product.description}</p></div><div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><button className="btn" onClick={() => setEditingId(product.id)}>Editează</button><button className="btn" disabled={savingId !== null} onClick={() => remove(product.id, product.name)}>Șterge produsul</button></div></article>)}</div>}</section>;
}
