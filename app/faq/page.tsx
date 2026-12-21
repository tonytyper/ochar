import type { Metadata } from "next";
import Link from "next/link";
import Disclosure from "@/app/components/disclosure";
import PageHeader from "@/app/components/pageheader";
import { inWords, shippingSentence, site, usOnly } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "What ochar means, shipping, ingredients, sensitive skin and making a bar last. Answers to the questions we hear most.",
};

const { shipping } = site;

const SECTIONS: { title: string; questions: { q: string; a: React.ReactNode }[] }[] = [
  {
    title: "Orders and Shipping",
    questions: [
      {
        q: "When will my order ship?",
        a: (
          <p>
            We pack every order by hand and send it within{" "}
            {shipping.processingDays}. Once it’s on its way, delivery usually
            takes another {shipping.transitDays.min} to{" "}
            {shipping.transitDays.max} business days.
          </p>
        ),
      },
      {
        q: "How much is shipping?",
        a: (
          <p>
            {shippingSentence()} Everything goes by USPS Ground Advantage, with
            tracking.
          </p>
        ),
      },
      {
        q: "How do I get free shipping?",
        a: (
          <p>
            Put {site.shipping.freeFrom} or more bars in your cart. You can pick
            any mix, including more than one of the same soap, and shipping
            comes off by itself. There’s no minimum order: smaller orders just
            pay for shipping.
          </p>
        ),
      },
      {
        q: "Do you ship outside the United States?",
        a: usOnly ? (
          <p>
            Not yet, sorry. For now we only ship within the US. If you’d like
            to be told when that changes,{" "}
            <Link href="/contact">drop us a line</Link>.
          </p>
        ) : (
          <p>
            We ship to the countries offered at checkout. If yours isn’t
            listed, <Link href="/contact">ask us</Link>.
          </p>
        ),
      },
      {
        q: "Can I change or cancel my order?",
        a: (
          <p>
            Orders are final once they’re paid for, so please check yours
            before you check out. If the shipping address is wrong, write to
            us right away, and we’ll correct it if the package hasn’t gone
            out yet.
          </p>
        ),
      },
      {
        q: `What is the ${site.club.name}?`,
        a: (
          <p>
            Our email club. Join with your email address and we’ll send you a one-time code
            for {site.club.percent}% off the soap in one order, which you enter on the payment
            page. We’ll also let you know when new batches are ready, and you can unsubscribe
            any time. <Link href="/club">Join here</Link>.
          </p>
        ),
      },
      {
        q: "Can I add a gift note?",
        a: (
          <p>
            Yes. There’s a gift note box on the payment page, and we’ll tuck the note in with
            your order.
          </p>
        ),
      },
      {
        q: "Can I return a bar?",
        a: (
          <p>
            No, sorry. Soap is a personal care product, and we can’t sell a
            bar to anyone else once it has left us, so all sales are final.
            The one exception is if we send the wrong bar. Email us within{" "}
            {shipping.claimDays} days of delivery with a photo, and we’ll send
            the right one or refund it. More on our{" "}
            <Link href="/shipping-returns">shipping and returns</Link> page.
          </p>
        ),
      },
    ],
  },
  {
    title: "The Soap",
    questions: [
      {
        q: "What does ochar mean?",
        a: (
          <p>
            Ochar (<span lang="hy" className="font-armenian">օճառ</span>) is the
            Armenian word for soap. Say it “oh-CHAR”, with the end rhyming with
            “car”. Our Armenian soap is handmade by our family in Las Vegas, and
            you can read more in <Link href="/about">our story</Link>.
          </p>
        ),
      },
      {
        q: "Is there lye in your soap?",
        a: (
          <p>
            Every true soap is made with lye, but none is left in a finished
            bar. It reacts with the oils during making and becomes soap and
            glycerin. Our <Link href="/ingredients">ingredients page</Link>{" "}
            explains more.
          </p>
        ),
      },
      {
        q: "Why does my bar look a little different from the photo?",
        a: (
          <p>
            Every bar is cut by hand and every swirl is poured by hand, so no
            two bars are identical. Small differences in size and pattern are
            part of it.
          </p>
        ),
      },
      {
        q: "What gives the soap its scent and color?",
        a: (
          <p>
            Most bars are scented with a skin-safe fragrance and colored with
            micas, and each one is named on the label. If you’d rather avoid
            both, Neem has no added scent or color.
          </p>
        ),
      },
      {
        q: "Are your soaps vegan?",
        a: (
          <p>
            Every bar lists its ingredients in full, so you can check before
            you buy. Anything made with beeswax, honey or milk isn’t vegan;
            everything else is.
          </p>
        ),
      },
      {
        q: "Why does it take weeks to make a bar?",
        a: (
          <p>
            After it’s cut, a bar cures for {inWords(site.cureWeeks)} weeks.
            The water evaporates and the soap turns harder and milder. A fully
            cured bar is gentler on skin and lasts much longer in the shower.
          </p>
        ),
      },
    ],
  },
  {
    title: "Care and Skin",
    questions: [
      {
        q: "How do I make a bar last?",
        a: (
          <p>
            Keep it dry between uses. A soap dish that drains, out of the
            shower spray, makes more difference than anything else. Cutting a
            bar in half and using one piece at a time helps too.
          </p>
        ),
      },
      {
        q: "Can I use it on my face?",
        a: (
          <p>
            Many people do, especially with our gentler, low-scent bars. If
            your skin is sensitive, try a little on your inner arm first.
          </p>
        ),
      },
      {
        q: "I have sensitive skin or allergies. Which bar should I choose?",
        a: (
          <p>
            Start with Neem, which has no added scent or color, and
            patch test before using it all over. If you’re unsure,{" "}
            <Link href="/contact">ask us</Link> and we’ll tell you exactly
            what’s in a batch.
          </p>
        ),
      },
    ],
  },
  {
    title: "Gifts and Bigger Orders",
    questions: [
      {
        q: "Do you do gifts, favors or wholesale?",
        a: (
          <p>
            <Link href="/contact">Get in touch</Link> and tell us what you have
            in mind, how many bars you need and when. Bigger orders need a
            little notice because of the cure.
          </p>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHeader title="Frequently Asked Questions">
        <p>
          The things we’re asked most. If yours isn’t here,{" "}
          <Link href="/contact" className="link text-ink">
            write to us
          </Link>
          .
        </p>
      </PageHeader>

      <div className="wrap pb-24 lg:pb-32">
        {SECTIONS.map((section) => (
          <section
            key={section.title}
            className="grid gap-6 border-t border-line-strong py-12 lg:grid-cols-12 lg:gap-8"
          >
            <h2 className="text-[2rem] leading-tight lg:col-span-4">
              {section.title}
            </h2>
            <div className="lg:col-span-8 [&_a]:text-primary [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[0.22em]">
              {section.questions.map((item) => (
                <Disclosure key={item.q} title={item.q}>
                  {item.a}
                </Disclosure>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
