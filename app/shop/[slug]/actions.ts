"use server";

import { getProduct } from "@/lib/products";
import { site } from "@/lib/site";
import { getSupabaseAdmin } from "@/lib/supabase";

export interface ReviewState {
  status: "idle" | "sent" | "error";
  message?: string;
  // sent back on an error so the form keeps what was typed
  fields?: Record<string, string>;
}

function field(formData: FormData, name: string, max: number) {
  return String(formData.get(name) ?? "").trim().slice(0, max);
}

// whether an order for this bar was placed with this email
async function boughtIt(
  supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  email: string,
  slug: string,
) {
  const { data, error } = await supabase
    .from("orders")
    .select("id")
    // ilike only to ignore capitals, so its wildcards are escaped
    .ilike("email", email.replace(/[\\%_]/g, "\\$&"))
    .contains("items", JSON.stringify([{ slug }]))
    .limit(1);
  if (error) {
    console.error("couldn't check the review against orders:", error.message);
    return false;
  }
  return data.length > 0;
}

// saves a review to the supabase reviews table. it shows on the site once
// someone ticks approved. the email is only used to look for an order, and
// isn't kept
export async function sendReview(
  _previous: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  // a hidden field people never see. bots fill it in
  if (field(formData, "website", 200)) {
    return { status: "sent" };
  }

  const fields = {
    name: field(formData, "name", 60),
    email: field(formData, "email", 320),
    body: field(formData, "body", 2000),
  };
  const fail = (message: string): ReviewState => ({ status: "error", message, fields });

  const rating = Number(field(formData, "rating", 2));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return fail("Please choose a star rating.");
  }
  if (!fields.name || !fields.body) {
    return fail("Please add your name and a few words about the bar.");
  }
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    return fail("That email address doesn’t look right.");
  }

  const broken = `Your review didn’t send. Please try again, or email us at ${site.email}.`;
  const supabase = getSupabaseAdmin();
  if (!supabase) return fail(broken);

  try {
    const product = await getProduct(field(formData, "slug", 200));
    if (!product) return fail(broken);

    const { error } = await supabase.from("reviews").insert({
      product_slug: product.slug,
      name: fields.name,
      rating,
      body: fields.body,
      verified: fields.email ? await boughtIt(supabase, fields.email, product.slug) : false,
    });
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("couldn't save review:", error);
    return fail(broken);
  }

  return { status: "sent" };
}
