import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/cms/queries";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/contact",
    defaultTitle: "Contact & Store Location — BTM 2nd Stage, Bengaluru",
    defaultDescription:
      "Visit Fast Prints Bengaluru at Landmark 15, 20th Main Rd, opp. Metro Pillar 154, BTM 2nd Stage. Call or WhatsApp +91 63669 12357 for printing & urgent orders.",
  });
}

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-7 space-y-12 pb-8">
      <section className="space-y-3">
        <p className="text-sm font-bold uppercase tracking-wider text-brand-700">Visit & call</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-ink-950">
          Contact {settings.businessName}
        </h1>
        <p className="max-w-2xl text-lg text-ink-600">
          Walk in with a thumb drive, email print files, or call ahead for rush slots — we&apos;re easy to find opposite Metro Pillar 154.
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6 rounded-3xl border border-ink-100 bg-white p-8 shadow-sm">
          <div className="flex gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-ink-950">
              <MapPin className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <h2 className="font-[family-name:var(--font-display)] font-bold text-ink-950">Address</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">
                {settings.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-brand-400">
              <Phone className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <h2 className="font-[family-name:var(--font-display)] font-bold text-ink-950">Phone</h2>
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="mt-2 inline-block text-lg font-bold text-brand-700 hover:text-brand-800">
                {settings.phone}
              </a>
            </div>
          </div>

          <div className="flex gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-ink-200 bg-ink-50 text-ink-800">
              <Mail className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <h2 className="font-[family-name:var(--font-display)] font-bold text-ink-950">Email</h2>
              <p className="mt-2 text-sm text-ink-600">
                Send print-ready PDFs to{" "}
                <a href={`mailto:${settings.email}`} className="font-semibold text-brand-700 hover:underline">
                  {settings.email}
                </a>
                {" "}or WhatsApp{" "}
                <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} className="font-semibold text-brand-700 hover:underline">
                  {settings.whatsapp}
                </a>
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-900 border border-amber-300">
              <Clock className="h-6 w-6 text-amber-700" aria-hidden />
            </span>
            <div>
              <h2 className="font-[family-name:var(--font-display)] font-bold text-ink-950">Store Timings</h2>
              <p className="mt-1 text-sm font-extrabold text-brand-800">
                10:00 AM – 7:00 PM
              </p>
              <p className="text-xs text-ink-500">
                Monday to Saturday · Walk-ins &amp; pickup welcomed
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/products" className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-950 hover:bg-brand-400">
              Browse shop
            </Link>
            <Link href="/cart" className="rounded-xl border border-ink-200 px-5 py-2.5 text-sm font-bold text-ink-950 hover:border-brand-400">
              View cart
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-ink-200 shadow-lg">
          <iframe
            title="Fast Prints Bengaluru location"
            src={settings.mapEmbedUrl}
            className="h-[min(420px,70vh)] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <section className="rounded-2xl border border-ink-100 bg-cream px-6 py-8 md:px-10">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink-950">Parking & access</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-700">{settings.parkingNote}</p>
      </section>
    </div>
  );
}
