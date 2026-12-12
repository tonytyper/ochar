import { NextResponse, type NextRequest } from "next/server";
import { emailEnabled, sendEmail, unsubscribeUrl } from "@/lib/email";
import { getProducts } from "@/lib/products";
import { siteUrl } from "@/lib/site";
import { getSupabaseAdmin } from "@/lib/supabase";

// vercel runs this once a day (vercel.json). it emails everyone who asked to
// hear when a curing or sold-out bar is ready, once that bar can be bought
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase || !emailEnabled()) {
    return NextResponse.json({ sent: 0, note: "email or database isn't set up" });
  }

  const { data: alerts, error } = await supabase
    .from("restock_alerts")
    .select("id, email, product_slug, token")
    .is("notified_at", null)
    .limit(200);
  if (error) {
    console.error("couldn't read restock alerts:", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const products = await getProducts();
  let sent = 0;
  for (const alert of alerts) {
    const product = products.find((p) => p.slug === alert.product_slug);
    if (!product?.in_stock) continue;
    try {
      await sendEmail({
        to: alert.email,
        subject: `${product.title} is ready`,
        paragraphs: [
          `Good news: ${product.title} is cured, boxed and ready to send.`,
          "Batches are small, so it may not last long.",
        ],
        button: { label: `See ${product.title}`, href: `${siteUrl()}/shop/${product.slug}` },
        reason: `You’re getting this one email because you asked us to tell you when ${product.title} was ready.`,
        unsubscribeUrl: unsubscribeUrl(alert.token),
      });
      await supabase
        .from("restock_alerts")
        .update({ notified_at: new Date().toISOString() })
        .eq("id", alert.id);
      sent++;
    } catch (sendError) {
      console.error(`couldn't send restock email ${alert.id}:`, sendError);
    }
  }

  return NextResponse.json({ sent });
}
