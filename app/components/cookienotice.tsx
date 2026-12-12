"use client";

import Link from "next/link";
import { KEYS, setStored, useStored } from "@/lib/storage";

// shown once per visitor. the site sets no tracking or advertising cookies,
// so this says what it does keep, rather than asking permission
export default function CookieNotice() {
  const seen = useStored(KEYS.notice);
  if (seen !== null) return null;

  return (
    <div
      role="region"
      aria-label="About cookies"
      className="fixed inset-x-3 bottom-3 z-30 animate-rise border border-line bg-surface p-4 shadow-[0_18px_40px_-20px_rgb(43_31_27/0.45)] sm:right-auto sm:max-w-sm"
    >
      <p className="text-[0.98rem] leading-snug text-ink-soft">
        We don’t use tracking or advertising cookies. Your cart is saved in your
        own browser so it’s still there when you come back.{" "}
        <Link href="/privacy#cookies" className="link text-ink">
          Privacy policy
        </Link>
      </p>
      <button
        type="button"
        onClick={() => setStored(KEYS.notice, "1")}
        className="btn btn-primary mt-3 min-h-10 px-6"
      >
        OK
      </button>
    </div>
  );
}
