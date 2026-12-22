import { formatPrice, wasPrice } from "@/lib/site";

// a bar's price. during the sale it's the old price crossed out, then the new
export default function Price({ price, className = "" }: { price: number; className?: string }) {
  const was = wasPrice(price);
  if (!was) return <span className={className}>{formatPrice(price)}</span>;
  return (
    <span className={`inline-flex items-baseline gap-[0.4em] ${className}`}>
      <span className="sr-only">
        Sale price {formatPrice(price)}, was {formatPrice(was)}
      </span>
      <s
        aria-hidden="true"
        className="text-[0.85em] text-muted decoration-primary/70 decoration-[length:0.07em]"
      >
        {formatPrice(was)}
      </s>
      <span aria-hidden="true" className="text-primary">
        {formatPrice(price)}
      </span>
    </span>
  );
}
