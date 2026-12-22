// the scripted chat assistant: matches a question to a topic by its words and
// answers from the site's own settings and soap list. no ai, nothing sent
// anywhere, so it can't invent a promise. client-safe
import type { Product } from "@/lib/products";
import { freeShippingNote, formatPrice, hasScent, wasPrice, inWords, shippingSentence, site, usOnly } from "@/lib/site";

export interface ChatLink {
  href: string;
  label: string;
}

export interface Reply {
  text: string;
  links?: ChatLink[];
}

interface Topic {
  id: string;
  // words that point to this topic. a phrase counts more than a word
  words: string[];
  // words that settle it, like a country name for international shipping
  strong?: string[];
  answer: (context: Context) => Reply;
}

interface Context {
  products: Product[];
  clubOpen: boolean;
}

const contact: ChatLink = { href: "/contact", label: "Contact us" };

function list(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

const isScented = (product: Product) => hasScent(product.ingredients);

const TOPICS: Topic[] = [
  {
    id: "free-shipping",
    words: ["free shipping", "free", "4 bars", "four bars", "minimum", "how many"],
    answer: () => ({
      text: `${freeShippingNote()} Any mix counts, including more than one of the same soap. There’s no minimum order.`,
      links: [{ href: "/shop", label: "Shop the soaps" }],
    }),
  },
  {
    id: "shipping",
    words: ["shipping", "ship", "postage", "cost to send", "delivery cost", "usps"],
    answer: () => ({
      text: `${shippingSentence()} Everything goes by USPS Ground Advantage, with tracking.`,
      links: [{ href: "/shipping-returns", label: "Shipping and returns" }],
    }),
  },
  {
    id: "delivery",
    words: ["how long", "arrive", "delivery", "deliver", "days", "tracking", "track", "where is my order", "order status"],
    answer: () => ({
      text: `We pack every order by hand and send it within ${site.shipping.processingDays}. Delivery usually takes another ${site.shipping.transitDays.min} to ${site.shipping.transitDays.max} business days, and you’ll get a tracking email when it ships. For a question about an order you’ve placed, please email us at ${site.email}.`,
      links: [contact],
    }),
  },
  {
    id: "international",
    words: ["outside", "country", "countries"],
    strong: ["international", "canada", "uk", "europe", "mexico", "abroad", "overseas", "australia", "germany", "france", "england"],
    answer: () => ({
      text: usOnly
        ? "For now we only ship within the United States, Alaska and Hawaii included."
        : "We ship to the countries offered at checkout.",
    }),
  },
  {
    id: "returns",
    words: ["return", "refund", "exchange", "money back", "wrong", "damaged", "broken", "lost", "missing"],
    answer: () => ({
      text: `Soap can’t be resold once it leaves us, so all sales are final. The one exception: if we send you the wrong bar, email us within ${site.shipping.claimDays} days of delivery with a photo, and we’ll send the right one or refund it. We can’t cover packages damaged or lost in the mail.`,
      links: [{ href: "/shipping-returns", label: "Full policy" }],
    }),
  },
  {
    id: "cancel",
    words: ["cancel", "change my order", "change order", "wrong address", "edit order"],
    answer: () => ({
      text: `Orders are final once they’re paid for. If your shipping address is wrong, email us right away at ${site.email} and we’ll fix it if the package hasn’t gone out yet.`,
      links: [contact],
    }),
  },
  {
    id: "club",
    words: ["discount", "coupon", "code", "promo", "sale", "deal", "club", "member", "newsletter", "15", "percent"],
    answer: ({ clubOpen }) =>
      clubOpen
        ? {
            text: `Join the ${site.club.name} with your email and we’ll send you a one-time code for ${site.club.percent}% off the soap in one order. You enter it on the payment page. And orders of ${site.shipping.freeFrom} or more bars always ship free.`,
            links: [{ href: "/club", label: `Join the ${site.club.name}` }],
          }
        : { text: `${freeShippingNote()} We don’t have any discount codes running right now.` },
  },
  {
    id: "payment",
    words: ["pay", "payment", "card", "credit", "debit", "apple pay", "google pay", "paypal", "secure"],
    answer: () => ({
      text: "You pay on Stripe’s secure checkout page with a card. Your card details go straight to Stripe and never reach us.",
    }),
  },
  {
    id: "tax",
    words: ["tax", "sales tax"],
    answer: () => ({ text: "Any sales tax that applies is worked out from your address and added on the payment page, before you pay." }),
  },
  {
    id: "ingredients",
    words: ["ingredient", "ingredients", "made of", "made with", "natural", "chemical", "chemicals", "oil", "oils", "mica", "color", "dye"],
    answer: () => ({
      text: "Every bar starts with olive, coconut and castor oil and shea butter. Most bars add a skin-safe fragrance and micas for color, and every ingredient is listed on each bar’s page, just like on the box.",
      links: [{ href: "/ingredients", label: "About our ingredients" }],
    }),
  },
  {
    id: "lye",
    words: ["lye", "sodium hydroxide", "caustic"],
    answer: () => ({
      text: "All real soap is made with lye. It reacts with the oils and turns into soap and glycerin, and none is left once a bar has cured.",
      links: [{ href: "/ingredients", label: "More about lye" }],
    }),
  },
  {
    id: "unscented",
    words: ["unscented", "fragrance free", "no scent", "scent free", "smell", "scent", "scents", "fragrance"],
    answer: ({ products }) => {
      const plain = products.filter((p) => !isScented(p) && p.status !== "out-of-stock");
      return {
        text: plain.length
          ? `Most bars have a skin-safe fragrance, named on the label. These have no added scent: ${list(plain.map((p) => p.title))}.`
          : "Most bars have a skin-safe fragrance, named on each bar’s label.",
        links: [{ href: "/shop", label: "Shop the soaps" }],
      };
    },
  },
  {
    id: "sensitive",
    words: ["sensitive", "allergy", "allergies", "allergic", "eczema", "rash", "irritat", "face", "baby", "kids", "children"],
    answer: () => ({
      text: "Every bar lists all its ingredients, so please check them for anything you react to. Try a little on your inner arm first, and stop if it irritates your skin. Neem and our Unscented bars have no added fragrance. We can’t give medical advice, so ask your doctor if you’re unsure.",
      links: [{ href: "/ingredients", label: "Our ingredients" }],
    }),
  },
  {
    id: "vegan",
    words: ["vegan", "beeswax", "animal", "cruelty"],
    answer: ({ products }) => {
      const wax = products.filter((p) => p.ingredients.some((i) => /bees/i.test(i)));
      return {
        text: `Bars made with beeswax aren’t vegan${wax.length ? `: ${list(wax.map((p) => p.title))}` : ""}. Every bar lists its ingredients, so you can check before you buy.`,
      };
    },
  },
  {
    id: "palm",
    words: ["palm oil", "palm", "sulfate", "sulfates", "paraben", "parabens", "sls"],
    answer: () => ({ text: "No palm oil, no sulfates or detergents, and no parabens. Real soap cleans on its own." }),
  },
  {
    id: "curing",
    words: ["curing", "cure", "cured", "when available", "back in stock", "restock", "sold out", "out of stock", "coming soon", "be back", "back", "ready"],
    answer: () => ({
      text: `Every bar cures on a rack for ${inWords(site.cureWeeks)} weeks before it’s ready. Curing and sold-out bars have an “Email me when it’s ready” box on their page, and we’ll send you one email when they can be ordered.`,
      links: [{ href: "/shop#curing", label: "What’s curing" }],
    }),
  },
  {
    id: "last",
    words: ["last", "lasting", "how long does", "dish", "soggy", "melt", "store"],
    answer: () => ({
      text: "Keep the bar out of standing water and let it dry between uses on a dish that drains. A dry bar stays hard and lasts weeks longer.",
    }),
  },
  {
    id: "size",
    words: ["weight", "weigh", "size", "big", "ounce", "ounces", "oz", "grams"],
    answer: () => ({
      text: `Each bar is cut by hand, so sizes vary a little. They average about ${site.barWeight}, and bars we’ve weighed show their weight on their page.`,
    }),
  },
  {
    id: "gifts",
    words: ["gift", "gifts", "present", "wrap", "note", "wedding", "favors", "wholesale", "bulk", "event", "party"],
    answer: () => ({
      text: `You can add a gift note on the payment page and we’ll include it. For bigger orders, favors or wholesale, email us with how many bars you need and when. Bigger orders need some notice because of the cure.`,
      links: [contact],
    }),
  },
  {
    id: "contact",
    words: ["contact", "email", "talk", "human", "person", "someone", "phone", "call", "help", "question"],
    answer: () => ({
      text: `You can write to us at ${site.email}, or use the contact form. We read every message ourselves and usually reply within a couple of days.`,
      links: [contact],
    }),
  },
  {
    id: "about",
    words: ["who makes", "who are you", "family", "about you", "where are you", "las vegas", "ochar mean", "what does ochar"],
    answer: () => ({
      text: `We’re the Tonoyans, a family in ${site.location}. Mom and Dad make every batch together. Ochar is the Armenian word for soap.`,
      links: [{ href: "/about", label: "Our story" }],
    }),
  },
];

export const QUICK: { label: string; question: string }[] = [
  { label: "Shipping", question: "How much is shipping?" },
  { label: "Free shipping", question: "How do I get free shipping?" },
  { label: "Ingredients", question: "What’s in your soap?" },
  { label: "Returns", question: "Can I return a bar?" },
  { label: "Unscented", question: "Which soaps are unscented?" },
  { label: "Discounts", question: "Do you have any discounts?" },
];

function normalize(text: string) {
  return ` ${text.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9#]+/g, " ")} `;
}

// soaps named in the question, by name ("lavender") or number ("#38", "no 38",
// "22K"). a bare number like "2 bars" isn't taken as a soap's number
function mentioned(question: string, products: Product[]) {
  const q = normalize(question);
  const numbers = [
    ...[...q.matchAll(/(?:#|\bno |\bnumber )\s?(\d+[knp]?)\b/g)].map((m) => m[1]),
    ...[...q.matchAll(/\b(\d+[knp])\b/g)].map((m) => m[1]),
  ];
  const byNumber = products.filter((p) => numbers.includes(p.number.toLowerCase()));
  if (byNumber.length) return byNumber;
  return products.filter((p) => q.includes(normalize(p.name)));
}

function aboutProducts(found: Product[], question: string): Reply {
  const q = normalize(question);
  const wantsIngredients = /ingredient|made of|made with|whats in|contain/.test(q);
  // two batches of the same soap count as one here
  if (wantsIngredients && new Set(found.map((p) => p.title)).size === 1) {
    const [p] = found;
    return {
      text: `${p.title}: ${p.ingredients.length ? p.ingredients.join(", ") : "its ingredients are on its page"}.`,
      links: [{ href: `/shop/${p.slug}`, label: `See ${p.title}` }],
    };
  }
  // ones they can buy now come first
  const sorted = [...found].sort((a, b) => Number(b.in_stock) - Number(a.in_stock));
  const lines = sorted.slice(0, 4).map((p) => {
    const where =
      p.status === "curing" ? "is curing and can’t be ordered yet"
        : !p.in_stock ? "is sold out for now"
          : p.quantity ? `is in stock, ${p.quantity} left` : "is in stock";
    const was = wasPrice(p.price);
    const sale = was ? ` (was ${formatPrice(was)})` : "";
    return `${p.title} ${where}, ${formatPrice(p.price)}${sale}.`;
  });
  return {
    text: lines.join(" ") + (sorted.length > 4 ? ` The shop has ${inWords(sorted.length - 4)} more.` : ""),
    links: sorted.slice(0, 3).map((p) => ({ href: `/shop/${p.slug}`, label: p.title })),
  };
}

export function answer(question: string, context: Context): Reply {
  const q = normalize(question);
  if (!q.trim()) return { text: "Ask me anything about our soaps, shipping or orders." };
  if (/^\s*(hi|hello|hey|howdy|good (morning|afternoon|evening))\b/.test(q) && q.trim().split(" ").length <= 3) {
    return { text: "Hi! Ask me about our soaps, ingredients, shipping or orders." };
  }
  if (/\b(thanks|thank you|thx|ty)\b/.test(q)) {
    return { text: "You’re welcome! Anything else, just ask." };
  }

  const found = mentioned(question, context.products);

  let best: Topic | null = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    let score = 0;
    for (const word of topic.words) {
      if (q.includes(` ${word} `) || (word.length > 4 && q.includes(word))) {
        score += word.includes(" ") ? 2 : 1;
      }
    }
    for (const word of topic.strong ?? []) {
      if (q.includes(` ${word} `)) score += 3;
    }
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }

  // a soap by name wins, unless the question is clearly about something else
  if (found.length && (!best || ["ingredients", "size", "curing"].includes(best.id) || bestScore < 2)) {
    return aboutProducts(found, question);
  }
  if (best) return best.answer(context);

  return {
    text: `Sorry, I don’t know that one. I only know what’s on this website. Write to us at ${site.email} and we’ll get back to you.`,
    links: [contact, { href: "/faq", label: "FAQ" }],
  };
}
