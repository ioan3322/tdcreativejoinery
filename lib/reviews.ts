import { getSupabaseServerClient, hasSupabaseServerConfig } from "@/lib/supabase/server";

export type Review = { id: string; name: string; order_number: string; rating: number; message: string; status: "approved" | "hidden"; created_at: string };

// Approved reviews for the public site; null when Supabase or the reviews table is unavailable.
export async function getApprovedReviews(limit = 6) {
  if (!hasSupabaseServerConfig()) return null;
  const { data, error } = await getSupabaseServerClient().from("reviews")
    .select("id,name,rating,message,created_at").eq("status", "approved")
    .order("created_at", { ascending: false }).limit(limit);
  if (error) {
    if (error.code !== "PGRST205") console.error("Review list failed:", error.code);
    return null;
  }
  return data as Pick<Review, "id" | "name" | "rating" | "message" | "created_at">[];
}
