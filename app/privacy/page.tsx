import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/app/components/pageheader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What information ochar collects, why, who handles it, and the choices you have.",
};

export default function PrivacyPage() {
  const { email, legalName } = site;
  const mailto = <a href={`mailto:${email}`}>{email}</a>;

  return (
    <>
      <PageHeader title="Privacy Policy">
        <p>Effective {site.policiesUpdated}.</p>
      </PageHeader>

      <div className="wrap pb-24 lg:pb-32">
        <div className="prose-ochar border-t border-line pt-4">
          <p>
            This policy explains what information {legalName} (“we”, “us”) collects through
            ocharsoap.co, what we do with it, who else handles it, and the choices you have. We’re a
            small family business in {site.location}, and we collect only what we need to make and
            send you soap.
          </p>

          <h2>What We Collect</h2>
          <ul>
            <li>
              <strong>When you order:</strong> your name, email address, shipping and billing
              address, what you bought, what you paid, and any gift note you add. Payments are
              handled by Stripe: your card details go straight to Stripe and never reach us.
            </li>
            <li>
              <strong>When you join the {site.club.name}:</strong> your email address, the one-time
              code we send you, and whether you’re still subscribed.
            </li>
            <li>
              <strong>When you ask us to email you when a bar is ready:</strong> your email address
              and which bar.
            </li>
            <li>
              <strong>When you write to us:</strong> your name, email address and message.
            </li>
            <li>
              <strong>When you leave a review:</strong> the name, rating and review you send, which
              are shown on this website. If you add your email address, we use it only to check
              whether you ordered that bar. We don’t keep it.
            </li>
            <li>
              <strong>When you use the Questions box:</strong> nothing. Its answers are worked out in
              your own browser, and what you type there isn’t sent to us or anyone else.
            </li>
            <li>
              <strong>When you visit:</strong> our website host keeps standard server logs (such as
              your IP address, browser and the pages requested) for security, and counts visits
              with Vercel Web Analytics, which doesn’t use cookies or build a profile of you.
            </li>
          </ul>

          <h2 id="cookies">Cookies and Browser Storage</h2>
          <p>
            We don’t use advertising or tracking cookies. This website keeps a few small things in
            your own browser’s storage so it works properly: your cart, and whether you’ve already
            seen our cookie notice and our club invitation. They stay on your device and you can
            clear them in your browser’s settings at any time.
          </p>
          <p>
            When you pay, you’re on Stripe’s checkout page, which uses its own cookies to keep
            payments secure and prevent fraud. Those are covered by{" "}
            <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">
              Stripe’s privacy policy
            </a>
            .
          </p>
          <p>
            We don’t let other companies track what you do on this website or across other
            websites, so “Do Not Track” and Global Privacy Control signals don’t change anything
            here: there’s no tracking to turn off.
          </p>

          <h2>How We Use It</h2>
          <ul>
            <li>To take payment for, pack and send your order, and to send your receipt and tracking.</li>
            <li>To answer your messages and handle a problem with an order.</li>
            <li>To send the emails you asked for: your club code, a note when a bar is ready, and occasional club news.</li>
            <li>To show reviews, and to check whether a reviewer bought the bar.</li>
            <li>To keep the website secure, and to keep the records tax and accounting rules require.</li>
          </ul>

          <h2>Emails</h2>
          <p>
            We only send marketing emails to people who join the {site.club.name}, and every one has
            an unsubscribe link that works straight away. A “ready” alert is a single email about
            the bar you asked about. Receipts and order emails come whether or not you’re in the
            club, because they’re about your order.
          </p>

          <h2>Who Else Handles It</h2>
          <p>A few companies help us run the shop. Each sees only what it needs to do its job:</p>
          <ul>
            <li><strong>Stripe</strong> takes payments, works out sales tax, and sends receipts.</li>
            <li><strong>Supabase</strong> stores our order records, club list, alerts, messages and reviews.</li>
            <li><strong>Vercel</strong> hosts this website, keeps server logs, and counts visits.</li>
            <li><strong>Resend</strong> sends our club and alert emails.</li>
            <li>
              <strong>Our shipping label service and the postal carrier</strong> get your name and
              address to deliver your order, and your email address to send you tracking.
            </li>
          </ul>
          <p>
            We may also share information if the law requires it, or to protect our rights or
            someone’s safety.
          </p>

          <h2>We Don’t Sell Your Information</h2>
          <p>
            We don’t sell your personal information, and we don’t share it for targeted
            advertising. If you live in Nevada, you have the right to tell us not to sell your
            information. We don’t, but you can still send that request to {mailto} and we’ll
            confirm it.
          </p>

          <h2>How Long We Keep It</h2>
          <p>
            Order records are kept as long as tax and accounting rules require, usually seven
            years. Club and alert details are kept until you unsubscribe or ask us to delete them.
            Messages are kept only as long as they’re useful.
          </p>

          <h2>Keeping It Safe</h2>
          <p>
            Our records are stored with the companies above, behind access controls, and only we
            can see them. No system is perfectly secure, but if a breach ever affected your
            information, we would tell you as the law requires.
          </p>

          <h2>Your Choices and Rights</h2>
          <p>
            You can ask to see the information we hold about you, to correct it, or to delete it,
            by emailing {mailto}. We’ll reply within 30 days, and we may ask you to confirm the
            request from the email address we have on file. You can unsubscribe from club emails
            with the link in any of them.
          </p>

          <h2>Children</h2>
          <p>
            This shop isn’t meant for children under 13, and we don’t knowingly collect their
            information. If you think a child has given us information, write to us and we’ll
            delete it.
          </p>

          <h2>Changes to This Policy</h2>
          <p>
            If we change this policy, we’ll update this page and the effective date at the top.
            If a change is significant, we’ll also put a note on our home page, and email club
            members, before it takes effect.
          </p>

          <h2>Contact</h2>
          <p>
            {legalName}, {site.location}. Email {mailto}
            {site.mailingAddress ? `, or write to ${site.mailingAddress}` : ""}. See also our{" "}
            <Link href="/terms-of-use">terms of use</Link> and{" "}
            <Link href="/terms">terms of sale</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
