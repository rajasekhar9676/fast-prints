import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { Clock, MapPin, Truck, Zap } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/shipping",
    defaultTitle: "Bangalore Delivery & Store Pickup Policy",
    defaultDescription:
      "Fast Prints Bengaluru delivery timings, BTM 2nd Stage store pickup hours (10 AM – 7 PM), same-day dispatch rules, and Bangalore local delivery charges.",
  });
}

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-10 space-y-8 pb-14">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Shipping &amp; Pickup</p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
          Delivery &amp; Store Pickup Policy — Bengaluru
        </h1>
        <p className="text-sm text-ink-600">
          Fast local courier delivery across Bangalore and direct counter pickup from BTM 2nd Stage.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-ink-100 bg-white p-5 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-extrabold text-ink-950">
            <Zap className="h-4 w-4 text-amber-600" /> Same-Day Printing
          </div>
          <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
            Eligible products ordered before 12:00 Noon qualify for same-day delivery or counter
            pickup within 4–6 hours in Bengaluru. Orders placed after 12:00 Noon are delivered the
            next working day.
          </p>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-5 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-extrabold text-ink-950">
            <Clock className="h-4 w-4 text-amber-600" /> Custom Production Timelines
          </div>
          <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
            20mm multicolor lanyards take 3 Days Delivery Time (50 pcs min). Calendars take 2 Days
            minimum. Custom signage and bulk offset jobs take 2–4 working days depending on finish.
          </p>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-5 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-extrabold text-ink-950">
            <MapPin className="h-4 w-4 text-amber-600" /> Walk-In Pickup (Free)
          </div>
          <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
            Collect orders free of delivery charge at Landmark 15, 20th Main Rd, opp. Metro Pillar
            154, BTM 2nd Stage, Bengaluru 560076 (Mon–Sat, 10 AM – 7 PM).
          </p>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-5 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-extrabold text-ink-950">
            <Truck className="h-4 w-4 text-amber-600" /> Bangalore Local Courier
          </div>
          <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
            Direct doorstep delivery across BTM Layout, Koramangala, HSR Layout, JP Nagar,
            Jayanagar, Indiranagar, Electronic City, and all Bengaluru pin codes.
          </p>
        </div>
      </div>

      <Link href="/products" className="btn-primary inline-flex px-5 py-2.5 text-sm">
        Browse Products
      </Link>
    </div>
  );
}
