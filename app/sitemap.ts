import type { MetadataRoute } from "next";
import { getPortfolioProjects } from "@/lib/portfolio-server";
import { getCatalogProducts } from "@/lib/catalog";
import { productPath, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, portfolio] = await Promise.all([getCatalogProducts(), getPortfolioProjects()]);
  const paths = ["/", "/magazin", "/portofoliu", "/servicii", "/despre-noi", "/contact", "/solicita-oferta"];
  const projectPaths = (portfolio ?? []).filter((project) => project.photos.length || project.videoUrl)
    .map((project) => "/portofoliu/" + project.id);
  return [...paths, ...products.map((product) => productPath(product.id)), ...projectPaths]
    .map((path) => ({ url: `${siteUrl}${path}` }));
}
