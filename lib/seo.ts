import type { Metadata } from "next";
import { projects } from "@/lib/data";

export const siteName = "TD Creative Joinery";
export const siteUrl = "https://tdcreativejoinery.ro";
export const homeTitle = "Mobilier la comandă | TD Creative Joinery";
export const homeDescription = "TD Creative Joinery proiectează și realizează mobilier la comandă pentru bucătărie, living și dressing, cu dimensiuni și finisaje adaptate spațiului tău.";

export function pageMetadata(title: string, description: string, path: string, image = projects[0].image): Metadata {
  const shareTitle = `${title} | ${siteName}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ro_RO",
      siteName,
      url: path,
      title: shareTitle,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [image] },
  };
}

export function productPath(slug: string) {
  return `/magazin/${encodeURIComponent(slug)}`;
}
