"use server";

import { makeClubCode } from "@/lib/club";
import { emailEnabled, sendEmail, unsubscribeUrl } from "@/lib/email";
import { getProduct } from "@/lib/products";
import { site, siteUrl } from "@/lib/site";
import { getStripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabase";

export interface SignupState {
  status: "idle" | "sent" | "error";
  message?: string;
  email?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(formData: FormData, name: string, max: number) {
  return String(formData.get(name) ?? "").trim().slice(0, max);
}

// the same code is never re-sent sooner than this, so the form can't be used
// to fill someone's inbox
const RESEND_AFTER_MS = 10 * 60 * 1000;

// joins the club: saves the email, makes a one-time code in stripe and emails
// it. joining again re-sends the same code
export async function joinClub(_previous: SignupState, formData: FormData): Promise<SignupState> {
  if (field(formData, "website", 200)) return { status: "sent" };

  const email = field(formData, "email", 320).toLowerCase();
  if (!EMAIL.test(email)) {
    return { status: "error", message: "That email address doesn’t look right.", email };
  }

  const supabase = getSupabaseAdmin();
  const stripe = getStripe();
  if (!supabase || !stripe || !emailEnabled()) {
    return { status: "error", message: "The club opens soon. Please check back.", email };
  }

  try {
    const { data: existing, error: readError } = await supabase
      .from("subscribers")
      .select("id, promo_code, token, code_sent_at")
      .eq("email", email)
      .maybeSingle();
    if (readError) throw new Error(readError.message);

    let row = existing;
    if (!row) {
      const { data, error } = await supabase
        .from("subscribers")
        .insert({ email })
        .select("id, promo_code, token, code_sent_at")
        .single();
      if (error) throw new Error(error.message);
      row = data;
    }

    if (row.code_sent_at && Date.now() - new Date(row.code_sent_at).getTime() < RESEND_AFTER_MS) {
      return { status: "sent", email };
    }

    let code = row.promo_code as string | null;
    if (!code) {
      const made = await makeClubCode(stripe, email);
      code = made.code;
      const { error } = await supabase
        .from("subscribers")
        .update({ promo_code: made.code, promo_code_id: made.id })
        .eq("id", row.id);
      if (error) throw new Error(error.message);
    }

    await sendEmail({
      to: email,
      subject: `Your ${site.club.percent}% off code from ochar`,
      paragraphs: [
        `Welcome to the ${site.club.name}. Thank you for joining.`,
        `Here’s your code for ${site.club.percent}% off the soap in one order. Enter it on the payment page when you check out. It works once.`,
      ],
      highlight: code,
      button: { label: "Shop the soaps", href: `${siteUrl()}/shop` },
      reason: `You’re getting this because you joined the ${site.club.name} at ocharsoap.co.`,
      unsubscribeUrl: unsubscribeUrl(row.token),
    });

    const { error } = await supabase
      .from("subscribers")
      .update({ subscribed: true, unsubscribed_at: null, code_sent_at: new Date().toISOString() })
      .eq("id", row.id);
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("club signup failed:", error);
    return {
      status: "error",
      message: `That didn’t go through. Please try again, or email us at ${site.email}.`,
      email,
    };
  }

  return { status: "sent", email };
}

// asks for one email when a curing or sold-out bar is ready to buy. sent by
// the daily job in app/api/cron/restock
export async function notifyWhenReady(_previous: SignupState, formData: FormData): Promise<SignupState> {
  if (field(formData, "website", 200)) return { status: "sent" };

  const email = field(formData, "email", 320).toLowerCase();
  if (!EMAIL.test(email)) {
    return { status: "error", message: "That email address doesn’t look right.", email };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase || !emailEnabled()) {
    return { status: "error", message: `Please email us at ${site.email} and we’ll let you know.`, email };
  }

  try {
    const product = await getProduct(field(formData, "slug", 200));
    if (!product) throw new Error("no such bar");

    // asking twice for the same bar just keeps the first request
    const { error } = await supabase
      .from("restock_alerts")
      .upsert({ email, product_slug: product.slug }, { onConflict: "email,product_slug", ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("restock signup failed:", error);
    return { status: "error", message: "That didn’t go through. Please try again.", email };
  }

  return { status: "sent", email };
}

// stops club emails, or cancels a ready alert, from the link in an email
export async function unsubscribe(token: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase || !/^[0-9a-f-]{36}$/i.test(token)) return false;

  const { data, error } = await supabase
    .from("subscribers")
    .update({ subscribed: false, unsubscribed_at: new Date().toISOString() })
    .eq("token", token)
    .select("id");
  if (error) throw new Error(error.message);
  if (data.length > 0) return true;

  const { data: alerts, error: alertError } = await supabase
    .from("restock_alerts")
    .delete()
    .eq("token", token)
    .select("id");
  if (alertError) throw new Error(alertError.message);
  return alerts.length > 0;
}
