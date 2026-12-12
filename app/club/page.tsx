import type { Metadata } from "next";
import Link from "next/link";
import ClubForm from "@/app/components/clubform";
import PageHeader from "@/app/components/pageheader";
import { clubOpen } from "@/lib/club";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: site.club.name,
  description: `Join the ${site.club.name} for ${site.club.percent}% off your first order of ochar soap.`,
};

export default function ClubPage() {
  const open = clubOpen();

  return (
    <>
      <PageHeader title={`The ${site.club.name}`}>
        <p>
          {site.club.percent}% off your first order, and a note from us when new
          batches come off the curing rack.
        </p>
      </PageHeader>

      <section className="wrap grid gap-12 pb-24 lg:grid-cols-12 lg:gap-8 lg:pb-32">
        <div className="border border-line bg-surface p-7 sm:p-10 lg:col-span-7">
          {open ? (
            <ClubForm />
          ) : (
            <p className="text-[1.15rem] text-ink-soft">
              The club opens soon. In the meantime,{" "}
              <Link href="/shop" className="link text-ink">
                shop the soaps
              </Link>
              . Orders of {site.shipping.freeFrom} or more bars ship free.
            </p>
          )}
        </div>

        <div className="prose-ochar lg:col-span-4 lg:col-start-9">
          <h2>How It Works</h2>
          <ul>
            <li>Enter your email and we’ll send you a code straight away.</li>
            <li>
              Enter the code on the payment page when you check out. It takes{" "}
              {site.club.percent}% off the soap in one order. Shipping isn’t
              included.
            </li>
            <li>One code per person. It works once and can’t be swapped for cash.</li>
            <li>
              We’ll email now and then about new batches. Every email has an
              unsubscribe link.
            </li>
          </ul>
          <p>
            More in our <Link href="/terms-of-use">terms of use</Link> and{" "}
            <Link href="/privacy">privacy policy</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
