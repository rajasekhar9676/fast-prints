import { getSettings } from "@/lib/cms/queries";
import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { Award, CheckCircle2, MapPin, Printer, ShieldCheck, Truck } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/about",
    defaultTitle: "About Fast Prints — Digital & Offset Print Shop in BTM Layout, Bangalore",
    defaultDescription:
      "Fast Prints Bengaluru (BTM 2nd Stage, opp. Metro Pillar 154) is a trusted commercial digital & offset print shop serving BTM Layout, Koramangala, HSR Layout, JP Nagar, Jayanagar & Bangalore since 2018.",
  });
}

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10 space-y-12 pb-14">
      <section className="rounded-3xl bg-[#131110] px-6 py-12 text-white md:px-12 md:py-16 space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
          <MapPin className="h-3.5 w-3.5" />
          BTM 2nd Stage, Bengaluru · Est. 2018
        </span>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold leading-tight">
          About {settings.businessName} — Print Shop in BTM Layout, Bangalore
        </h1>
        <p className="max-w-3xl text-sm sm:text-base text-white/80 leading-relaxed">
          Located on 20th Main Road (opposite Metro Pillar 154, below Canara Bank) in BTM 2nd
          Stage, Fast Prints combines industrial digital presses, multicolor offset printing,
          large-format eco-solvent &amp; flex machines, and in-house finishing under one roof.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-2xs space-y-2.5">
          <Printer className="h-7 w-7 text-amber-600" />
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-ink-950">
            All Printing Under One Roof
          </h2>
          <p className="text-sm text-ink-600 leading-relaxed">
            Visiting cards, die-cut stickers, roll-up standees, PVC ID cards, 20mm multicolor
            lanyards, card holders, wedding invitations, 2027 calendars, diaries, t-shirts, and
            outdoor flex banners.
          </p>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-2xs space-y-2.5">
          <Truck className="h-7 w-7 text-amber-600" />
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-ink-950">
            Serving All of Bangalore
          </h2>
          <p className="text-sm text-ink-600 leading-relaxed">
            Walk in at BTM 2nd Stage or schedule fast courier dispatch to Koramangala, HSR Layout,
            Jayanagar, JP Nagar, Bannerghatta Road, Electronic City, Indiranagar, and Whitefield.
          </p>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-2xs space-y-2.5">
          <ShieldCheck className="h-7 w-7 text-amber-600" />
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-ink-950">
            Prepress Check &amp; GST Billing
          </h2>
          <p className="text-sm text-ink-600 leading-relaxed">
            Every order receives a free artwork check for bleed, margins, and resolution plus
            official 18% GST tax invoices for corporate input credit.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-ink-100 bg-[#f8f6f0] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-ink-950 flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-600" />
            Ready to print with us?
          </h2>
          <p className="text-sm text-ink-600">
            Explore our full printing catalogue or call {settings.phone} for bulk pricing.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/products" className="btn-primary px-5 py-2.5 text-sm">
            Browse Products
          </Link>
          <Link href="/contact" className="btn-secondary px-5 py-2.5 text-sm">
            Visit BTM Store
          </Link>
        </div>
      </section>
    </div>
  );
}
