import type { Metadata } from "next";
import { Geist, Geist_Mono, Montserrat } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/cart-context";
import { getSeoSettings } from "@/lib/cms/seo-store";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();
  const googleToken =
    seo.googleVerification ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    "googleba2ea4b4ba4b1698";
  const ogImage = seo.defaultOgImage || DEFAULT_OG_IMAGE;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: "Fast Prints Bengaluru | Best Print Shop in BTM Layout & Bangalore",
      template: "%s · Fast Prints Bengaluru",
    },
    description:
      "Looking for the best printer shop in BTM Layout or Bangalore? Fast Prints (BTM 2nd Stage, opp. Metro Pillar 154) prints 300GSM visiting cards, stickers, roll-up standees, PVC ID cards, 20mm lanyards, invitations, 2027 calendars, diaries, t-shirts & flex banners with fast Bangalore delivery.",
    keywords: [
      "best print shop in BTM",
      "best printer shop in BTM Layout",
      "best print shop in Bangalore",
      "best printer shop in Bangalore",
      "print shop near me BTM 2nd Stage",
      "printing shop BTM Layout Bengaluru",
      "digital printing Bangalore",
      "visiting cards printing BTM Layout",
      "visiting cards printing Bangalore",
      "20mm multicolor lanyard tags Bangalore",
      "PVC ID card printing Bengaluru",
      "roll up standee printing Bangalore",
      "sticker printing BTM Layout",
      "flex banner printing Bangalore",
      "custom calendars diaries Bengaluru",
      "custom t-shirt printing Bangalore",
      "same day printing Bengaluru",
      "Fast Prints Bengaluru",
    ],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: SITE_URL,
      siteName: SITE_NAME,
      title: "Fast Prints Bengaluru | Best Digital Print Shop in BTM Layout & Bangalore",
      description:
        "Commercial digital & offset printing in BTM 2nd Stage, Bengaluru — visiting cards, stickers, roll-up standees, PVC ID cards, 20mm lanyards, calendars, diaries, t-shirts & flex banners.",
      images: [
        {
          url: ogImage,
          width: 1600,
          height: 538,
          alt: "Fast Prints Bengaluru — Best Print Shop in BTM Layout & Bangalore",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Fast Prints Bengaluru | Best Print Shop in BTM Layout & Bangalore",
      description:
        "Visiting cards, stickers, lanyards, ID cards, standees, calendars, diaries, t-shirts & flex banners in BTM 2nd Stage, Bengaluru.",
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    verification: {
      google: googleToken,
      other: seo.bingVerification
        ? { "msvalidate.01": seo.bingVerification }
        : undefined,
    },
    category: "business",
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white font-sans text-ink-900">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
