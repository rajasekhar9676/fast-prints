import type { SiteSettings } from "@/types/admin";
import { telHref, whatsappHref } from "@/lib/contact";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  Sparkles,
} from "lucide-react";
import Image from "next/image";

export function MaintenanceView({ settings }: { settings: SiteSettings }) {
  const whatsappLink = whatsappHref(
    settings.whatsapp,
    "Hi Fast Prints Team, I saw the website is coming soon / under upgrade and would like to place a print order.",
  );

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white text-ink-950">
      {/* Subtle studio ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-44 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-brand-200/35 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-amber-100/45 blur-3xl"
      />

      {/* Minimal Header */}
      <header className="relative z-10 border-b border-ink-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Image
            src="/images/logo/fastprints-official-logo.png"
            alt={settings.businessName}
            width={190}
            height={48}
            priority
            className="h-8 sm:h-9 w-auto object-contain"
          />
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/80 bg-brand-50 px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-ink-900">
            <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
            Coming Soon · Store Upgrade
          </span>
        </div>
      </header>

      {/* Main Coming Soon Showcase */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="w-full max-w-3xl space-y-8 text-center">
          {/* Status Icon + Heading */}
          <div className="space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-ink-200 bg-white shadow-sm">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-ink-950">
                <Printer className="h-5 w-5" aria-hidden />
                <span className="absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-ink-950 text-brand-400">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden />
                </span>
              </div>
            </div>

            <p className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-ink-600 shadow-2xs">
              Fast Prints Bengaluru · BTM 2nd Stage
            </p>

            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-5xl font-extrabold tracking-tight text-ink-950 leading-[1.12]">
              New Online Store{" "}
              <span className="underline decoration-brand-500 decoration-4 underline-offset-4">
                Coming Soon
              </span>
            </h1>

            <p className="mx-auto max-w-xl text-sm sm:text-base text-ink-600 leading-relaxed">
              We&apos;re upgrading our website to bring you an even smoother print ordering
              experience. Need printing right now? Our BTM 2nd Stage studio is{" "}
              <strong className="text-ink-950">open as usual</strong> — order directly via
              WhatsApp, call us, or email your artwork!
            </p>
          </div>

          {/* Service Highlights */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-ink-700">
            <span className="rounded-full border border-ink-200/80 bg-white px-3.5 py-1.5 shadow-2xs">
              Visiting Cards &amp; Stationery
            </span>
            <span className="rounded-full border border-ink-200/80 bg-white px-3.5 py-1.5 shadow-2xs">
              Stickers, Labels &amp; Standees
            </span>
            <span className="rounded-full border border-ink-200/80 bg-white px-3.5 py-1.5 shadow-2xs">
              ID Cards, Lanyards &amp; Gifts
            </span>
          </div>

          {/* Direct Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-500 hover:bg-brand-400 px-6 py-3.5 text-sm font-extrabold text-ink-950 shadow-sm transition-all active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              <span>Order via WhatsApp</span>
            </a>

            <a
              href={telHref(settings.phone)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-ink-200 bg-white hover:border-ink-400 hover:bg-ink-50 px-5 py-3.5 text-sm font-bold text-ink-900 transition"
            >
              <Phone className="h-4 w-4 text-ink-700" aria-hidden />
              <span>{settings.phone}</span>
            </a>

            <a
              href={`mailto:${settings.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-ink-200 bg-white hover:border-ink-400 hover:bg-ink-50 px-5 py-3.5 text-sm font-bold text-ink-900 transition"
            >
              <Mail className="h-4 w-4 text-ink-700" aria-hidden />
              <span>Email Artwork</span>
            </a>
          </div>

          {/* Store Timings & Location Card */}
          <div className="grid gap-4 sm:grid-cols-3 text-left pt-2">
            <div className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-2xs space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ink-950">
                <Clock className="h-4 w-4 text-brand-600" aria-hidden />
                <span>Store Hours</span>
              </div>
              <p className="text-xs font-bold text-ink-900">10:00 AM – 7:00 PM</p>
              <p className="text-[11px] text-ink-500">Monday to Saturday · Same-day pickup</p>
            </div>

            <div className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-2xs space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ink-950">
                <MapPin className="h-4 w-4 text-brand-600" aria-hidden />
                <span>BTM 2nd Stage Studio</span>
              </div>
              <p className="text-[11px] text-ink-600 leading-relaxed">
                Landmark 15, 20th Main Rd, opp. Metro Pillar 154, Bengaluru 560076
              </p>
            </div>

            <div className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-2xs space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ink-950">
                <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden />
                <span>Direct Order Desk</span>
              </div>
              <p className="text-xs font-bold text-ink-900">{settings.whatsapp}</p>
              <p className="text-[11px] text-ink-500 truncate">{settings.email}</p>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="relative z-10 border-t border-ink-100 bg-white py-5">
        <div className="mx-auto flex max-w-5xl flex-col sm:flex-row items-center justify-between gap-2 px-6 text-xs text-ink-500">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <p>Visiting Cards · Stationery · Stickers · Banners · Personalised Gifts</p>
        </div>
      </footer>
    </div>
  );
}
