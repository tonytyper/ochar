"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "@/lib/products";
import { hasScent, type SoapStatus } from "@/lib/site";
import ProductCard, { GRID } from "./productcard";

interface Shelf {
  status: SoapStatus;
  title: string;
  blurb: string;
  products: Product[];
}

// numbers sort as numbers, and 22K comes after 22 and before 22P
const { compare } = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const byNumber = (a: Product, b: Product) => compare(a.number, b.number);
const byName = (a: Product, b: Product) => compare(a.name, b.name) || byNumber(a, b);

const SORTS: { label: string; order?: (a: Product, b: Product) => number }[] = [
  { label: "Featured" },
  { label: "Name, A to Z", order: byName },
  { label: "Name, Z to A", order: (a, b) => compare(b.name, a.name) || byNumber(a, b) },
  { label: "Price, low to high", order: (a, b) => a.price - b.price || byName(a, b) },
  { label: "Price, high to low", order: (a, b) => b.price - a.price || byName(a, b) },
  { label: "Batch number, low to high", order: byNumber },
  { label: "Batch number, high to low", order: (a, b) => byNumber(b, a) },
];

const FILTERS: { label: string; keep: (product: Product, shelf: SoapStatus) => boolean }[] = [
  { label: "All", keep: () => true },
  { label: "In stock", keep: (_, shelf) => shelf === "for-sale" },
  { label: "Scented", keep: (product) => hasScent(product.ingredients) },
  { label: "Unscented", keep: (product) => !hasScent(product.ingredients) },
];

// kept outside the component, so the choices are still there when someone
// comes back from a bar's page
let chosen = 0;
let filtered = 0;
const listeners = new Set<() => void>();

function choose(index: number) {
  chosen = index;
  listeners.forEach((listener) => listener());
}

function chooseFilter(index: number) {
  filtered = index;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// the shop's sections, with a menu that sorts the bars inside each one
export default function Shelves({ shelves }: { shelves: Shelf[] }) {
  const index = useSyncExternalStore(subscribe, () => chosen, () => 0);
  const filter = useSyncExternalStore(subscribe, () => filtered, () => 0);
  const { order } = SORTS[index];
  const { keep } = FILTERS[filter];
  const shown = shelves
    .map((shelf) => ({ ...shelf, products: shelf.products.filter((product) => keep(product, shelf.status)) }))
    .filter((shelf) => shelf.products.length > 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {FILTERS.map((option, i) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={filter === i}
              onClick={() => chooseFilter(i)}
              className={`border px-4 py-2 text-[0.95rem] transition-colors ${
                filter === i
                  ? "border-primary bg-primary text-parchment-50"
                  : "border-line-strong bg-surface text-ink-soft hover:border-muted"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3">
          <span className="shrink-0 text-ink-soft">Sort by</span>
          <select
            value={index}
            onChange={(event) => choose(Number(event.target.value))}
            className="select-chevron border border-line-strong bg-surface py-2.5 pl-4 pr-10 transition-colors hover:border-muted"
          >
            {SORTS.map((sort, i) => (
              <option key={sort.label} value={i}>
                {sort.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {shown.length === 0 && (
        <p className="border-t border-line pt-10 text-ink-soft">No soaps match that right now.</p>
      )}
      {shown.map((shelf, s) => (
        <section
          key={shelf.status}
          id={shelf.status}
          className={`scroll-mt-24 border-t border-line pt-10 ${s > 0 ? "mt-20 lg:mt-28" : ""}`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h2 className="text-section">{shelf.title}</h2>
            <p className="text-ink-soft">{shelf.blurb}</p>
          </div>
          <div className={`mt-10 ${GRID}`}>
            {(order ? [...shelf.products].sort(order) : shelf.products).map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                preload={!order && s === 0 && i < 4}
              />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
