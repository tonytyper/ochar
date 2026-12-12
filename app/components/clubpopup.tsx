"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { KEYS, setStored, useStored } from "@/lib/storage";
import ClubForm from "./clubform";
import { Close } from "./icons";

const DELAY_MS = 15000;
// not while someone is paying, or already looking at the offer
const QUIET = ["/cart", "/checkout", "/club", "/unsubscribe"];

// the club offer, shown once per visitor after a short while, and only after
// the cookie notice is out of the way
export default function ClubPopup() {
  const pathname = usePathname();
  const seen = useStored(KEYS.clubPopup);
  const noticeSeen = useStored(KEYS.notice);
  const [due, setDue] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const quiet = QUIET.some((path) => pathname.startsWith(path));

  useEffect(() => {
    if (seen !== null || quiet) return;
    const timer = setTimeout(() => setDue(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, [seen, quiet]);

  const open = due && seen === null && noticeSeen !== null && noticeSeen !== undefined && !quiet;

  useEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open && !document.querySelector("dialog[open]")) {
      element.showModal();
      element.focus();
    }
  }, [open]);

  function close() {
    dialog.current?.close();
    setStored(KEYS.clubPopup, "1");
  }

  // once it has come up it stays mounted, so it can fade out, and so someone
  // who joins from it still sees the "you're in" message
  if ((seen !== null && !due) || quiet) return null;

  return (
    <dialog
      ref={dialog}
      aria-label={`Join the ${site.club.name}`}
      tabIndex={-1}
      onClose={() => setStored(KEYS.clubPopup, "1")}
      onClick={(event) => event.target === event.currentTarget && close()}
      className="modal paper m-auto w-[min(30rem,calc(100%-2rem))] p-0 text-ink shadow-[0_40px_80px_-30px_rgb(43_31_27/0.6)] outline-none"
    >
      <div className="relative p-7 sm:p-9">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 grid size-10 place-items-center text-ink-soft transition-colors hover:text-primary"
        >
          <Close className="size-5" />
        </button>
        <h2 className="pr-8 text-[2rem] leading-tight">
          {site.club.percent}% Off Your First Order
        </h2>
        <p className="mt-3 text-[1.1rem] text-ink-soft">
          Join the {site.club.name} and we’ll email you a one-time code. We’ll also
          let you know when new batches come off the curing rack.
        </p>
        <div className="mt-6">
          <ClubForm />
        </div>
      </div>
    </dialog>
  );
}
