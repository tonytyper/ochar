// business days to pack an order
const handlingDays = { min: 2, max: 4 };

// the facts about the business that show up around the site. anything marked
// PLACEHOLDER is made up and needs a real answer before launch
export const site = {
  name: "ochar",
  legalName: "Ochar Soap",
  family: "the Tonoyans",
  motto: "Our goal is quality",
  // the banner at the very top, beside the free shipping. empty it once the
  // opening is over
  opening: "Grand opening",
  // the price every bar sold at before, shown crossed out next to a lower
  // one. set it to 0 to stop showing it
  wasPrice: 7.99,
  description:
    "Ochar is the Armenian word for soap. Handmade by the Tonoyan family in Las Vegas with olive, coconut and castor oil and shea butter. Cut and boxed by hand.",
  email: "ocharsoap@gmail.com",
  // the postal address every marketing email must show is not here: it's the
  // MAILING_ADDRESS env var, read in lib/email.ts, so it stays out of the repo
  // the email club: one code per person for a percent off one order
  club: { name: "Ochar Club", percent: 15 },
  // shown in the footer, on the contact page and in the terms
  location: "Las Vegas, Nevada",
  // full urls. leave one empty to hide its link
  facebook: "https://www.facebook.com/ocharsoap/",
  instagram: "https://www.instagram.com/ocharsoap/",
  // bars vary. this is about the average (120 g)
  barWeight: "4.2 oz",
  cureWeeks: 6,

  currency: "usd",
  shipping: {
    // orders of this many bars or more, in any mix, ship free. smaller orders
    // are still allowed and pay the rates below
    freeFrom: 4,
    // what an order under freeFrom pays, in dollars: one flat price for 1 to 3
    // bars. usps ground advantage costs us about $7.33-$8.95 for those through
    // pirate ship (oct 2026), so this is a little under cost on purpose. more
    // rows here would price by number of bars
    rates: [{ upTo: 3, price: 5.99 }],
    // two-letter country codes stripe will accept a shipping address for
    countries: ["US"],
    handlingDays,
    processingDays: `${handlingDays.min} to ${handlingDays.max} business days`,
    // how long after delivery a wrong item can be reported. the only case
    // that gets a refund or replacement: all other sales are final
    claimDays: 14,
    transitDays: { min: 3, max: 7 },
  },

  // shown at the top of the privacy and terms pages
  policiesUpdated: "December 11, 2026",
};

// where a bar is: on the shelf, on the curing rack, or gone until next time
export type SoapStatus = "for-sale" | "curing" | "out-of-stock";

export const STATUSES: { status: SoapStatus; title: string; blurb: string }[] = [
  {
    status: "for-sale",
    title: "For Sale",
    blurb: "Cured, boxed and ready to send.",
  },
  {
    status: "curing",
    title: "Curing",
    blurb: "On the rack now. These can’t be ordered until the cure is done.",
  },
  {
    status: "out-of-stock",
    title: "Out of Stock",
    blurb: "Sold out for now, and back after the next batch.",
  },
];

// the most of one bar a cart can hold
export const MAX_QUANTITY = 20;

// the choices in the contact form's "what is it about" menu
export const contactTopics = [
  "An order",
  "A bar",
  "Gifts or wholesale",
  "Something else",
];

export const mainNav = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "Our Story" },
  { href: "/ingredients", label: "Ingredients" },
];

export const secondaryNav = [
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export const footerNav = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All Soaps" },
      { href: "/club", label: "Ochar Club" },
      { href: "/cart", label: "Your Cart" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/about", label: "Our Story" },
      { href: "/ingredients", label: "Ingredients" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/shipping-returns", label: "Shipping & Returns" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Sale" },
      { href: "/terms-of-use", label: "Terms of Use" },
      { href: "/accessibility", label: "Accessibility" },
    ],
  },
];

// the address the site lives at. set NEXT_PUBLIC_SITE_URL once there's a
// domain. until then vercel's own url is used
export function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

const WORDS = "zero one two three four five six seven eight nine ten eleven twelve".split(" ");

// small numbers read better spelled out in running text
export function inWords(n: number, capitalize = false) {
  const word = WORDS[n] ?? String(n);
  return capitalize ? word[0].toUpperCase() + word.slice(1) : word;
}

// the crossed-out price for a bar, or null if it isn't lower than before
export function wasPrice(price: number) {
  return price < site.wasPrice ? site.wasPrice : null;
}

export function formatPrice(price: number) {
  return "$" + price.toFixed(price % 1 === 0 ? 0 : 2);
}

// weights are kept in grams and shown in ounces: 118 is "4.2 oz"
export function ounces(grams: number) {
  return `${(grams / 28.3495).toFixed(1)} oz`;
}

// true while we only ship within the united states
export const usOnly =
  site.shipping.countries.length === 1 && site.shipping.countries[0] === "US";

// shipping for an order of this many bars, in dollars: free from freeFrom up
export function shippingCost(bars: number) {
  const { rates, freeFrom } = site.shipping;
  if (bars <= 0 || bars >= freeFrom) return 0;
  return (rates.find((rate) => bars <= rate.upTo) ?? rates[rates.length - 1]).price;
}

// whether a bar has an added fragrance (unscented bars list no scent at all)
export function hasScent(ingredients: string[]) {
  return ingredients.some((ingredient) => /scent/i.test(ingredient));
}

// "Free shipping on 4+ bars", for the banner
export function freeShippingLine() {
  return `Free shipping on ${site.shipping.freeFrom}+ bars`;
}

// "Free shipping on orders of 4 or more bars.", for product pages and the cart
export function freeShippingNote() {
  return `Free shipping on orders of ${site.shipping.freeFrom} or more bars.`;
}

// what smaller orders pay, as rows: "1 or 2 bars", $8. then "4 or more", free
export function shippingRates() {
  const { rates, freeFrom } = site.shipping;
  const rows = rates.map((rate, i) => {
    const from = i === 0 ? 1 : rates[i - 1].upTo + 1;
    const label =
      rate.upTo === from ? `${from} ${from === 1 ? "bar" : "bars"}`
        : rate.upTo === from + 1 ? `${from} or ${rate.upTo} bars`
          : `${from} to ${rate.upTo} bars`;
    return { label, price: formatPrice(rate.price) };
  });
  return [...rows, { label: `${freeFrom} or more bars`, price: "Free" }];
}

// one sentence for the faq and product pages
export function shippingSentence() {
  const smaller = shippingRates().slice(0, -1);
  return `Shipping is free on orders of ${site.shipping.freeFrom} or more bars, in any mix. Smaller orders pay ${smaller
    .map(({ label, price }) => `${price} for ${label}`)
    .join(" or ")}.`;
}
