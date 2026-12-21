import { getSupabaseServerClient, hasSupabaseServerConfig } from "@/lib/supabase/server";
import { portfolioBucket } from "@/lib/portfolio-server";

// Home background photos live in the portfolio bucket under this folder; file names start with a sort key.
export const heroFolder = "fundal";
export const maxHeroPhotos = 8;
export type HeroPhoto = { path: string; url: string };

export async function getHeroPhotos(): Promise<HeroPhoto[] | null> {
  if (!hasSupabaseServerConfig()) return null;
  const bucket = getSupabaseServerClient().storage.from(portfolioBucket);
  const { data, error } = await bucket.list(heroFolder, { limit: 100, sortBy: { column: "name", order: "asc" } });
  if (error) {
    console.error("Hero photo list failed:", error.name);
    return null;
  }
  return data.filter((file) => file.name.endsWith(".jpg")).map((file) => {
    const path = `${heroFolder}/${file.name}`;
    return { path, url: bucket.getPublicUrl(path).data.publicUrl };
  });
}
