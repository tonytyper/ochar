import { clubOpen } from "@/lib/club";
import { getProducts, type Product } from "@/lib/products";
import {
  formatPrice,
  hasScent,
  inWords,
  ounces,
  shippingSentence,
  site,
  siteUrl,
  STATUSES,
  usOnly,
  wasPrice,
} from "@/lib/site";

// /llms.txt: a plain summary of the shop for ai assistants (llmstxt.org).
// anyone can open it, so it only says what the pages say. built from the live
// catalog, so prices and stock can't go stale
export const dynamic = "force-static";
export const revalidate = 300;

function soapLine(product: Product, base: string) {
  const facts = [
    formatPrice(product.price) +
      (wasPrice(product.price) ? ` (was ${formatPrice(wasPrice(product.price)!)})` : ""),
    product.weight ? ounces(product.weight) : `about ${site.barWeight}`,
    hasScent(product.ingredients) ? "scented" : "no added scent",
    ...(product.ingredients.some((item) => /beeswax/i.test(item)) ? ["contains beeswax"] : []),
  ];
  return `- [${product.title}](${base}/shop/${product.slug}): ${product.summary} ${facts.join(", ")}.`;
}

export async function GET() {
  const products = await getProducts();
  const base = siteUrl();

  // a bar marked for sale with none left counts as out of stock
  const shelf = (product: Product) =>
    product.status === "for-sale" && !product.in_stock ? "out-of-stock" : product.status;

  const soaps = STATUSES.flatMap(({ status, title, blurb }) => {
    const bars = products.filter((product) => shelf(product) === status);
    return bars.length
      ? [`## Soaps: ${title}`, blurb, bars.map((bar) => soapLine(bar, base)).join("\n")]
      : [];
  });

  const text = [
    `# ${site.legalName}`,
    `> Homemade cold process bar soap, made in small batches by a family in ${site.location}, and sold online at ${base}.`,
    `"Ochar" (օճառ) is the Armenian word for soap. ${site.family[0].toUpperCase() + site.family.slice(1)} make, cut, box and label every bar at home. The oils are all-natural: olive, coconut and castor oil, and shea butter. Bars cure for ${inWords(site.cureWeeks)} weeks before they are sold. Every bar has a number, and its full ingredients are on its page.`,
    "## Ordering",
    [
      `- ${shippingSentence()}`,
      `- Ships to ${usOnly ? "the United States only" : "the countries offered at checkout"}, by USPS Ground Advantage with tracking.`,
      `- Sent within ${site.shipping.processingDays}, then ${site.shipping.transitDays.min} to ${site.shipping.transitDays.max} business days in the mail.`,
      "- No minimum order. Any mix of soaps counts toward free shipping.",
      `- All sales are final, except when the wrong item is sent and reported within ${site.shipping.claimDays} days of delivery.`,
      ...(clubOpen()
        ? [`- [${site.club.name}](${base}/club): ${site.club.percent}% off one order, with a code sent by email. One per person.`]
        : []),
    ].join("\n"),
    ...soaps,
    "## More Information",
    [
      `- [Shop](${base}/shop): every soap, with filters for scented and unscented`,
      `- [Our story](${base}/about): the family and how the soap is made`,
      `- [Ingredients](${base}/ingredients): what goes into the bars, and why`,
      `- [FAQ](${base}/faq): shipping, skin, storage and care`,
      `- [Shipping and returns](${base}/shipping-returns): the full policy`,
      `- [Contact](${base}/contact): or email ${site.email}`,
    ].join("\n"),
  ].join("\n\n");

  return new Response(text + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
