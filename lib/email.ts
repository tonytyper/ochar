import "server-only";
import { site, siteUrl } from "@/lib/site";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM;
// the postal address printed at the bottom of every email (us email law). an
// env var so the home address isn't in the public repo. never on the website
const mailingAddress = process.env.MAILING_ADDRESS?.trim();

// emails go out through resend. they stay off until there's a key, a sender,
// and a postal address to print at the bottom
export function emailEnabled() {
  return Boolean(apiKey && from && mailingAddress);
}

function escape(text: string) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export interface Email {
  to: string;
  subject: string;
  // plain sentences. each one becomes a paragraph
  paragraphs: string[];
  // a big piece of text set apart, like a discount code
  highlight?: string;
  button?: { label: string; href: string };
  // why they're getting this email, shown above the address
  reason: string;
  // a link that stops this kind of email
  unsubscribeUrl: string;
}

export async function sendEmail(email: Email) {
  if (!emailEnabled()) throw new Error("email isn't set up");

  const footer = [
    email.reason,
    `${site.legalName}, ${mailingAddress}`,
  ];
  const text = [
    ...email.paragraphs,
    ...(email.highlight ? [email.highlight] : []),
    ...(email.button ? [`${email.button.label}: ${email.button.href}`] : []),
    "",
    ...footer,
    `Unsubscribe: ${email.unsubscribeUrl}`,
  ].join("\n\n");

  const html = `<!doctype html><html><body style="margin:0;background:#f6f0e6;font-family:Georgia,serif;color:#2b1f1b">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
<p style="font-size:30px;color:#7a2834;margin:0 0 24px">ochar</p>
${email.paragraphs.map((p) => `<p style="font-size:17px;line-height:1.6;margin:0 0 16px">${escape(p)}</p>`).join("\n")}
${email.highlight ? `<p style="font-size:26px;letter-spacing:2px;text-align:center;background:#fbf8f2;border:1px dashed #a8937a;padding:16px;margin:24px 0">${escape(email.highlight)}</p>` : ""}
${email.button ? `<p style="margin:24px 0"><a href="${escape(email.button.href)}" style="background:#7a2834;color:#fbf8f2;padding:12px 24px;text-decoration:none;font-size:15px;letter-spacing:1px">${escape(email.button.label)}</a></p>` : ""}
<hr style="border:none;border-top:1px solid #e0d3bf;margin:32px 0 16px">
${footer.map((line) => `<p style="font-size:13px;color:#6f5d53;margin:0 0 6px">${escape(line)}</p>`).join("\n")}
<p style="font-size:13px;margin:0"><a href="${escape(email.unsubscribeUrl)}" style="color:#6f5d53">Unsubscribe</a></p>
</div></body></html>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email.to],
      reply_to: site.email,
      subject: email.subject,
      html,
      text,
      headers: {
        // lets mail apps show their own unsubscribe button, which posts here
        "List-Unsubscribe": `<${email.unsubscribeUrl.replace("/unsubscribe?", "/api/unsubscribe?")}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new Error(`resend ${response.status}: ${await response.text()}`);
  }
}

export function unsubscribeUrl(token: string) {
  return `${siteUrl()}/unsubscribe?t=${encodeURIComponent(token)}`;
}
