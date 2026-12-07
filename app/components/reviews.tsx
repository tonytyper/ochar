import { averageRating, type Review } from "@/lib/reviews";
import Disclosure from "./disclosure";
import ReviewForm from "./reviewform";
import Stars from "./stars";

const month = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "America/Los_Angeles",
});

// the ratings and reviews on a bar's page
export default function Reviews({
  slug,
  title,
  reviews,
  canWrite,
}: {
  slug: string;
  title: string;
  reviews: Review[];
  canWrite: boolean;
}) {
  const average = averageRating(reviews);

  return (
    <section id="reviews" className="scroll-mt-28 border-t border-line">
      <div className="wrap grid gap-10 py-20 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <div className="lg:col-span-4">
          <h2 className="text-section">Reviews</h2>
          {reviews.length > 0 ? (
            <div className="mt-5">
              <Stars rating={average} className="size-6" />
              <p className="mt-2 text-ink-soft">
                {average.toFixed(1)} out of 5, from {reviews.length}{" "}
                {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>
          ) : (
            <p className="mt-4 max-w-xs text-ink-soft">
              No reviews yet. If you’ve tried {title}, we’d love to hear how it went.
            </p>
          )}
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {reviews.length > 0 && (
            <ul className="mb-8 border-t border-line">
              {reviews.map((review) => (
                <li key={review.id} className="border-b border-line py-7">
                  <Stars rating={review.rating} />
                  <p className="mt-3 whitespace-pre-line break-words text-[1.15rem] leading-relaxed text-ink-soft">
                    {review.body}
                  </p>
                  <p className="mt-3 text-[0.95rem] text-muted">
                    {review.name} · {month.format(new Date(review.created_at))}
                    {review.verified && <span className="text-leaf"> · Verified buyer</span>}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {canWrite && (
            <>
              <Disclosure title="Write a review">
                <ReviewForm slug={slug} />
              </Disclosure>
              <p className="mt-4 text-[0.95rem] text-muted">
                We read every review before it goes up, to keep out spam. Honest
                ones stay, good or bad.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
