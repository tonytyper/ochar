import { getProducts } from "@/lib/products";
import { absolute } from "@/lib/schema";
import { formatPrice, hasScent, site, siteUrl, wasPrice } from "@/lib/site";

// /social/soaps.json: the soaps that can be bought today, with everything a
// post needs: words, ingredients and the slide addresses. it only holds what
// the shop pages already show
export const revalidate = 300;

export async function GET() {
  const products = await getProducts();
  const base = siteUrl();

  const soaps = products
    .filter((product) => product.in_stock)
    .map((product) => ({
      slug: product.slug,
      title: product.title,
      name: product.name,
      number: product.number,
      summary: product.summary,
      ingredients: product.ingredients,
      scented: hasScent(product.ingredients),
      beeswax: product.ingredients.some((item) => /beeswax/i.test(item)),
      price: formatPrice(product.price),
      was: wasPrice(product.price) ? formatPrice(wasPrice(product.price)!) : null,
      page: `${base}/shop/${product.slug}`,
      photo: product.image ? absolute(product.image) : null,
      slides: {
        cover: `${base}/social/${product.slug}/cover`,
        ingredients: `${base}/social/${product.slug}/ingredients`,
      },
    }));

  return Response.json({
    shop: site.legalName,
    freeShippingFrom: site.shipping.freeFrom,
    clubPercent: site.club.percent,
    familySlide: `${base}/social/family`,
    soaps,
  });
}
