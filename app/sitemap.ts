import type { MetadataRoute } from "next";
import { getCatalogProducts } from "@/lib/catalog";
import { productPath, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getCatalogProducts();
  const paths = ["/", "/magazin", "/portofoliu", "/despre-noi", "/contact", "/solicita-oferta"];
  return [...paths, ...products.map((product) => productPath(product.id))]
    .map((path) => ({ url: `${siteUrl}${path}` }));
}
