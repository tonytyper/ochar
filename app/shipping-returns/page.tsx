import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/app/components/pageheader";
import { shippingRates, site, usOnly } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping and Returns",
  description: "How and when ochar orders ship, what it costs, and what to do if something goes wrong.",
};

export default function ShippingReturnsPage() {
  const { shipping, email } = site;

  return (
    <>
      <PageHeader title="Shipping and Returns">
        <p>
          The short version: packed by hand and sent quickly. All sales are final, but if we
          send you the wrong bar, we’ll fix it.
        </p>
      </PageHeader>

      <div className="wrap pb-24 lg:pb-32">
        <div className="prose-ochar border-t border-line pt-4">
          <h2>When Your Order Ships</h2>
          <p>
            Every order is packed by hand and sent within {shipping.processingDays}. In busy
            weeks, like the run-up to the holidays, it can take a little longer, and we’ll email
            you if there’s a delay. Once it’s on its way, delivery usually takes{" "}
            {shipping.transitDays.min} to {shipping.transitDays.max} business days, and we’ll send
            you a tracking number.
          </p>

          <h2>What It Costs</h2>
          <p>
            Orders of {site.shipping.freeFrom} or more bars ship free, in any mix, including more
            than one of the same soap. Smaller orders are welcome too, and pay a little for
            shipping. Everything goes by USPS Ground Advantage, with tracking.
          </p>
          <table>
            <tbody>
              {shippingRates().map(({ label, price }) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td>{price}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>You’ll always see the exact cost in your cart before you pay.</p>

          <h2>Where We Ship</h2>
          <p>
            {usOnly
              ? "For now we only ship within the United States."
              : "We ship to the countries offered at checkout."}
          </p>

          <h2>All Sales Are Final</h2>
          <p>
            Soap is a personal care product. Once a bar has left us, we can’t take it back and
            sell it to someone else, so we don’t accept returns or exchanges, and we can’t refund
            an order because you’ve changed your mind. Please check your order and shipping
            address before you pay.
          </p>

          <h2>If We Send the Wrong Item</h2>
          <p>
            This is the one case we refund. If the bar in your box isn’t the one you ordered,
            email us at <a href={`mailto:${email}`}>{email}</a> within {shipping.claimDays} days
            of delivery, with your name and a photo of what arrived. We’ll send the right bar, or
            refund it if that soap has sold out. You don’t need to send the wrong one back.
          </p>

          <h2>Damaged or Lost in the Mail</h2>
          <p>
            Every bar is boxed and packed with care, but once a package is with USPS, it’s out of
            our hands, and we can’t replace or refund packages that are damaged, delayed or lost
            in the mail. If tracking says your package was delivered but it isn’t there, check
            with neighbors and your local post office.
          </p>

          <h2>Refunds</h2>
          <p>
            A refund for a wrong item goes back to the card you paid with. Your bank may take 5
            to 10 business days to show it.
          </p>

          <p>
            Anything else? See the <Link href="/faq">FAQ</Link> or{" "}
            <Link href="/contact">get in touch</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
