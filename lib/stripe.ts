import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

// null until STRIPE_SECRET_KEY is set. built lazily so a build without the
// key doesn't fail
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return null;
  }
  if (!client) {
    client = new Stripe(key, { appInfo: { name: "ochar" } });
  }
  return client;
}

export function checkoutEnabled() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

// sales tax, worked out by stripe tax from the shipping address. stays off
// until STRIPE_TAX=on, because checkout fails if stripe tax isn't set up
export function taxEnabled() {
  return process.env.STRIPE_TAX?.trim().toLowerCase() === "on";
}

// stripe's tax categories for what we sell
export const TAX_CODES = {
  soap: "txcd_32050006", // grooming and hygiene products
  shipping: "txcd_92010001",
};
