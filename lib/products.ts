import "server-only";
import { cache } from "react";
import type { SoapStatus } from "@/lib/site";
import { getSupabase, resolveImage } from "@/lib/supabase";

// the paper label drawn for a bar with no photo: a colored ground, and the ink
// the label is printed in
export interface Tone {
  ground: string;
  ink: string;
}

export interface Product {
  id: string;
  slug: string;
  // the soap's number, as written on its box: "37", or "22K" for a variant
  number: string;
  // grams, when the bar has been weighed
  weight: number | null;
  name: string;
  // the name with the number, "Rose #34". two bars can share a name
  title: string;
  summary: string;
  ingredients: string[];
  price: number;
  image: string | null;
  gallery: string[];
  status: SoapStatus;
  // bars on hand when for sale, bars on the rack when curing. null if unknown
  quantity: number | null;
  // for sale and not run out: the only state a bar can be bought in
  in_stock: boolean;
  tone: Tone;
}

export const TONES = {
  lavender: { ground: "#d6cde3", ink: "#4b3d66" },
  sea: { ground: "#c7d6d6", ink: "#2d4f53" },
  orris: { ground: "#e0cbd0", ink: "#6a3446" },
  chamomile: { ground: "#cbd5e0", ink: "#33476a" },
  apricot: { ground: "#ecdac8", ink: "#7a4630" },
  sage: { ground: "#cfd4bc", ink: "#47522f" },
  oat: { ground: "#e7dfd0", ink: "#5a4b3d" },
  fir: { ground: "#bfcab8", ink: "#2f4636" },
  rose: { ground: "#e6cbc5", ink: "#74343a" },
  clay: { ground: "#dcc4ae", ink: "#6b3f26" },
} satisfies Record<string, Tone>;

export type ToneName = keyof typeof TONES;
const TONE_ORDER = Object.keys(TONES) as ToneName[];

// a row from the supabase products table. see supabase/schema.sql. only name
// and price are really required, everything else has a fallback
interface ProductRow {
  id: string | number;
  name: string;
  price: number | string | null;
  slug?: string | null;
  description?: string | null;
  ingredients?: string[] | string | null;
  image_url?: string | null;
  gallery?: string[] | null;
  number?: number | string | null;
  weight?: number | null;
  status?: string | null;
  quantity?: number | null;
  // older tables only had this. used when there is no status column
  in_stock?: boolean | null;
  tone?: string | null;
  sort_order?: number | null;
  created_at?: string | null;
}

export function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ingredients can be a postgres array or one comma separated string
function toList(value: ProductRow["ingredients"]) {
  if (!value) return [];
  const list = Array.isArray(value) ? value : value.split(/[,\n]/);
  return list.map((item) => item.trim()).filter(Boolean);
}

const STATUS_VALUES: SoapStatus[] = ["for-sale", "curing", "out-of-stock"];

function toStatus(row: ProductRow): SoapStatus {
  if (row.status && (STATUS_VALUES as string[]).includes(row.status)) {
    return row.status as SoapStatus;
  }
  return row.in_stock === false ? "out-of-stock" : "for-sale";
}

function fromRow(row: ProductRow, index: number): Product {
  const number = String(row.number ?? index + 1);
  const status = toStatus(row);
  const quantity = row.quantity ?? null;
  const tone =
    row.tone && row.tone in TONES
      ? TONES[row.tone as ToneName]
      : TONES[TONE_ORDER[index % TONE_ORDER.length]];

  return {
    id: String(row.id),
    slug: row.slug || `${slugify(row.name)}-${number}`,
    number,
    weight: row.weight ?? null,
    name: row.name,
    title: `${row.name} #${number}`,
    summary: row.description || "",
    ingredients: toList(row.ingredients),
    price: Number(row.price || 0),
    image: resolveImage(row.image_url),
    gallery: (row.gallery || [])
      .map((path) => resolveImage(path))
      .filter((path): path is string => Boolean(path)),
    status,
    quantity,
    in_stock: status === "for-sale" && (quantity === null || quantity > 0),
    tone,
  };
}

function byShopOrder(a: ProductRow, b: ProductRow) {
  const order = (a.sort_order ?? 0) - (b.sort_order ?? 0);
  if (order !== 0) return order;
  return String(a.created_at ?? "").localeCompare(String(b.created_at ?? ""));
}

// postgres / postgrest codes for "there is no products table"
const NO_TABLE = ["42P01", "PGRST205"];

// every product in the shop. uses the supabase products table when there is
// one, and the catalog at the bottom of this file when there isn't (no env
// vars, no table, or an empty table). cached per request so a page and its
// metadata share one query
export const getProducts = cache(async (): Promise<Product[]> => {
  const supabase = getSupabase();

  if (!supabase) {
    return CATALOG;
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .abortSignal(AbortSignal.timeout(8000));

  if (error && !NO_TABLE.includes(error.code)) {
    // in production this throws rather than quietly swapping in the stand-in
    // catalog: a page keeps its last good version, and checkout refuses
    // instead of charging made-up prices
    if (process.env.NODE_ENV === "production") {
      throw new Error(`products query failed: ${error.message}`);
    }
    console.warn(`products query failed, using the catalog: ${error.message}`);
    return CATALOG;
  }
  if (!data || data.length === 0) {
    return CATALOG;
  }

  return (data as ProductRow[]).sort(byShopOrder).map(fromRow);
});

export async function getProduct(slug: string) {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) || null;
}

// a few other bars to show under a product, starting after it in the
// catalog so each page suggests something different
export async function getOtherProducts(slug: string, limit = 3) {
  const products = await getProducts();
  const at = products.findIndex((product) => product.slug === slug);
  const rest = [...products.slice(at + 1), ...products.slice(0, at)];
  return rest.filter((product) => product.in_stock).slice(0, limit);
}

// what's on the base of every bar, from the labels on the boxes
const BASE = [
  "Olive oil",
  "Shea butter",
  "Castor oil",
  "Coconut oil",
  "Vitamin E",
  "Lye (sodium hydroxide)",
  "Water",
];

// the catalog, used until there's a supabase products table. names, numbers,
// quantities and status come from the stock list; ingredients from the labels
const CATALOG_ROWS: (ProductRow & { tone: ToneName })[] = [
  {
    id: "34",
    number: 34,
    slug: "rose-34",
    name: "Rose",
    description:
      "Pink and deep blue swirls through a white bar, with a rose scent.",
    ingredients: [
      ...BASE,
      "Red-blue mica",
      "Universal blue mica",
      "Rose scent",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 8,
    image_url: "/products/rose-34-1.jpg",
    gallery: ["/products/rose-34-2.jpg"],
    tone: "rose",
  },
  {
    id: "37",
    number: 37,
    slug: "ocean-breeze-37",
    name: "Ocean Breeze",
    description:
      "Charcoal and sea-green swirls around a pink heart, with a fresh Ocean Breeze scent.",
    ingredients: [
      ...BASE,
      "Ocean Breeze scent",
      "Black mica",
      "Fruit green mica",
      "Activated charcoal",
      "Pink mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 8,
    image_url: "/products/ocean-breeze-37-1.jpg",
    gallery: ["/products/ocean-breeze-37-2.jpg"],
    tone: "sea",
  },
  {
    id: "50",
    number: 50,
    slug: "sweet-tobacco-50",
    name: "Sweet Tobacco",
    description:
      "Red and green swirls around a blue heart, with a warm Sweet Tobacco scent.",
    ingredients: [
      ...BASE,
      "Sweet Tobacco scent",
      "Titanium dioxide",
      "Fruit green mica",
      "Red mica",
      "Blue mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 11,
    image_url: "/products/sweet-tobacco-50-1.jpg",
    gallery: ["/products/sweet-tobacco-50-2.jpg"],
    tone: "clay",
  },
  {
    id: "38",
    number: 38,
    slug: "lavender-38",
    name: "Lavender",
    description:
      "Red, yellow and green swirls around a blue heart, scented with lavender.",
    ingredients: [
      ...BASE,
      "Red mica",
      "Green mica",
      "Yellow mica",
      "Blue mica",
      "Lavender scent",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 10,
    image_url: "/products/lavender-38-1.jpg",
    gallery: ["/products/lavender-38-2.jpg"],
    tone: "lavender",
  },
  {
    id: "2",
    number: 2,
    slug: "neem-2",
    name: "Neem",
    description: "Neem seed oil in a plain bar, with no scent and no color.",
    ingredients: [
      "Olive oil",
      "Shea butter",
      "Castor oil",
      "Coconut oil",
      "Neem seed oil",
      "Vitamin E",
      "Lye (sodium hydroxide)",
      "Water",
      "Sodium lactate",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 9,
    image_url: "/products/neem-2-1.jpg",
    gallery: ["/products/neem-2-2.jpg"],
    tone: "oat",
  },
  {
    id: "49",
    number: 49,
    slug: "morning-rain-49",
    name: "Morning Rain",
    description:
      "Ribbons of red and yellow through a white bar, with a clean Morning Rain scent.",
    ingredients: [
      ...BASE,
      "Morning Rain scent",
      "Red mica",
      "Lemon yellow mica",
      "Titanium dioxide",
    ],
    price: 5.99,
    // the stock list doesn't say. assumed for sale
    status: "for-sale",
    quantity: 10,
    image_url: "/products/morning-rain-49-1.jpg",
    gallery: ["/products/morning-rain-49-2.jpg"],
    tone: "apricot",
  },
  {
    id: "11",
    number: 11,
    slug: "rose-11",
    name: "Rose",
    description:
      "Slate blue with ribbons of pink and purple, scented with rose.",
    ingredients: [
      ...BASE,
      "Rose scent",
      "Universal blue mica",
      "Purple rose mica",
      "Red-blue mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 10,
    image_url: "/products/rose-11-1.jpg",
    gallery: ["/products/rose-11-2.jpg"],
    tone: "orris",
  },
  {
    id: "32",
    number: 32,
    slug: "lilac-32",
    name: "Lilac",
    description:
      "Soft purple swirled with deep red and yellow, scented with lilac.",
    ingredients: [
      ...BASE,
      "Purple rose mica",
      "Lemon yellow mica",
      "Jujube red mica",
      "Lilac scent",
    ],
    price: 5.99,
    status: "curing",
    quantity: 9,
    image_url: "/products/lilac-32-1.jpg",
    gallery: ["/products/lilac-32-2.jpg"],
    tone: "lavender",
  },
  {
    id: "28",
    number: 28,
    slug: "apricot-melon-28",
    name: "Apricot Melon",
    description:
      "Bold blocks of yellow, coral and deep blue, scented with apricot and melon.",
    ingredients: [
      ...BASE,
      "Apricot Melon scent",
      "Yellow mica",
      "Pink mica",
      "Blue mica",
    ],
    price: 5.99,
    status: "curing",
    quantity: 6,
    image_url: "/products/apricot-melon-28-1.jpg",
    gallery: ["/products/apricot-melon-28-2.jpg"],
    tone: "apricot",
  },
  {
    id: "24",
    number: 24,
    slug: "lilac-24",
    name: "Lilac",
    description: "A soft, speckled purple bar scented with lilac.",
    ingredients: [
      "Olive oil",
      "Shea butter",
      "Castor oil",
      "Coconut oil",
      "Vitamin E",
      "Beeswax",
      "Lye (sodium hydroxide)",
      "Water",
      "Purple mica",
      "Lilac scent",
    ],
    price: 5.99,
    status: "out-of-stock",
    quantity: 0,
    image_url: "/products/lilac-24-1.jpg",
    gallery: ["/products/lilac-24-2.jpg"],
    tone: "lavender",
  },

  // the unscented bars, from the second stock list. each one was weighed
  {
    id: "48",
    number: "48",
    slug: "unscented-48",
    name: "Unscented",
    description:
      "White with ribbons of purple and lemon yellow, and no added scent.",
    ingredients: [...BASE, "Purple rose mica", "Lemon yellow mica", "Titanium dioxide"],
    price: 5.99,
    status: "for-sale",
    quantity: 8,
    weight: 118,
    image_url: "/products/unscented-48-1.jpg",
    gallery: ["/products/unscented-48-2.jpg"],
    tone: "oat",
  },
  {
    id: "29",
    number: "29",
    slug: "unscented-29",
    name: "Unscented",
    description: "White with swirls of pink and teal, and no added scent.",
    ingredients: [...BASE, "Red mica", "Blue mica", "Fruit green mica"],
    price: 5.99,
    status: "for-sale",
    quantity: 11,
    weight: 94,
    image_url: "/products/unscented-29-1.jpg",
    gallery: ["/products/unscented-29-2.jpg"],
    tone: "sea",
  },
  {
    id: "22K",
    number: "22K",
    slug: "unscented-22k",
    name: "Unscented",
    description:
      "Three soft blocks of yellow, mint and lilac, with no added scent.",
    ingredients: [...BASE, "Purple mica", "Yellow mica", "Green mica"],
    price: 5.99,
    status: "for-sale",
    quantity: 5,
    weight: 131,
    image_url: "/products/unscented-22k-1.jpg",
    gallery: ["/products/unscented-22k-2.jpg"],
    tone: "sage",
  },
  {
    id: "25",
    number: "25",
    slug: "unscented-25",
    name: "Unscented",
    description: "A plain white bar with a deep blue heart, and no added scent.",
    ingredients: [
      "Olive oil",
      "Coconut oil",
      "Shea butter",
      "Castor oil",
      "Vitamin E",
      "Beeswax",
      "Lye (sodium hydroxide)",
      "Water",
      "Blue mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 5,
    weight: 96,
    image_url: "/products/unscented-25-1.jpg",
    gallery: ["/products/unscented-25-2.jpg"],
    tone: "chamomile",
  },
  {
    id: "22P",
    number: "22P",
    slug: "unscented-22p",
    name: "Unscented",
    description: "Soft pink with a mint green heart, and no added scent.",
    ingredients: [
      "Olive oil",
      "Shea butter",
      "Castor oil",
      "Coconut oil",
      "Vitamin E",
      "Beeswax",
      "Lye (sodium hydroxide)",
      "Water",
      "Pink mica",
      "Green mica",
    ],
    price: 5.99,
    status: "curing",
    quantity: 9,
    weight: 106,
    image_url: "/products/unscented-22p-1.jpg",
    gallery: ["/products/unscented-22p-2.jpg"],
    tone: "rose",
  },
  {
    id: "30",
    number: "30",
    slug: "unscented-30",
    name: "Unscented",
    description:
      "A round bar in pastel rings of lilac, yellow and mint, with no added scent.",
    ingredients: [...BASE, "Fruit green mica", "Purple mica", "Lemon yellow mica"],
    price: 5.99,
    status: "out-of-stock",
    quantity: 0,
    weight: 88,
    image_url: "/products/unscented-30-1.jpg",
    gallery: ["/products/unscented-30-2.jpg"],
    tone: "lavender",
  },

  // the third stock list, december 2026. all weighed
  {
    id: "44",
    number: "44",
    slug: "lilac-44",
    name: "Lilac",
    description:
      "White with bands of yellow, red and teal, scented with lilac.",
    ingredients: [
      ...BASE,
      "Lilac scent",
      "Lemon yellow mica",
      "Fruit green mica",
      "Primary red mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 9,
    weight: 100,
    image_url: "/products/lilac-44-1.jpg",
    gallery: ["/products/lilac-44-2.jpg"],
    tone: "lavender",
  },
  {
    id: "22N",
    number: "22N",
    slug: "unscented-22n",
    name: "Unscented",
    description:
      "Three bold blocks of red, gold and deep blue, with no added scent.",
    ingredients: [
      ...BASE,
      "Yellow mica",
      "Red mica",
      "Blue mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 7,
    weight: 103,
    image_url: "/products/unscented-22n-1.jpg",
    gallery: ["/products/unscented-22n-2.jpg"],
    tone: "clay",
  },
  {
    id: "20",
    number: "20",
    slug: "unscented-20",
    name: "Unscented",
    description:
      "Bright orange over white with an orange heart, and no added scent.",
    ingredients: [
      "Olive oil",
      "Shea butter",
      "Castor oil",
      "Coconut oil",
      "Vitamin E",
      "Beeswax",
      "Lye (sodium hydroxide)",
      "Water",
      "White mica",
      "Orange mica",
      "Red mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 10,
    weight: 94,
    image_url: "/products/unscented-20-1.jpg",
    gallery: ["/products/unscented-20-2.jpg"],
    tone: "apricot",
  },
  {
    id: "23",
    number: "23",
    slug: "lavender-23",
    name: "Lavender",
    description:
      "Soft purple with an orange heart near the top, scented with lavender.",
    ingredients: [
      "Olive oil",
      "Coconut oil",
      "Shea butter",
      "Castor oil",
      "Vitamin E",
      "Beeswax",
      "Lye (sodium hydroxide)",
      "Water",
      "Purple rose mica",
      "Green mica",
      "Lavender scent",
      "Orange mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 5,
    weight: 106,
    image_url: "/products/lavender-23-1.jpg",
    gallery: ["/products/lavender-23-2.jpg"],
    tone: "lavender",
  },
  {
    id: "26",
    number: "26",
    slug: "rose-26",
    name: "Rose",
    description:
      "Amber over deep red with a teal heart, scented with rose.",
    ingredients: [
      ...BASE,
      "Glycerin",
      "Sugar",
      "Sodium lactate",
      "Rose scent",
      "Amber gold mica",
      "Jujube red mica",
      "Green mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 6,
    weight: 101,
    image_url: "/products/rose-26-1.jpg",
    gallery: ["/products/rose-26-2.jpg"],
    tone: "rose",
  },
  {
    id: "27",
    number: "27",
    slug: "rose-27",
    name: "Rose",
    description:
      "Deep blue and purple swirls over bright yellow, scented with rose and cubaba.",
    ingredients: [
      ...BASE,
      "Rose Cubaba scent",
      "Yellow mica",
      "Purple mica",
      "Blue mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 6,
    weight: 90,
    image_url: "/products/rose-27-1.jpg",
    gallery: ["/products/rose-27-2.jpg"],
    tone: "orris",
  },
  {
    id: "33",
    number: "33",
    slug: "lavender-33",
    name: "Lavender",
    description:
      "Blue and purple swirls over a white bar, scented with lavender.",
    ingredients: [
      ...BASE,
      "Purple rose mica",
      "Universal blue mica",
      "Lavender scent",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 10,
    weight: 98,
    image_url: "/products/lavender-33-1.jpg",
    gallery: ["/products/lavender-33-2.jpg"],
    tone: "lavender",
  },
  {
    id: "35",
    number: "35",
    slug: "lilac-35",
    name: "Lilac",
    description:
      "Deep blue and teal swirls over pale yellow, scented with lilac.",
    ingredients: [
      ...BASE,
      "Yellow mica",
      "Universal blue mica",
      "Fruit green mica",
      "Lilac scent",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 11,
    weight: 103,
    image_url: "/products/lilac-35-1.jpg",
    gallery: ["/products/lilac-35-2.jpg"],
    tone: "sea",
  },
  {
    id: "36",
    number: "36",
    slug: "lilac-36",
    name: "Lilac",
    description:
      "Red and blue swirls over pale yellow, scented with lilac.",
    ingredients: [
      ...BASE,
      "Yellow mica",
      "Red mica",
      "Blue mica",
      "Lilac scent",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 11,
    weight: 103,
    image_url: "/products/lilac-36-1.jpg",
    gallery: ["/products/lilac-36-2.jpg"],
    tone: "chamomile",
  },
  {
    id: "39",
    number: "39",
    slug: "melon-cucumber-39",
    name: "Melon Cucumber",
    description:
      "Black, red and teal swirls around a blue heart, with a fresh Melon Cucumber scent.",
    ingredients: [
      ...BASE,
      "Melon Cucumber scent",
      "Activated charcoal",
      "Red mica",
      "Fruit green mica",
      "Luster black mica",
      "Blue mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 6,
    weight: 112,
    image_url: "/products/melon-cucumber-39-1.jpg",
    gallery: ["/products/melon-cucumber-39-2.jpg"],
    tone: "fir",
  },
  {
    id: "40",
    number: "40",
    slug: "sweet-tobacco-40",
    name: "Sweet Tobacco",
    description:
      "Layers of red, green and tan around a blue heart, with a warm Sweet Tobacco scent.",
    ingredients: [
      "Olive oil",
      "Shea butter",
      "Castor oil",
      "Coconut oil",
      "Vitamin E",
      "Lye (sodium hydroxide)",
      "Aloe vera juice",
      "Sweet Tobacco scent",
      "Fruit green mica",
      "Red mica",
      "Blue mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 9,
    weight: 86,
    image_url: "/products/sweet-tobacco-40-1.jpg",
    gallery: ["/products/sweet-tobacco-40-2.jpg"],
    tone: "clay",
  },
  {
    id: "41",
    number: "41",
    slug: "lilac-41",
    name: "Lilac",
    description:
      "White with patches of purple and teal around a blue heart, scented with lilac.",
    ingredients: [
      ...BASE,
      "Lilac scent",
      "Fruit green mica",
      "Purple rose mica",
      "Blue mica",
    ],
    price: 5.99,
    status: "for-sale",
    quantity: 8,
    weight: 106,
    image_url: "/products/lilac-41-1.jpg",
    gallery: ["/products/lilac-41-2.jpg"],
    tone: "lavender",
  },
];

export const CATALOG: Product[] = CATALOG_ROWS.map(fromRow);
