"use client";

import { useActionState, useState } from "react";
import { sendReview, type ReviewState } from "@/app/shop/[slug]/actions";
import { Star } from "./stars";

const initialState: ReviewState = { status: "idle" };

const input =
  "mt-2 block w-full border border-line-strong bg-background px-4 py-3 text-[1.1rem] transition-colors hover:border-muted focus:border-primary focus-visible:outline-1 focus-visible:outline-offset-0";

const label = "text-[0.78rem] uppercase tracking-[0.16em] text-muted";

export default function ReviewForm({ slug }: { slug: string }) {
  const [state, formAction, pending] = useActionState(sendReview, initialState);
  const [rating, setRating] = useState(0);

  if (state.status === "sent") {
    return (
      <p role="status" className="text-[1.15rem] text-leaf">
        Thank you. Your review is with us, and it’ll show here once we’ve read it.
      </p>
    );
  }

  const fields = state.fields ?? {};

  return (
    <form action={formAction} className="space-y-6 pt-2">
      <input type="hidden" name="slug" value={slug} />
      {/* the stars only set this. react empties radios after a failed send */}
      <input type="hidden" name="rating" value={rating || ""} />

      <fieldset>
        <legend className={label}>Your rating</legend>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className={`cursor-pointer p-1 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-primary ${
                n <= rating ? "text-accent" : "text-line-strong hover:text-muted"
              }`}
            >
              <input
                type="radio"
                name="star"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <span className="sr-only">
                {n} {n === 1 ? "star" : "stars"}
              </span>
              <Star className="size-8" />
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Name to show</span>
          <input
            name="name"
            required
            maxLength={60}
            autoComplete="given-name"
            defaultValue={fields.name}
            className={input}
          />
        </label>
        <label className="block">
          <span className={label}>Email (optional)</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={fields.email}
            className={input}
          />
        </label>
      </div>
      <p className="text-[0.95rem] text-muted">
        Use the email you ordered with and we’ll mark you as a verified buyer.
        We don’t show it or keep it with your review.
      </p>

      <label className="block">
        <span className={label}>Your review</span>
        <textarea
          name="body"
          required
          rows={5}
          maxLength={2000}
          defaultValue={fields.body}
          className={`${input} resize-y`}
        />
      </label>

      {/* left empty by people, filled in by spam bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "error" && (
        <p role="alert" className="text-primary">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? "Sending" : "Send review"}
      </button>
    </form>
  );
}
