import type { Product } from "@/lib/products";
import { averageRating, type Review } from "@/lib/reviews";
import { hasScent, shippingCost, site, siteUrl, wasPrice } from "@/lib/site";

// what search engines read about the shop: schema.org data for the pages, and
// the names used in titles and the google merchant feed

// photos are stored as /public paths, and outside readers need the whole url
export function absolute(path: string) {
  return new URL(path, siteUrl()).href;
}

// "Lilac Handmade Soap #44", so a result says what it is
export function searchTitle(product: Product) {
  return `${product.name} Handmade Soap #${product.number}`;
}

const country = site.shipping.countries;
const currency = site.currency.toUpperCase();

// all sales are final (a wrong item is put right, see /shipping-returns)
const returnPolicy = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: country,
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  merchantReturnLink: `${siteUrl()}/shipping-returns`,
};

function days({ min, max }: { min: number; max: number }) {
  return { "@type": "QuantitativeValue", minValue: min, maxValue: max, unitCode: "DAY" };
}

export function storeSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OnlineStore",
        "@id": `${siteUrl()}/#store`,
        name: site.legalName,
        alternateName: "Ochar",
        url: siteUrl(),
        logo: absolute("/apple-icon.png"),
        description: site.description,
        slogan: site.motto,
        email: site.email,
        // the city only. the street address stays off the website
        address: {
          "@type": "PostalAddress",
          addressLocality: site.location.split(", ")[0],
          addressRegion: site.location.split(", ")[1],
          addressCountry: "US",
        },
        sameAs: [site.facebook, site.instagram].filter(Boolean),
        hasMerchantReturnPolicy: returnPolicy,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl()}/#website`,
        name: site.legalName,
        alternateName: ["Ochar", "ocharsoap.co"],
        url: siteUrl(),
        publisher: { "@id": `${siteUrl()}/#store` },
      },
    ],
  };
}

export function productSchema(product: Product, photos: string[], reviews: Review[] | null) {
  const url = `${siteUrl()}/shop/${product.slug}`;
  const { handlingDays, transitDays } = site.shipping;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: searchTitle(product),
    description: product.summary,
    sku: product.number,
    url,
    category: "Bar Soap",
    image: photos.length ? photos.map(absolute) : undefined,
    brand: { "@type": "Brand", name: site.legalName },
    weight: product.weight
      ? { "@type": "QuantitativeValue", value: product.weight, unitCode: "GRM" }
      : undefined,
    additionalProperty: [
      { "@type": "PropertyValue", name: "Ingredients", value: product.ingredients.join(", ") },
      { "@type": "PropertyValue", name: "Scent", value: hasScent(product.ingredients) ? "Scented" : "No added scent" },
    ],
    aggregateRating: reviews?.length
      ? {
          "@type": "AggregateRating",
          ratingValue: averageRating(reviews).toFixed(1),
          reviewCount: reviews.length,
        }
      : undefined,
    offers: {
      "@type": "Offer",
      price: product.price.toFixed(2),
      priceCurrency: currency,
      // lets google show the old price crossed out too
      ...(wasPrice(product.price) && {
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          priceType: "https://schema.org/StrikethroughPrice",
          price: wasPrice(product.price)!.toFixed(2),
          priceCurrency: currency,
        },
      }),
      availability: product.in_stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      url,
      seller: { "@id": `${siteUrl()}/#store`, "@type": "OnlineStore", name: site.legalName },
      // the cost of shipping one bar. schema.org can't say "free from four"
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: shippingCost(1).toFixed(2), currency },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: country },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: days(handlingDays),
          transitTime: days(transitDays),
        },
      },
      hasMerchantReturnPolicy: returnPolicy,
    },
  };
}
