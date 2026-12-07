const PATH =
  "M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8Z";

export function Star({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d={PATH} />
    </svg>
  );
}

// a rating out of five. part stars are drawn by cutting the filled row short
export default function Stars({ rating, className }: { rating: number; className?: string }) {
  const row = [1, 2, 3, 4, 5].map((n) => <Star key={n} className={className} />);
  return (
    <span
      role="img"
      aria-label={`${Number(rating.toFixed(1))} out of 5 stars`}
      className="relative inline-flex text-line-strong"
    >
      {row}
      <span
        className="absolute inset-y-0 left-0 flex overflow-hidden text-accent"
        style={{ width: `${(rating / 5) * 100}%` }}
      >
        {row}
      </span>
    </span>
  );
}
