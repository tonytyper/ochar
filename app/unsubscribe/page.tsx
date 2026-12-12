import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { unsubscribe } from "@/app/club/actions";
import PageHeader from "@/app/components/pageheader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false },
};

type Props = { searchParams: Promise<{ t?: string; done?: string }> };

// the link at the bottom of every email. a button, not the visit itself,
// does the unsubscribing, because some mail apps open links to check them
export default async function UnsubscribePage({ searchParams }: Props) {
  const { t = "", done } = await searchParams;

  async function confirm() {
    "use server";
    let ok = false;
    try {
      ok = await unsubscribe(t);
    } catch (error) {
      console.error("unsubscribe failed:", error);
    }
    redirect(`/unsubscribe?done=${ok ? "1" : "0"}`);
  }

  return (
    <>
      <PageHeader title="Unsubscribe">
        {done === "1" ? (
          <p>You’re unsubscribed. We won’t send you any more of those emails.</p>
        ) : done === "0" ? (
          <p>
            That link didn’t work, or it was already used. Write to us at{" "}
            <a href={`mailto:${site.email}`} className="link text-ink">
              {site.email}
            </a>{" "}
            and we’ll take you off by hand.
          </p>
        ) : (
          <p>Stop getting these emails from us?</p>
        )}
      </PageHeader>
      <section className="wrap pb-24 lg:pb-32">
        {done ? (
          <Link href="/" className="btn btn-quiet">
            Back to the shop
          </Link>
        ) : (
          <form action={confirm}>
            <button type="submit" className="btn btn-primary">
              Unsubscribe
            </button>
          </form>
        )}
      </section>
    </>
  );
}
