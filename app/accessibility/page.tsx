import type { Metadata } from "next";
import PageHeader from "@/app/components/pageheader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "How we work to make the ochar website usable for everyone, and how to tell us about a problem.",
};

export default function AccessibilityPage() {
  const { email } = site;

  return (
    <>
      <PageHeader title="Accessibility">
        <p>Last reviewed {site.policiesUpdated}.</p>
      </PageHeader>

      <div className="wrap pb-24 lg:pb-32">
        <div className="prose-ochar border-t border-line pt-4">
          <p>
            We want everyone to be able to browse and buy our soap, including people who use a
            screen reader, a keyboard instead of a mouse, zoom, or other assistive tools. We aim to
            meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA.
          </p>

          <h2>What We’ve Done</h2>
          <ul>
            <li>Every page uses proper headings, labels and landmarks, so it reads in a sensible order.</li>
            <li>Everything can be used with a keyboard, with a visible focus outline and a “skip to content” link.</li>
            <li>Photos have text descriptions, and every bar’s ingredients are written out as text, not only in the label photo.</li>
            <li>Text and buttons are sized and colored to be easy to read, and pages work when zoomed.</li>
            <li>Moving parts, like the photo carousel, pause when you hover or focus on them, and stay still if your device asks for reduced motion.</li>
          </ul>

          <h2>Known Limits</h2>
          <ul>
            <li>
              Payment happens on Stripe’s checkout page, which Stripe builds and maintains to its
              own accessibility standards.
            </li>
            <li>
              Some product photos show printed label text. The same ingredients are always listed
              in text on the bar’s page.
            </li>
          </ul>

          <h2>Tell Us About a Problem</h2>
          <p>
            If anything on this website is hard to use, please email us at{" "}
            <a href={`mailto:${email}`}>{email}</a> with the page and what happened. We’ll reply
            within a few business days, and we’re happy to take your order by email in the
            meantime.
          </p>
        </div>
      </div>
    </>
  );
}
