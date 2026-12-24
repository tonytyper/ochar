# Ochar Soap

Online store for my family's handmade soap business in Las Vegas. *Ochar* is the Armenian word for soap.

**Live at [ocharsoap.co](https://www.ocharsoap.co)**, taking card payments since December 2026.

![Ochar Soap](brand/social/ochar-share-1200x630.png)

I designed, built, and maintain the whole site: storefront, database, payments, email, and deployment.

## Features

- **Shop** with 28 soaps, sorting, filters, and live stock (for sale, curing, or out of stock)
- **Checkout** through Stripe, with promotion codes, gift notes, and sales tax by shipping address
- **Inventory** that updates itself when an order is paid
- **Email club** that sends each subscriber a one-time discount code
- **Back-in-stock alerts** sent by a daily scheduled job
- **Reviews** that stay hidden until approved, marked as verified when the email matches an order
- **Search and sharing**: structured data, sitemap, and a Google Merchant Center product feed

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Database | Supabase (PostgreSQL) |
| Payments | Stripe Checkout, webhooks, Stripe Tax |
| Email | Resend |
| Hosting | Vercel, with a daily cron job |

## How an order works

1. **The cart stores only product IDs and quantities.** It lives in the browser, and names and prices are always looked up fresh.
2. **The server sets the price.** `POST /api/checkout` checks each item's price and stock against the catalog before opening a Stripe Checkout page, so an edited cart can't change what someone pays.
3. **Stripe confirms the payment.** The webhook checks Stripe's signature before trusting the event.
4. **The order and the stock change together.** A PostgreSQL function, `save_paid_order`, saves the order and lowers inventory in one transaction. Either both happen or neither does.
5. **Repeat events are harmless.** Stripe can send the same event twice. Each checkout session is unique in the `orders` table, so stock is only taken once. If saving fails, the webhook returns an error and Stripe tries again.

## Security and privacy

- Row-level security is on for all 6 tables. The public key can read only products and approved reviews.
- Orders, subscribers, alerts, and messages can be read or written only from the server.
- Secrets live in environment variables and are never sent to the browser.
- The scheduled job requires a secret token.
- Every club and alert email has an unsubscribe link, including the one-click option in mail apps.

## Project structure

```
app/
  api/checkout/         creates the Stripe Checkout session
  api/stripe/webhook/   records paid orders
  api/cron/restock/     sends back-in-stock emails
  shop/, cart/, club/   storefront pages
  components/           shared UI
lib/                    catalog, cart, Stripe, Supabase, email, site settings
supabase/schema.sql     tables, security policies, and the order function
supabase/seed.sql       the 28-soap catalog
brand/                  logo, colors, and label files
```

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. No keys are needed: the shop runs on the catalog in `lib/products.ts`, and the cart offers ordering by email instead of card checkout.

To turn on the connected services, copy `.env.example` to `.env.local` and fill in the ones you want:

| Service | Variables | Setup |
| --- | --- | --- |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`<br>`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`<br>`SUPABASE_SECRET_KEY` | Run `supabase/schema.sql`, then `supabase/seed.sql`, in the SQL editor |
| Stripe | `STRIPE_SECRET_KEY`<br>`STRIPE_WEBHOOK_SECRET` | Add a webhook to `/api/stripe/webhook` for `checkout.session.completed` and `checkout.session.async_payment_succeeded` |
| Stripe Tax | `STRIPE_TAX=on` | Add a head office address and a tax registration first, or checkout fails |
| Resend | `RESEND_API_KEY`<br>`EMAIL_FROM`<br>`MAILING_ADDRESS` | Verify the sending domain. Email stays off until all three are set |
| Vercel | `CRON_SECRET`<br>`NEXT_PUBLIC_SITE_URL` | The daily job is set in `vercel.json` |

To test payments locally, use a Stripe test key and forward events:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Then pay with card `4242 4242 4242 4242`, any future date, and any CVC.

## Running the shop

| To change | Go to |
| --- | --- |
| Stock, status, prices, descriptions | Supabase `products` table. Changes show within 5 minutes, with no redeploy |
| Product photos | Supabase `product-images` bucket. Put the file name in `image_url`, and extra photos in `gallery` |
| Reviews | Supabase `reviews` table. Tick `approved` to publish |
| Contact messages | Supabase `messages` table |
| Shipping rates, club discount, banner, social links | `lib/site.ts` |
| Colors and fonts | `app/globals.css` and `app/layout.tsx` |