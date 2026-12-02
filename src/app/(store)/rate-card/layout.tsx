import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Printing Rate Card & Price Calculator Bengaluru",
  description:
    "Transparent Bengaluru printing rates with GST calculator for visiting cards, 13x19 sheets, stickers, 20mm lanyards, PVC ID cards, stamps, mugs, badges & banners.",
  alternates: {
    canonical: "/rate-card",
  },
};

export default function RateCardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
