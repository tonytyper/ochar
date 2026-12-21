import { getProducts, type Product } from "@/lib/products";
import { absolute, searchTitle } from "@/lib/schema";
import { shippingCost, site, siteUrl } from "@/lib/site";

// /products.xml: the feed google merchant center reads for free listings.
// built from the live catalog, so prices and stock follow supabase
export const dynamic = "force-static";
export const revalidate = 300;

function escape(text: string) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function tag(name: string, value: string) {
  return `      <g:${name}>${escape(value)}</g:${name}>`;
}

const money = (amount: number) => `${amount.toFixed(2)} ${site.currency.toUpperCase()}`;

function item(product: Product, freeFrom: number) {
  const { countries, handlingDays, transitDays } = site.shipping;
  return [
    "    <item>",
    tag("id", product.slug),
    tag("title", searchTitle(product)),
    tag("description", `${product.summary} Handmade cold process bar soap. Ingredients: ${product.ingredients.join(", ")}.`),
    tag("link", `${siteUrl()}/shop/${product.slug}`),
    tag("image_link", absolute(product.image!)),
    ...product.gallery.map((photo) => tag("additional_image_link", absolute(photo))),
    // curing bars can't be bought yet, so they count as out of stock
    tag("availability", product.in_stock ? "in_stock" : "out_of_stock"),
    tag("price", money(product.price)),
    tag("condition", "new"),
    tag("brand", site.legalName),
    // handmade, so there's no barcode
    tag("identifier_exists", "no"),
    // google's own number for bar soap
    tag("google_product_category", "2503"),
    tag("product_type", "Handmade Soap"),
    ...(product.weight ? [tag("product_weight", `${product.weight} g`)] : []),
    ...countries.flatMap((country) => [
      "      <g:shipping>",
      tag("country", country),
      tag("price", money(shippingCost(1))),
      tag("min_handling_time", String(handlingDays.min)),
      tag("max_handling_time", String(handlingDays.max)),
      tag("min_transit_time", String(transitDays.min)),
      tag("max_transit_time", String(transitDays.max)),
      "      </g:shipping>",
      "      <g:free_shipping_threshold>",
      tag("country", country),
      tag("price_threshold", money(freeFrom)),
      "      </g:free_shipping_threshold>",
    ]),
    "    </item>",
  ].join("\n");
}

export async function GET() {
  // google needs a photo of every product
  const products = (await getProducts()).filter((product) => product.image);
  // google counts dollars, not bars. this much always means enough bars
  const freeFrom = site.shipping.freeFrom * Math.max(0, ...products.map((product) => product.price));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escape(site.legalName)}</title>
    <link>${escape(siteUrl())}</link>
    <description>${escape(site.description)}</description>
${products.map((product) => item(product, freeFrom)).join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
