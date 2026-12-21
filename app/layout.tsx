import type { Metadata, Viewport } from "next";
import {
  EB_Garamond,
  Fondamento,
  Noto_Serif_Armenian,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import CartDrawer from "@/app/components/cartdrawer";
import ChatAssistant from "@/app/components/chatassistant";
import ClubPopup from "@/app/components/clubpopup";
import CookieNotice from "@/app/components/cookienotice";
import Footer from "@/app/components/footer";
import Navbar from "@/app/components/navbar";
import { clubOpen } from "@/lib/club";
import { getProducts } from "@/lib/products";
import { site, siteUrl } from "@/lib/site";
import { checkoutEnabled } from "@/lib/stripe";
import "./globals.css";

// the cart drawer on every page shows current prices and stock
export const revalidate = 300;

// the face on the soap boxes, for the logo, headings and bar names
const fondamento = Fondamento({
  variable: "--font-fondamento",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

// for everything you read
const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

// only for the word օճառ. not preloaded, so it's only fetched where it shows
const armenian = Noto_Serif_Armenian({
  variable: "--font-noto-armenian",
  subsets: ["armenian"],
  weight: "400",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${site.legalName} | Handmade Armenian Soap from Las Vegas`,
    template: `%s | ${site.legalName}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.legalName,
    locale: "en_US",
  },
  // each page names its own address on the main domain, so copies at a vercel
  // address don't count as a second site
  alternates: { canonical: "./" },
};

export const viewport: Viewport = {
  themeColor: "#f6f0e6",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const products = await getProducts();
  const club = clubOpen();

  return (
    <html
      lang="en"
      className={`${fondamento.variable} ${garamond.variable} ${armenian.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer clubOpen={club} />
        <CartDrawer products={products} checkoutEnabled={checkoutEnabled()} />
        <ChatAssistant products={products} clubOpen={club} />
        <CookieNotice />
        {club && <ClubPopup />}
        {/* visitor counts without cookies or personal data */}
        <Analytics />
      </body>
    </html>
  );
}
