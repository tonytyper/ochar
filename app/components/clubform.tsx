"use client";

import Link from "next/link";
import { useActionState } from "react";
import { joinClub, type SignupState } from "@/app/club/actions";
import { site } from "@/lib/site";
import { KEYS, setStored } from "@/lib/storage";

const initialState: SignupState = { status: "idle" };

// the club signup: an email box and a button. used in the footer, the popup
// and on /club. dark is for the footer's dark ground
export default function ClubForm({ dark = false, onDone }: { dark?: boolean; onDone?: () => void }) {
  const [state, formAction, pending] = useActionState(async (previous: SignupState, data: FormData) => {
    const next = await joinClub(previous, data);
    if (next.status === "sent") {
      // no popup for someone who's already joined
      setStored(KEYS.clubPopup, "1");
      onDone?.();
    }
    return next;
  }, initialState);

  const muted = dark ? "text-on-night-muted" : "text-muted";

  if (state.status === "sent") {
    return (
      <p role="status" className={dark ? "text-apricot-200" : "text-leaf"}>
        You’re in. Your {site.club.percent}% off code is on its way to{" "}
        {state.email ?? "your inbox"}. Check your spam folder if it isn’t there in a few minutes.
      </p>
    );
  }

  return (
    <form action={formAction}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Email address</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Your email"
            defaultValue={state.email}
            className={`block w-full border px-4 py-3 text-[1.05rem] ${
              dark
                ? "border-on-night/25 bg-transparent text-on-night placeholder:text-on-night-muted"
                : "border-line-strong bg-background placeholder:text-muted/70"
            }`}
          />
        </label>
        <button type="submit" disabled={pending} className="btn btn-primary shrink-0">
          {pending ? "Joining" : `Get ${site.club.percent}% off`}
        </button>
      </div>
      {/* left empty by people, filled in by spam bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.status === "error" && (
        <p role="alert" className={`mt-2 ${dark ? "text-apricot-200" : "text-primary"}`}>
          {state.message}
        </p>
      )}
      <p className={`mt-2 text-[0.88rem] leading-snug ${muted}`}>
        One code per person, for one order. We’ll email now and then, and you can
        unsubscribe any time.{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          Privacy
        </Link>
      </p>
    </form>
  );
}
