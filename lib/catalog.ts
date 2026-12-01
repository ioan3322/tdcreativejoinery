import { getSupabaseServerClient, hasSupabaseServerConfig } from "@/lib/supabase/server";
import type { Product } from "@/lib/data";

const productFields = "slug,name,category,price,image_url,description,tag";

type ProductRow = {
  slug: string;
  name: string;
  category: string;
  price: number | string | null;
  image_url: string;
  description: string;
  tag: string | null;
};

function toProduct(product: ProductRow): Product {
  return {
    id: product.slug,
    name: product.name,
    category: product.category,
    price: product.price === null ? null : Number(product.price),
    image: product.image_url,
    description: product.description,
    tag: product.tag ?? undefined,
  };
}

export async function getCatalogProducts(limit?: number): Promise<Product[]> {
  if (!hasSupabaseServerConfig()) return [];
  const query = getSupabaseServerClient().from("products").select(productFields).order("created_at", { ascending: false });
  const { data, error } = await (limit === undefined ? query : query.limit(limit));
  if (error) {
    console.error("Supabase product catalog read failed:", error.code);
    return [];
  }
  return (data as ProductRow[]).map(toProduct);
}

export async function getCatalogProduct(slug: string): Promise<Product | null> {
  if (!hasSupabaseServerConfig()) return null;

  const { data, error } = await getSupabaseServerClient().from("products").select(productFields).eq("slug", slug).maybeSingle();
  if (error) {
    console.error("Supabase product read failed:", error.code);
    throw new Error("Produsul nu a putut fi încărcat.");
  }
  return data ? toProduct(data as ProductRow) : null;
}
