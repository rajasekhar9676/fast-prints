"use client";

import Image from "next/image";
import Link from "next/link";
import { useStoreData } from "@/context/store-data-context";
import { telHref } from "@/lib/contact";

type FooterSeoLink = {
  slug: string;
  label: string;
};

export function SiteFooter({ seoLinks = [] }: { seoLinks?: FooterSeoLink[] }) {
  const { settings } = useStoreData();

  return (
    <footer className="mt-auto border-t border-ink-200 bg-white text-ink-900">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-14 sm:py-16 md:grid-cols-4">
        {/* Column 1: Brand & Contact Info */}
        <div>
          <div className="mb-4 inline-block">
            <Image
              src="/images/logo/fastprints-official-logo.png"
              alt="Fast Prints"
              width={200}
              height={50}
              className="h-8 w-auto object-contain"
            />
          </div>
          <p className="text-sm leading-relaxed text-ink-600">
            <span className="font-semibold text-ink-950">{settings.businessName}</span>
            <br />
            {settings.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <span className="block mt-2">Email: {settings.email}</span>
            <span className="block">
              Contact:{" "}
              <a href={telHref(settings.phone)} className="hover:text-ink-950 transition-colors">
                {settings.phone}
              </a>
            </span>
          </p>
        </div>

        {/* Column 2: Company */}
        <div>
          <h3 className="mb-4 text-base font-bold text-ink-950">Company</h3>
          <ul className="space-y-2 text-sm text-ink-600">
            <li>
              <Link href="/about" className="hover:text-ink-950 transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-ink-950 transition-colors">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-ink-950 transition-colors">
                Store Locator
              </Link>
            </li>
            <li>
              <Link href="/rate-card" className="hover:text-ink-950 transition-colors">
                Official Rate Card
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Shop */}
        <div>
          <h3 className="mb-4 text-base font-bold text-ink-950">Shop</h3>
          <ul className="space-y-2 text-sm text-ink-600">
            <li>
              <Link href="/rollup-standees" className="hover:text-ink-950 transition-colors">
                Promotional Display &amp; Standees
              </Link>
            </li>
            <li>
              <Link href="/stickers-labels" className="hover:text-ink-950 transition-colors">
                Custom Stickers &amp; Packaging
              </Link>
            </li>
            <li>
              <Link href="/table-calendars" className="hover:text-ink-950 transition-colors">
                Stationery &amp; Desk Calendars
              </Link>
            </li>
            <li>
              <Link href="/brochures" className="hover:text-ink-950 transition-colors">
                Marketing Collateral &amp; Brochures
              </Link>
            </li>
            <li>
              <Link href="/gold-stickers" className="hover:text-ink-950 transition-colors">
                Gold Foil &amp; Die-Cut Stickers
              </Link>
            </li>
            <li>
              <Link href="/photo-frames" className="hover:text-ink-950 transition-colors">
                Photo Frames &amp; Keepsakes
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Policies */}
        <div>
          <h3 className="mb-4 text-base font-bold text-ink-950">Policies</h3>
          <ul className="space-y-2 text-sm text-ink-600">
            <li>
              <Link href="/shipping" className="hover:text-ink-950 transition-colors">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-ink-950 transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-ink-950 transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-ink-950 transition-colors">
                Help &amp; FAQ
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Custom SEO / Local Search Internal Links */}
      {seoLinks.length > 0 ? (
        <div className="border-t border-ink-100 bg-ink-50/40 py-5">
          <div className="mx-auto max-w-7xl px-6 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
              Popular Bengaluru Print Guides
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-600">
              {seoLinks.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className="hover:text-ink-950 hover:underline transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Bottom Sub-Footer */}
      <div className="border-t border-ink-200/80 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 text-xs text-ink-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <p className="text-ink-600 font-medium">
            Same-Day Dispatch &amp; Express Counter Pickup in Bengaluru
          </p>
        </div>
      </div>
    </footer>
  );
}
