import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/rate-card",
    defaultTitle: "Printing Rate Card & Price Calculator Bengaluru",
    defaultDescription:
      "Transparent Bengaluru printing rates with GST calculator for visiting cards, flyers, stickers, 20mm lanyards, PVC ID cards, stamps, mugs, badges & banners.",
  });
}

export default function RateCardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
