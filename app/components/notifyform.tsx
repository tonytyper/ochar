"use client";

import { useActionState } from "react";
import { notifyWhenReady, type SignupState } from "@/app/club/actions";

const initialState: SignupState = { status: "idle" };

// on a curing or sold-out bar's page: one email when it can be bought
export default function NotifyForm({ slug, title }: { slug: string; title: string }) {
  const [state, formAction, pending] = useActionState(notifyWhenReady, initialState);

  if (state.status === "sent") {
    return (
      <p role="status" className="text-[0.98rem] text-leaf">
        Thanks. We’ll email {state.email ?? "you"} once when {title} is ready.
      </p>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="slug" value={slug} />
      <p className="text-[0.98rem] text-ink-soft">Email me when it’s ready:</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Email address</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Your email"
            defaultValue={state.email}
            className="block w-full border border-line-strong bg-background px-4 py-3 text-[1.05rem] placeholder:text-muted/70"
          />
        </label>
        <button type="submit" disabled={pending} className="btn btn-quiet shrink-0">
          {pending ? "Saving" : "Notify me"}
        </button>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.status === "error" && (
        <p role="alert" className="mt-2 text-primary">
          {state.message}
        </p>
      )}
      <p className="mt-2 text-[0.88rem] text-muted">Just that one email. Nothing else.</p>
    </form>
  );
}
