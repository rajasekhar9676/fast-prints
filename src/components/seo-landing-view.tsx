import { ProductCard } from "@/components/product-card";
import { resolveCategoryHref } from "@/lib/seo";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/contact";
import type { SiteSettings } from "@/types/admin";
import type { Product, ProductCategory } from "@/types/product";
import type { CustomSeoPage } from "@/types/seo";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

type SeoLandingViewProps = {
  page: CustomSeoPage;
  products: Product[];
  categories: ProductCategory[];
  settings: SiteSettings;
};

export function SeoLandingView({
  page,
  products,
  categories,
  settings,
}: SeoLandingViewProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const linkedProducts = page.linkedProductSlugs.length
    ? page.linkedProductSlugs
        .map((slug) => products.find((p) => p.slug === slug))
        .filter((p): p is Product => Boolean(p))
    : products.filter((p) => p.popular || p.bestseller).slice(0, 8);

  const linkedCategories = page.linkedCategorySlugs
    .map((slug) => categories.find((c) => c.id === slug))
    .filter((c): c is ProductCategory => Boolean(c));

  const bodyParagraphs = page.bodyContent
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: page.h1Title, path: `/${page.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-9 space-y-10 pb-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-[#131110] px-6 py-10 text-white sm:px-10 sm:py-14 border border-white/10 shadow-xl">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/15 px-3.5 py-1 text-xs font-bold text-amber-300">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            <span>
              {page.targetArea || "Bengaluru"} · BTM 2nd Stage Print Studio
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-white">
            {page.h1Title}
          </h1>

          {page.intro ? (
            <p className="text-sm sm:text-base md:text-lg text-neutral-300 leading-relaxed max-w-3xl">
              {page.intro}
            </p>
          ) : null}

          {page.highlights.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {page.highlights.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-neutral-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" aria-hidden />
                  {item}
                </span>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <a
              href="#linked-products"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-5 py-3 text-xs sm:text-sm font-extrabold text-ink-950 transition shadow-md"
            >
              <span>Explore Print Products</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={whatsappHref(
                settings.whatsapp,
                `Hi Fast Prints! I found your page ${page.h1Title} and would like a quote.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-5 py-3 text-xs sm:text-sm font-bold text-emerald-200 transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Quote</span>
            </a>
            <a
              href={telHref(settings.phone)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 px-4 py-3 text-xs sm:text-sm font-bold text-white transition"
            >
              <Phone className="h-4 w-4 text-amber-400" />
              <span>{settings.phone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Linked Categories Strip */}
      {linkedCategories.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            <span>Shop by Department</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {linkedCategories.map((cat) => (
              <Link
                key={cat.id}
                href={resolveCategoryHref(cat.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-ink-900 shadow-2xs hover:border-amber-400 hover:bg-amber-50/50 transition"
              >
                <span>{cat.name}</span>
                <ArrowRight className="h-3.5 w-3.5 text-amber-600" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Linked Products Grid */}
      <section id="linked-products" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink-200/80 pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Fast Prints Bengaluru Catalogue
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-ink-950">
              Order Online — {page.targetArea || "Bengaluru"}
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-ink-900 hover:text-amber-600"
          >
            <span>View all products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
          {linkedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryMap.get(product.category)?.name}
            />
          ))}
        </div>
      </section>

      {/* SEO Body Content + BTM Store Visit Box */}
      <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-2xl border border-ink-200/80 bg-white p-6 sm:p-8 space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold text-ink-950">
            Why Businesses Choose Fast Prints in {page.targetArea || "Bengaluru"}
          </h2>

          {bodyParagraphs.length > 0 ? (
            <div className="space-y-3 text-sm leading-relaxed text-ink-700">
              {bodyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          ) : (
            <div className="space-y-3 text-sm leading-relaxed text-ink-700">
              <p>
                Fast Prints combines commercial digital &amp; offset presses, large-format eco-solvent
                printers, and precision finishing right at Landmark 15, 20th Main Road, BTM 2nd
                Stage, Bengaluru — serving startups, retail outlets, schools, hospitals, and
                corporate teams across Bangalore.
              </p>
              <p>
                Order visiting cards, waterproof stickers, PVC ID cards, 20mm multicolor lanyards,
                roll-up standees, bill books, and 2027 desk calendars with free artwork prepress
                verification and 18% GST tax invoices.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-6 space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
            Walk-In Counter &amp; Dispatch
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-ink-950">
            {settings.businessName}
          </h3>
          <div className="space-y-2.5 text-xs sm:text-sm text-ink-700">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden />
              <div>
                {settings.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-amber-600 shrink-0" aria-hidden />
              <span>Mon–Sat · 10:00 AM – 7:00 PM (Same-Day Cutoff: 2:00 PM)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden />
              <span>18% GST Tax Invoice Ready on Every Order</span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-2.5">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink-950 px-4 py-2 text-xs font-bold text-white hover:bg-ink-800"
            >
              Directions &amp; Contact
            </Link>
            <Link
              href="/rate-card"
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-4 py-2 text-xs font-bold text-ink-900 hover:bg-ink-50"
            >
              Official Rate Card
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
