import { getProducts } from "@/lib/products";
import { familySlide } from "@/lib/social";
import { site } from "@/lib/site";

// /social/family: the last slide of every post, with today's price
export async function GET() {
  const products = await getProducts();
  const forSale = products.filter((product) => product.in_stock);
  const price = Math.min(...(forSale.length ? forSale : products).map((product) => product.price));
  return familySlide({ price, freeFrom: site.shipping.freeFrom });
}
