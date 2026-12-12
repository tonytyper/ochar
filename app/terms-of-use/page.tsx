import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/app/components/pageheader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The rules for using the ochar website, reviews, the Ochar Club and the Questions box.",
};

export default function TermsOfUsePage() {
  const { email, legalName } = site;

  return (
    <>
      <PageHeader title="Terms of Use">
        <p>Effective {site.policiesUpdated}.</p>
      </PageHeader>

      <div className="wrap pb-24 lg:pb-32">
        <div className="prose-ochar border-t border-line pt-4">
          <p>
            These terms apply to anyone using ocharsoap.co, which is run by {legalName},{" "}
            {site.location}. By using the website you agree to them. Buying from us is also covered
            by our <Link href="/terms">terms of sale</Link>, and how we handle your information is
            covered by our <Link href="/privacy">privacy policy</Link>.
          </p>

          <h2>Using the Website</h2>
          <p>
            You’re welcome to browse, shop and share links to our pages. Please don’t misuse the
            website: don’t try to break or overload it, get into parts that aren’t public, copy it
            with automated tools, or use it for anything unlawful.
          </p>

          <h2>Our Content</h2>
          <p>
            The photos, writing, labels, logo and design on this website belong to {legalName}. You
            may not copy or reuse them without our permission, except to share a link or a page
            with a friend.
          </p>

          <h2>Reviews</h2>
          <p>
            Reviews must be your own honest experience of a bar you’ve used. By sending one, you
            let us show it on this website and in our own posts about our soap, with the name you
            gave. We read every review before it goes up. We publish honest reviews whether
            they’re good or bad, and we only leave out reviews that are spam, abusive, off topic,
            share someone’s private details, or aren’t about our soap. We don’t pay for reviews or
            write our own.
          </p>

          <h2>The {site.club.name} and Discount Codes</h2>
          <ul>
            <li>
              Joining is free. You get one code for {site.club.percent}% off the soap in one order.
              It doesn’t apply to shipping or tax.
            </li>
            <li>
              One code per person and per household. Signing up more than once, or with someone
              else’s email address, doesn’t give you more codes, and we may cancel codes obtained
              that way.
            </li>
            <li>
              A code works once, can’t be combined with another code, has no cash value, and can’t
              be sold or swapped.
            </li>
            <li>
              We may change or end the club offer for new members at any time. Codes we’ve already
              sent keep working.
            </li>
          </ul>

          <h2>The Questions Box</h2>
          <p>
            The Questions box gives automatic answers from the information on this website. It
            isn’t a person and it can’t see your orders. If an answer there ever disagrees with our
            policy pages, the policy pages apply. For anything about your own order, email us at{" "}
            <a href={`mailto:${email}`}>{email}</a>.
          </p>

          <h2>Product Information</h2>
          <p>
            We describe every bar as accurately as we can, but each one is made by hand, so color,
            size and pattern vary a little. Our soap is for external use and isn’t intended to
            diagnose, treat, cure or prevent any disease. Check the ingredients if you have
            allergies or sensitive skin.
          </p>

          <h2>Links to Other Websites</h2>
          <p>
            Some links take you to other websites, such as Stripe’s payment page or our Facebook
            page. They have their own terms and privacy policies, and we aren’t responsible for
            them.
          </p>

          <h2>Disclaimer and Liability</h2>
          <p>
            We work to keep this website accurate and running, but we provide it as it is, without
            guarantees that it will always be available or error free. As far as the law allows, we
            aren’t liable for any indirect loss from using the website. Nothing in these terms takes
            away rights you have under consumer protection law.
          </p>

          <h2>Governing Law</h2>
          <p>These terms are governed by the laws of the State of Nevada and the United States.</p>

          <h2>Changes</h2>
          <p>
            We may update these terms. The version on this page applies from the effective date at
            the top.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about these terms? Write to us at{" "}
            <a href={`mailto:${email}`}>{email}</a>.
          </p>
        </div>
      </div>
    </>
  );
}
