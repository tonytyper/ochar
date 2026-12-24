import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactElement } from "react";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { Product } from "@/lib/products";
import { absolute } from "@/lib/schema";
import { formatPrice, hasScent } from "@/lib/site";

// the slides for instagram and facebook posts, drawn from the live catalog.
// every slide is 1080 x 1350 (instagram's 4:5) and sent as a jpeg, because
// instagram only takes jpegs from posting tools. the rules behind the look are
// in claude/social-post-design-guide.md in the claude project

export const SLIDE = { width: 1080, height: 1350 };

export const C = {
  red: "#7a2834",
  ink: "#2b1f1b",
  inkSoft: "#4e3e37",
  parchment: "#f6f0e6",
  cream: "#fbf8f2",
  line: "#e0d3bf",
  apricot: "#d08b4f",
  rose: "#e3b4b7",
  ruleOnRed: "#b06470",
};

async function font(file: string) {
  return readFile(join(process.cwd(), "assets", file));
}

// the real logo files from brand/logo, copied into assets/
async function logo(file: string) {
  const svg = await readFile(join(process.cwd(), "assets", file));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

// a photo as a data url, so the slide doesn't depend on satori fetching it
async function photo(path: string | null) {
  if (!path) return null;
  const res = await fetch(absolute(path), { signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const type = res.headers.get("content-type") || "image/jpeg";
  const data = Buffer.from(await res.arrayBuffer()).toString("base64");
  return `data:${type};base64,${data}`;
}

// draws a slide and turns it into a jpeg
export async function slide(element: ReactElement) {
  const [fondamento, garamond, garamondItalic] = await Promise.all([
    font("fondamento-regular.ttf"),
    font("eb-garamond-regular.woff"),
    font("eb-garamond-italic.woff"),
  ]);
  const png = new ImageResponse(element, {
    ...SLIDE,
    fonts: [
      { name: "Fondamento", data: fondamento, style: "normal", weight: 400 },
      { name: "Garamond", data: garamond, style: "normal", weight: 400 },
      { name: "Garamond", data: garamondItalic, style: "italic", weight: 400 },
    ],
  });
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      // posting tools fetch the picture again when the post goes out, so it
      // stays at the same address; a price change shows within an hour
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

// the soap's name, smaller when it's long so it fits beside the price
function nameSize(title: string, room: number, max: number) {
  return Math.min(max, Math.floor(room / (title.length * 0.5)));
}

function Lozenge({ width = 0 }: { width?: number }) {
  const line = width
    ? { width, height: 2, background: C.apricot }
    : { flexGrow: 1, height: 2, background: C.apricot };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={line} />
      <div style={{ width: 14, height: 14, background: C.apricot, transform: "rotate(45deg)" }} />
      <div style={line} />
    </div>
  );
}

// slide 1 for a soap: its box photo, name and price
export async function coverSlide(product: Product) {
  const [image, wordmark] = await Promise.all([photo(product.image), logo("ochar-wordmark-red.svg")]);
  return slide(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "40px 64px 64px",
        background: C.parchment,
        color: C.ink,
        fontFamily: "Garamond",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={wordmark} width={246} height={104} alt="ochar" style={{ marginLeft: -20 }} />
        <div style={{ fontSize: 52, lineHeight: 1, color: C.red }}>ocharsoap.co</div>
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 24,
          width: 952,
          height: 714,
          border: `1px solid ${C.line}`,
          background: C.line,
        }}
      >
        {image && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={image} width={952} height={714} style={{ objectFit: "cover" }} />
        )}
      </div>
      <div style={{ flexGrow: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 24 }}>
          <div
            style={{
              fontFamily: "Fondamento",
              fontSize: nameSize(product.title, 680, 128),
              lineHeight: 1,
              color: C.red,
            }}
          >
            {product.title}
          </div>
          <div style={{ fontFamily: "Fondamento", fontSize: 72, lineHeight: 1 }}>
            {formatPrice(product.price)}
          </div>
        </div>
        <Lozenge />
        <div style={{ fontStyle: "italic", fontSize: 40, lineHeight: 1.25, color: C.inkSoft }}>
          {product.summary}
        </div>
      </div>
    </div>,
  );
}

// the sentences under the ingredient card, one per line, from what's in the bar
function addedNote(product: Product) {
  const colored = product.ingredients.some((item) => /mica|charcoal|titanium/i.test(item));
  if (!hasScent(product.ingredients) && !colored) {
    return ["We don't add any scent or color to this one."];
  }
  if (!hasScent(product.ingredients)) {
    return ["We don't add any scent to this one.", "The colors come from the micas on the list."];
  }
  return ["Everything in it is on the box label,", "the scent and colors too."];
}

// slide 2 for a soap: its ingredients, laid out like the label on the box
export async function ingredientsSlide(product: Product) {
  const items = product.ingredients;
  const half = Math.ceil(items.length / 2);
  const columns = [items.slice(0, half), items.slice(half)];
  const size = items.length > 14 ? 28 : items.length > 10 ? 32 : 36;
  const pad = items.length > 10 ? 11 : 16;

  return slide(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 52,
        padding: "96px 80px",
        background: C.parchment,
        color: C.ink,
        fontFamily: "Garamond",
      }}
    >
      {/* a short name fits on one line; a long one goes under "What's in"
          so no word is left alone on the second line */}
      {`What's in ${product.title}`.length <= 18 ? (
        <div style={{ fontFamily: "Fondamento", fontSize: 96, lineHeight: 1.05 }}>
          {`What's in ${product.title}`}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Fondamento",
            fontSize: nameSize(product.title, 920, 96),
            lineHeight: 1.05,
          }}
        >
          <div>What&apos;s in</div>
          <div>{product.title}</div>
        </div>
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          padding: 12,
          border: `2px solid ${C.red}`,
          background: C.cream,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            padding: "44px 48px 36px",
            border: `1px solid ${C.red}`,
          }}
        >
          <div style={{ fontFamily: "Fondamento", fontSize: 80, lineHeight: 1, color: C.red }}>Ingredients</div>
          <div style={{ display: "flex", gap: 48 }}>
            {columns.map((column, c) => (
              <div key={c} style={{ display: "flex", flexDirection: "column", width: 382 }}>
                {column.map((item, i) => (
                  <div
                    key={item}
                    style={{
                      fontSize: size,
                      lineHeight: 1.3,
                      padding: `${pad}px 0`,
                      borderBottom: i === column.length - 1 ? "none" : `1px solid ${C.line}`,
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 38, lineHeight: 1.45, color: C.inkSoft }}>
        {addedNote(product).map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
    </div>,
  );
}

// the last slide of every post: who makes the soap, the price and shipping
export async function familySlide({ price, freeFrom }: { price: number; freeFrom: number }) {
  const lockup = await logo("ochar-lockup-cream.svg");
  const row = (label: string, detail: string) => (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        padding: "24px 4px",
        borderBottom: `1px solid ${C.ruleOnRed}`,
      }}
    >
      <div style={{ fontFamily: "Fondamento", fontSize: 48, lineHeight: 1.1 }}>{label}</div>
      <div style={{ fontSize: 34, color: C.rose }}>{detail}</div>
    </div>
  );

  return slide(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "72px 96px 96px",
        background: C.red,
        color: C.cream,
        fontFamily: "Garamond",
        textAlign: "center",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={lockup} width={470} height={241} alt="ochar, Our goal is quality" />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginTop: 40,
          fontFamily: "Fondamento",
          fontSize: 88,
          lineHeight: 1.08,
        }}
      >
        <div>Made by Our Family</div>
        <div>in Las Vegas</div>
      </div>
      <div style={{ marginTop: 32, fontSize: 38, lineHeight: 1.45, maxWidth: 840 }}>
        We do all of it at home. We mix the oils and lye, cut the bars, put the boxes together and design
        the labels.
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          marginTop: 56,
          borderTop: `1px solid ${C.ruleOnRed}`,
          textAlign: "left",
        }}
      >
        {row(formatPrice(price), "for every bar")}
        {row("Free Shipping", `on ${freeFrom} or more bars`)}
      </div>
      <div style={{ flexGrow: 1 }} />
      <div style={{ fontFamily: "Fondamento", fontSize: 80, lineHeight: 1 }}>ocharsoap.co</div>
      <div style={{ marginTop: 16, fontStyle: "italic", fontSize: 32, color: C.rose }}>Link in our bio</div>
    </div>,
  );
}
