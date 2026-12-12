import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/app/components/addtocart";
import Disclosure from "@/app/components/disclosure";
import NotifyForm from "@/app/components/notifyform";
import { Parcel, Return, Tag } from "@/app/components/icons";
import ProductGallery from "@/app/components/productgallery";
import ProductCard, { GRID } from "@/app/components/productcard";
import Reviews from "@/app/components/reviews";
import Stars from "@/app/components/stars";
import {
  getOtherProducts,
  getProduct,
  getProducts,
  type Product,
} from "@/lib/products";
import { averageRating, getReviews } from "@/lib/reviews";
import {
  formatPrice,
  freeShippingNote,
  ounces,
  shippingSentence,
  site,
  siteUrl,
  usOnly,
} from "@/lib/site";
import { emailEnabled } from "@/lib/email";
import { canSave } from "@/lib/supabase";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

function stockLine({ status, quantity, in_stock }: Product) {
  if (status === "curing") {
    return quantity
      ? `Curing · ${quantity} bars on the rack`
      : "Curing · on the rack now";
  }
  if (!in_stock) return "Sold out";
  return quantity ? `In stock · ${quantity} left` : "In stock";
}

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};

  return {
    title: product.title,
    description: product.summary,
    openGraph: {
      title: `${product.title} · ochar`,
      description: product.summary,
      images: product.image ? [product.image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const [others, reviews] = await Promise.all([
    getOtherProducts(slug, 4),
    getReviews(slug),
  ]);
  const photos = [product.image, ...product.gallery].filter(
    (src): src is string => Boolean(src),
  );
  const { shipping } = site;
  // whichever column is shorter stays in view while the other scrolls
  const stickyPhotos = photos.length <= 1;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.summary,
    image: photos.length ? photos : undefined,
    brand: { "@type": "Brand", name: "ochar" },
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
      priceCurrency: site.currency.toUpperCase(),
      availability: product.in_stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${siteUrl()}/shop/${product.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <nav aria-label="Breadcrumb" className="wrap pt-8 lg:pt-10">
        <ol className="flex items-center gap-2.5 text-[0.95rem] text-muted">
          <li>
            <Link href="/shop" className="link">
              Shop
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink-soft">
            {product.title}
          </li>
        </ol>
      </nav>

      <section className="wrap grid gap-10 pb-24 pt-6 lg:grid-cols-12 lg:gap-14 lg:pb-32">
        <div
          className={`self-start lg:col-span-7 ${stickyPhotos ? "lg:sticky lg:top-32" : ""}`}
        >
          <ProductGallery product={product} photos={photos} />
        </div>

        <div className="lg:col-span-5">
          <div className={stickyPhotos ? "" : "lg:sticky lg:top-32"}>
            <h1 className="text-title">{product.title}</h1>
            {reviews && reviews.length > 0 && (
              <a
                href="#reviews"
                className="mt-3 inline-flex items-center gap-2 text-[0.98rem] text-ink-soft hover:text-primary"
              >
                <Stars rating={averageRating(reviews)} />
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </a>
            )}
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
              <span className="text-[1.6rem] text-ink">
                {formatPrice(product.price)}
              </span>
              <span className="text-muted">
                ·{" "}
                {product.weight ? ounces(product.weight) : `about ${site.barWeight}`}
              </span>
            </p>
            <p
              className={`mt-2 text-[0.98rem] ${product.in_stock ? "text-leaf" : "text-primary"}`}
            >
              {stockLine(product)}
            </p>
            <p className="mt-6 text-[1.3rem] leading-relaxed text-ink-soft">
              {product.summary}
            </p>

            <div className="mt-9">
              <AddToCart
                slug={product.slug}
                price={product.price}
                inStock={product.in_stock}
                status={product.status}
                left={product.quantity}
                canNotify={!product.in_stock && emailEnabled() && canSave()}
              />
              {!product.in_stock && emailEnabled() && canSave() && (
                <div className="mt-5">
                  <NotifyForm slug={product.slug} title={product.title} />
                </div>
              )}
            </div>

            {/* what people want to know before they buy */}
            <ul className="mt-6 space-y-2.5 text-[1rem] text-ink-soft">
              <li className="flex items-center gap-3">
                <Parcel className="size-5 shrink-0 text-accent" />
                <span>
                  Sent within {shipping.processingDays} by USPS
                  {usOnly && ". US addresses only"}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Tag className="size-5 shrink-0 text-accent" />
                <span className="font-semibold text-ink">{freeShippingNote()}</span>
              </li>
              <li className="flex items-center gap-3">
                <Return className="size-5 shrink-0 text-accent" />
                <span>
                  Sales are final.{" "}
                  <Link href="/shipping-returns" className="link">
                    Policy
                  </Link>
                </span>
              </li>
            </ul>

            {product.ingredients.length > 0 && (
              <div className="mt-8 border-t border-line pt-8">
                <h2 className="eyebrow font-serif">Ingredients</h2>
                <ul className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  {product.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="flex items-baseline gap-3 border-b border-line/70 py-2"
                    >
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 -translate-y-0.5 rotate-45 bg-accent"
                      />
                      {ingredient}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-[0.98rem] leading-relaxed text-muted">
                  The oils are turned into soap with lye (sodium hydroxide),
                  and none is left in the finished bar.{" "}
                  <Link href="/ingredients" className="link text-ink-soft">
                    More about our ingredients
                  </Link>
                </p>
              </div>
            )}

            <div className="mt-6 border-t border-line">
              <Disclosure title="Making It Last">
                <p>
                  Keep the bar out of standing water and let it dry between
                  uses on a dish that drains. A dry bar stays hard and lasts
                  weeks longer than one left in a puddle.
                </p>
              </Disclosure>
              <Disclosure title="Shipping and Returns">
                <p>
                  Orders are sent within {shipping.processingDays}.{" "}
                  {shippingSentence()}
                </p>
                <p>
                  Soap can’t be taken back and resold, so all sales are final.
                  If we send you the wrong bar, write to us within{" "}
                  {shipping.claimDays} days and we’ll send the right one or
                  refund it.{" "}
                  <Link href="/shipping-returns" className="link text-ink">
                    Full details
                  </Link>
                </p>
              </Disclosure>
            </div>
          </div>
        </div>
      </section>

      {reviews && (
        <Reviews
          slug={product.slug}
          title={product.title}
          reviews={reviews}
          canWrite={canSave()}
        />
      )}

      {others.length > 0 && (
        <section className="border-t border-line">
          <div className="wrap py-20 lg:py-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="text-section">You Might Also Like</h2>
              <Link href="/shop" className="link text-lg text-ink">
                See all soaps
              </Link>
            </div>
            <div className={`mt-10 ${GRID}`}>
              {others.map((other) => (
                <ProductCard key={other.id} product={other} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
