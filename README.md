# ochar

The shop for ochar, homemade soap with all-natural oils from the Tonoyan family.

Next.js 16 and Tailwind v4. Products, photos, orders and contact messages live
in Supabase, payments go through Stripe Checkout, and the site is hosted on
Vercel.

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Nothing needs setting up first: without any
keys the shop runs on the catalog in `lib/products.ts`, and the cart offers "order by
email" instead of card checkout.

## Where to change things

| What | Where |
| --- | --- |
| Email, free shipping from four bars, smaller orders' shipping, bar weight, return window | `lib/site.ts` |
| Colors and fonts | `app/globals.css` |
| Products | the Supabase `products` table (until then, the bottom of `lib/products.ts`) |
| Home page | `app/page.tsx` and `app/components/herosection.tsx` |
| Our story, FAQ, ingredients | `app/about`, `app/faq`, `app/ingredients` |
| Shipping, privacy and terms pages | `app/shipping-returns`, `app/privacy`, `app/terms` |

Anything in `lib/site.ts` marked `PLACEHOLDER` was made up and needs a real
answer before launch.

## Setting up the services

Do these in order. Each one works on its own, so the site can go live after
step 3 and take payments later.

### 1. Supabase: products, photos, orders

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste in `supabase/schema.sql` and run it. This makes
   the `products`, `orders` and `messages` tables and the `product-images`
   photo bucket.
3. Run `supabase/seed.sql` to load the ten soaps from the stock list, then
   keep them up to date in **Table Editor**: change `status` (`for-sale`,
   `curing`, `out-of-stock`) and `quantity` as batches sell and cure.
4. Upload photos under **Storage → product-images**. Put the file name (for
   example `lavender-field.jpg`) in the bar's `image_url` column. Extra photos
   go in `gallery`.
5. Under **Project Settings → API Keys**, copy the project URL, the
   publishable key and the secret key into `.env.local` (see `.env.example`).

> `.env.local` still points at the old Supabase project, which no longer
> exists. Replace those two lines with the new project's values. Until you
> do, every page waits a few seconds for the dead address before falling back
> to the catalog in the code, and `npm run build` fails on purpose (see "How it
> fits together").

**Photos.** Every bar is shown in a 4:3 landscape frame, cropped to fill. Use
JPGs at least 2000px wide, with the bar roughly centered. If your camera shoots
3:2, change `--aspect-photo` in `app/globals.css` to `3 / 2`. For a photo at
the top of the home page, set `heroImage` in `lib/site.ts`.

**Reviews** from each bar's page land in the `reviews` table, hidden. Tick
`approved` to show one. Publish honest reviews whether they're good or bad, and
only leave out spam and abuse.

**Grand opening:** the banner comes from `opening` in `lib/site.ts`. Empty it
when the opening is over.

**Contact messages** land in the `messages` table. Supabase doesn't email you
when one arrives. To get an email, add a Database Webhook on that table, or
check the table now and then.

### 2. Stripe: payments

1. Create an account at [stripe.com](https://stripe.com) and stay in **test
   mode** for now.
2. **Developers → API keys**: copy the secret key (`sk_test_...`) into
   `STRIPE_SECRET_KEY`. The cart's "Check out" button switches on once it's
   set.
3. Try it: add bars to the cart, check out, and pay with card
   `4242 4242 4242 4242`, any future date and any CVC.
4. **Developers → Webhooks → Add endpoint**:
   `https://<your-site>/api/stripe/webhook`, listening for
   `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
   Copy its signing secret into `STRIPE_WEBHOOK_SECRET`. Paid orders are then
   saved to the Supabase `orders` table, and the bars sold come off each
   soap's `quantity`. A soap that runs out moves to `out-of-stock`. (Locally:
   `stripe listen --forward-to localhost:3000/api/stripe/webhook`.)
5. **Settings → Customer emails**: turn on receipts for successful payments.
   The thank-you page tells customers a receipt is coming.
6. **Sales tax**: once you have a sales tax permit, set up Stripe Tax (head
   office address, then a registration for each state you're registered in).
   Then set `STRIPE_TAX=on` and redeploy. Stripe works out the rate from the
   shipping address. It doesn't file returns for you.
7. **Going live**: activate the account, then swap in the `sk_live_...` key
   and make a live-mode webhook with its own signing secret.

Prices are always taken from the catalog on the server, never from the
browser, so a cart can't be edited to pay less.

### 3. Vercel: hosting

1. Push the repo to GitHub, then import it at
   [vercel.com/new](https://vercel.com/new). Vercel recognizes Next.js on its
   own.
2. Add the environment variables from `.env.example` under **Settings →
   Environment Variables**.
3. Deploy. Add your domain under **Settings → Domains**, set
   `NEXT_PUBLIC_SITE_URL` to it, and redeploy.

Catalog changes in Supabase show up on the site within five minutes. No
redeploy needed.

### 4. Email: the Ochar Club and "it's ready" alerts

The club (15% off a first order, one code per email) and the "email me when
it's ready" boxes on curing and sold-out bars send email through
[Resend](https://resend.com). Until all of this is done, the club's forms and
popup stay hidden and nothing is emailed.

1. In Vercel, add `MAILING_ADDRESS`: the postal address US email law requires
   in every marketing email. A PO box or mailbox service is fine. It's a
   variable rather than code so the address stays out of the repo.
2. Create a Resend account, add the domain `ocharsoap.co`, and add the DNS
   records Resend shows you in GoDaddy (**My Products → DNS**). Wait until
   Resend says the domain is verified.
3. In Resend, create an API key. In Vercel, add `RESEND_API_KEY` (secret),
   `EMAIL_FROM` (for example `Ochar Soap <hello@ocharsoap.co>`), and
   `CRON_SECRET` (any long random string, secret). Redeploy.
4. Run `supabase/schema.sql` again in Supabase. It adds the `subscribers` and
   `restock_alerts` tables and the orders' `gift_note` column.

Each code is made in Stripe the moment someone joins, works once, and comes
off the soap only. Who joined is in the `subscribers` table; `subscribed` turns
false when someone unsubscribes. Vercel runs `/api/cron/restock` every day at
9am Pacific (`vercel.json`) and emails people whose bar has come back.

**Gift notes** from the payment page show in the `gift_note` column of
`orders` (and in Stripe, on the payment).

**Visitor counts:** turn on Web Analytics in the Vercel project. It uses no
cookies.

## Before launch

- [ ] Real values for everything marked `PLACEHOLDER` in `lib/site.ts`
- [ ] Real bars, prices, ingredients and photos in Supabase
- [x] The About page and home page story rewritten in your own words
- [ ] Shipping, privacy and terms pages read through, ideally by someone who
      knows the rules where you're registered
- [ ] One full test order in Stripe test mode, including the webhook
- [ ] Stripe receipts switched on

## How it fits together

- **Pages** are server components. They call `getProducts()` from
  `lib/products.ts` directly and are rebuilt every five minutes.
- **Products** come from Supabase when the table exists and has rows. If it
  doesn't, the catalog at the bottom of `lib/products.ts` is used.
  If Supabase is set up but can't be reached, production pages keep their last
  good version and checkout refuses, rather than quietly showing the in-code
  catalog at made-up prices.
- **The cart** lives in the browser's localStorage (`lib/cart.ts`). It only
  stores which bars and how many. Names and prices are always looked up fresh.
- **Checkout** (`app/api/checkout/route.ts`) builds a Stripe Checkout page from
  the cart and sends the customer there. Afterwards they land on
  `/checkout/success`, and Stripe calls `/api/stripe/webhook` to record the
  order.
- **Bars without a photo** are drawn as their paper label on a colored ground
  (`app/components/productart.tsx`), colored by each bar's `tone`.
