import { site } from "@/lib/site";

// how close the cart is to the four bars that unlock free shipping, as a row
// of four notches
export default function ShippingProgress({ bars }: { bars: number }) {
  const minBars = site.shipping.freeFrom;
  const left = minBars - bars;

  return (
    <div>
      <p className="text-[0.98rem] text-ink-soft">
        {left > 0 ? (
          <>
            Add {left} more {left === 1 ? "bar" : "bars"} to unlock{" "}
            <span className="font-semibold text-primary">FREE shipping!</span>
          </>
        ) : (
          <span className="font-semibold text-leaf">You’ve unlocked FREE shipping!</span>
        )}
      </p>
      <div
        aria-hidden="true"
        className="mt-2.5 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${minBars}, 1fr)` }}
      >
        {Array.from({ length: minBars }, (_, i) => (
          <span
            key={i}
            className={`h-1.5 transition-colors duration-500 ${
              i < bars ? (left > 0 ? "bg-primary" : "bg-leaf") : "bg-line"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
