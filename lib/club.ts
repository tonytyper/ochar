import "server-only";
import { randomInt } from "node:crypto";
import type Stripe from "stripe";
import { emailEnabled } from "@/lib/email";
import { site } from "@/lib/site";
import { checkoutEnabled } from "@/lib/stripe";
import { canSave } from "@/lib/supabase";

// the club needs email (for the code), stripe (to make it) and the database
// (to remember who has one). until then its forms and popup stay hidden
export function clubOpen() {
  return emailEnabled() && checkoutEnabled() && canSave();
}

// the stripe coupon behind every club code, made the first time it's needed
// (separately in test and live mode). its id carries the percent, so changing
// site.club.percent makes a new coupon and old codes keep their old one
async function clubCoupon(stripe: Stripe) {
  const id = `ochar-club-${site.club.percent}`;
  try {
    return (await stripe.coupons.retrieve(id)).id;
  } catch (error) {
    if ((error as { code?: string }).code !== "resource_missing") throw error;
  }
  try {
    await stripe.coupons.create({
      id,
      percent_off: site.club.percent,
      duration: "once",
      name: `${site.club.name}: ${site.club.percent}% off`,
    });
  } catch (error) {
    // made by another signup at the same moment
    if ((error as { code?: string }).code !== "resource_already_exists") throw error;
  }
  return id;
}

// no 0, O, 1, I or L, so a code read out loud can't be misheard
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

// a fresh code that works once, for one subscriber: OCHAR15-K7M2QX
export async function makeClubCode(stripe: Stripe, email: string) {
  const coupon = await clubCoupon(stripe);
  for (let attempt = 0; ; attempt++) {
    const code = `OCHAR${site.club.percent}-${Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join("")}`;
    try {
      const promotion = await stripe.promotionCodes.create({
        promotion: { type: "coupon", coupon },
        code,
        max_redemptions: 1,
        metadata: { email },
      });
      return { code, id: promotion.id };
    } catch (error) {
      // the same code already exists. vanishingly rare, so try another
      if (attempt >= 2 || (error as { code?: string }).code !== "resource_already_exists") throw error;
    }
  }
}
