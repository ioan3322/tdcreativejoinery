import { getSupabaseServerClient, hasSupabaseServerConfig } from "@/lib/supabase/server";
import type { PortfolioProject } from "@/lib/portfolio";

export const portfolioBucket = "portofoliu";

export async function getPortfolioProjects({ limit, onlyPhotographed = false }: { limit?: number; onlyPhotographed?: boolean } = {}): Promise<PortfolioProject[] | null> {
  if (!hasSupabaseServerConfig()) return null;

  const supabase = getSupabaseServerClient();
  const query = supabase.from("portfolio_projects")
    .select("id,title,category,description,image_paths,video_path,example_image_url,updated_at")
    .order("created_at", { ascending: false }).order("id");
  if (onlyPhotographed) query.is("example_image_url", null);
  if (limit !== undefined) query.limit(limit);
  const result = await query;
  let rows: { id: string; title: string; category: string; description: string; image_paths: string[]; video_path?: string | null; example_image_url: string | null; updated_at: string }[];
  let hasVideoColumn = true;
  if (result.error) {
    if (!["42703", "PGRST204"].includes(result.error.code ?? "")) {
      console.error("Portfolio read failed:", result.error.code);
      return null;
    }
    hasVideoColumn = false;
    let fallback = supabase.from("portfolio_projects")
      .select("id,title,category,description,image_paths,example_image_url,updated_at")
      .order("created_at", { ascending: false }).order("id");
    if (onlyPhotographed) fallback = fallback.is("example_image_url", null);
    if (limit !== undefined) fallback = fallback.limit(limit);
    const fallbackResult = await fallback;
    if (fallbackResult.error) {
      console.error("Portfolio read failed:", fallbackResult.error.code);
      return null;
    }
    rows = (fallbackResult.data ?? []) as unknown as typeof rows;
  } else {
    rows = (result.data ?? []) as unknown as typeof rows;
  }

  const bucket = supabase.storage.from(portfolioBucket);
  return rows.map((row) => {
    const { image_paths, example_image_url, ...project } = row;
    const videoPath = hasVideoColumn ? row.video_path ?? null : null;
    return {
    ...project,
    exampleImage: example_image_url,
    photos: (image_paths as string[]).map((path) => ({ path, url: bucket.getPublicUrl(path).data.publicUrl })),
    videoPath,
    videoUrl: videoPath ? bucket.getPublicUrl(videoPath).data.publicUrl : null,
  };
  });
}
