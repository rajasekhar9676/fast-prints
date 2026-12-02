import type { Metadata } from "next";
import { Geist, Geist_Mono, Montserrat } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/cart-context";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Fast Prints Bengaluru | Digital Printing, Visiting Cards, Lanyards & Signage",
    template: "%s · Fast Prints Bengaluru",
  },
  description:
    "Fast Prints Bengaluru (BTM 2nd Stage) — 300GSM visiting cards, die-cut stickers, roll-up standees, PVC ID cards, 20mm multicolor lanyards, holders, invitations, 2027 calendars, diaries, t-shirts & flex banners with fast Bangalore delivery.",
  keywords: [
    "printing Bengaluru",
    "print shop Bangalore",
    "BTM Layout printing",
    "visiting cards printing Bangalore",
    "business cards Bengaluru",
    "20mm multicolor lanyard tags Bangalore",
    "PVC ID card printing Bengaluru",
    "roll up standee printing Bangalore",
    "stickers printing Bengaluru",
    "flex banners printing Bangalore",
    "custom calendars diaries Bangalore",
    "custom t-shirt printing Bengaluru",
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
    title: "Fast Prints Bengaluru | Commercial Digital Printing & Signage",
    description:
      "Order visiting cards, stickers, roll-up standees, PVC ID cards, lanyards, invitations, calendars, diaries, t-shirts & banners online from BTM 2nd Stage, Bengaluru.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1600,
        height: 538,
        alt: "Fast Prints Bengaluru — Printing, Signage & Corporate Merchandise",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fast Prints Bengaluru | Printing, Signage & Merchandise",
    description:
      "Commercial digital printing, visiting cards, lanyards, ID cards, standees, banners & custom corporate gifting in Bengaluru.",
    images: [DEFAULT_OG_IMAGE],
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
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "googleba2ea4b4ba4b1698",
  },
  category: "business",
};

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
