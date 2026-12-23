import { getProduct } from "@/lib/products";
import { coverSlide, ingredientsSlide } from "@/lib/social";

// /social/rose-34/cover and /social/rose-34/ingredients: a soap's two slides
// for an instagram and facebook post, as jpegs
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; slide: string }> },
) {
  const { slug, slide } = await params;
  const product = await getProduct(slug);
  if (!product) {
    return new Response("No soap by that name", { status: 404 });
  }
  if (slide === "cover") return coverSlide(product);
  if (slide === "ingredients") return ingredientsSlide(product);
  return new Response("Slides are cover and ingredients", { status: 404 });
}
