import "server-only";
import { cache } from "react";
import { getSupabase } from "@/lib/supabase";

export interface Review {
  id: string;
  name: string;
  rating: number;
  body: string;
  // the email given with the review matched an order for this bar
  verified: boolean;
  created_at: string;
}

// the approved reviews of one bar, newest first. null when they can't be read
// (no database, no reviews table yet), so the page can leave the section out
export const getReviews = cache(async (slug: string): Promise<Review[] | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("reviews")
    .select("id, name, rating, body, verified, created_at")
    .eq("product_slug", slug)
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .abortSignal(AbortSignal.timeout(8000));

  if (error) {
    console.warn(`reviews query failed: ${error.message}`);
    return null;
  }
  return data as Review[];
});

export function averageRating(reviews: Review[]) {
  if (reviews.length === 0) return 0;
  return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
}
