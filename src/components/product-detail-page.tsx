import { ProductConfigurator } from "@/components/product-configurator";
import { ProductImageGallery } from "@/components/product-image-gallery";
import { ProductInfoTabs } from "@/components/product-info-tabs";
import { ProductVisualCharts } from "@/components/product-visual-charts";
import { getDesignGuidelines } from "@/lib/design-guidelines";
import { getProductBySlug } from "@/lib/cms/queries";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo";
import type { Product } from "@/types/product";
import type { Metadata } from "next";
import {
  ChevronRight,
  Clock,
  FileCheck,
  MapPin,
  Printer,
  ShieldCheck,
  Star,
  Zap,
} from "lucide-react";
import Link from "next/link";

const categoryTitles: Record<string, string> = {
  "business-essentials": "Visiting Cards",
  "marketing-materials": "Flyers & Brochures",
  "marketing-collateral": "Flyers & Brochures",
  "photo-gifts": "Personalised Gifts",
  "photo-gifting": "Personalised Gifts",
  "large-format": "Banners & Signages",
  "signage-displays": "Boards & Signs",
  stationery: "Office Stationery",
  packaging: "Stickers & Labels",
  apparel: "Personalised Gifts",
  "apparel-promotional": "Personalised Gifts",
  events: "Flyers & Brochures",
  "digital-prints": "Office Stationery",
};

const categoryPathMap: Record<string, string> = {
  "business-essentials": "/category/visiting-cards",
  "marketing-materials": "/flyers-brochures",
  "marketing-collateral": "/flyers-brochures",
  "photo-gifts": "/personalised-gifts",
  "photo-gifting": "/personalised-gifts",
  "large-format": "/banners-standees",
  "signage-displays": "/boards-signs",
  stationery: "/office-stationery",
  packaging: "/stickers-labels",
  apparel: "/personalised-gifts",
  "apparel-promotional": "/personalised-gifts",
  events: "/flyers-brochures",
  "digital-prints": "/office-stationery",
};

export async function generateProductMetadata(slug: string): Promise<Metadata> {
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = `${product.name} Printing in Bengaluru | From ₹${product.basePrice}`;
  const description = `${product.shortDescription} Order ${product.name} online from Fast Prints BTM 2nd Stage, Bengaluru. Turnaround: ${product.turnaround}.`;

  return {
    title,
    description,
    keywords: [
      `${product.name} Bengaluru`,
      `${product.name} Bangalore`,
      `${product.name} BTM Layout`,
      "Fast Prints Bengaluru",
      "custom printing Bangalore",
    ],
    alternates: {
      canonical: `/${product.slug}`,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/${product.slug}`,
      images: product.image
        ? [
            {
              url: product.image,
              alt: product.name,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

function getCategoryDisplay(product: Product): { title: string; path: string } {
  const s = product.slug.toLowerCase();
  if (s === "visiting-cards" || s === "rounded-visiting-cards" || s === "premium-visiting-cards") {
    return { title: "Visiting Cards", path: "/category/visiting-cards" };
  }
  if (s.includes("calendar") || s.includes("diar")) {
    return { title: "Calendars & Diaries", path: "/calendars-diaries" };
  }
  if (product.category === "business-essentials") {
    return { title: "Office Stationery", path: "/office-stationery" };
  }
  return {
    title: categoryTitles[product.category] || "Printing Services",
    path: categoryPathMap[product.category] || `/category/${product.category}`,
  };
}

export function ProductDetailView({ product }: { product: Product }) {
  const { title: categoryTitle, path: categoryPath } = getCategoryDisplay(product);
  const turnaroundLower = (product.turnaround || "").toLowerCase();
  const supportsSameDay = turnaroundLower.includes("same-day") || turnaroundLower.includes("instant");
  const guidelines = getDesignGuidelines(product);

  const productJsonLd = buildProductJsonLd(product);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: categoryTitle, path: categoryPath },
    { name: product.name, path: `/${product.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* 1. Clean Breadcrumb Trail */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-ink-500 sm:mb-7 sm:text-sm"
      >
        <Link href="/" className="hover:text-ink-950 font-medium">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-ink-400" aria-hidden />
        <Link href="/products" className="hover:text-ink-950 font-medium">
          Products
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-ink-400" aria-hidden />
        <Link href={categoryPath} className="hover:text-ink-950 font-medium">
          {categoryTitle}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-ink-400" aria-hidden />
        <span className="font-semibold text-ink-950 truncate max-w-[220px] sm:max-w-none">
          {product.name}
        </span>
      </nav>

      {/* 2. Printo-Style 2-Column Product Hero */}
      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] xl:grid-cols-[1.08fr_0.92fr] items-start">
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-4">
          <ProductImageGallery
            primaryImage={product.image}
            gallery={product.gallery}
            productName={product.name}
            badge={product.badge}
            turnaround={product.turnaround}
          />

          {/* Compact 3-Pillar Print Studio Trust Strip */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl border border-ink-200/80 bg-white p-3 shadow-2xs">
              <Printer className="h-4 w-4 mx-auto text-ink-700 mb-1" aria-hidden />
              <p className="text-[11px] font-extrabold text-ink-950">2400 DPI Print</p>
              <p className="text-[10px] text-ink-500">Digital &amp; Offset</p>
            </div>
            <div className="rounded-2xl border border-ink-200/80 bg-white p-3 shadow-2xs">
              <ShieldCheck className="h-4 w-4 mx-auto text-emerald-600 mb-1" aria-hidden />
              <p className="text-[11px] font-extrabold text-ink-950">Prepress Check</p>
              <p className="text-[10px] text-ink-500">Verified Before Print</p>
            </div>
            <div className="rounded-2xl border border-ink-200/80 bg-white p-3 shadow-2xs">
              <MapPin className="h-4 w-4 mx-auto text-ink-700 mb-1" aria-hidden />
              <p className="text-[11px] font-extrabold text-ink-950">BTM Layout</p>
              <p className="text-[10px] text-ink-500">Pickup or Courier</p>
            </div>
          </div>

          {/* Branded Size Blueprints, Verification Notes & Colorful Guidelines */}
          <ProductVisualCharts product={product} />

          {/* Design Guidelines Card directly under gallery to fill left column cleanly */}
          <div className="rounded-3xl border border-ink-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-3">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
                  Design Guidelines &amp; Artwork Specs
                </h2>
                <p className="text-[11px] sm:text-xs text-ink-500 mt-0.5">
                  Print-ready setup for sharp edges and accurate color
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                <FileCheck className="h-3 w-3" /> Free Prepress Check
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {guidelines.map((g, idx) => (
                <div
                  key={g.label}
                  className="rounded-2xl border border-ink-100 bg-ink-50/50 p-3.5 space-y-1"
                >
                  <p className="text-xs font-extrabold text-ink-950">
                    {idx + 1}. {g.label}
                  </p>
                  <p className="text-[11px] sm:text-xs text-ink-600 leading-relaxed">{g.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Clean Printo-Style Header + Compact Highlights + Interactive Configurator */}
        <div className="min-w-0 space-y-4">
          <div className="space-y-3.5 rounded-3xl border border-ink-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={categoryPath}
                className="rounded-full bg-white border border-ink-200 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink-700 hover:border-ink-400 hover:text-ink-950 transition"
              >
                {categoryTitle}
              </Link>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-700">
                <div className="flex text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                </div>
                <span className="font-bold">{product.rating ?? 4.9}</span>
                <span className="text-ink-400 font-normal">({product.reviewCount ?? 420} reviews)</span>
              </div>
            </div>

            <div>
              <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-ink-950 leading-tight">
                {product.name}
              </h1>
              {product.shortDescription && (
                <p className="mt-1.5 text-xs sm:text-sm text-ink-600 font-medium leading-relaxed">
                  {product.shortDescription}
                </p>
              )}
            </div>

            {/* Compact Key Spec Bullets (Full description, guidelines & FAQs live cleanly in tabs below) */}
            {product.highlights && product.highlights.length > 0 && (
              <ul className="space-y-1.5 border-t border-ink-100 pt-3 text-xs sm:text-[13px] text-ink-700">
                {product.highlights.slice(0, 4).map((highlight, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-brand-600 font-black leading-tight">•</span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Turnaround / Same-Day Delivery Pill */}
            {supportsSameDay ? (
              <div className="rounded-2xl border border-ink-200 bg-white px-4 py-3 text-xs flex items-start gap-2.5">
                <Zap className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                <p className="text-ink-800 leading-relaxed">
                  <strong className="text-ink-950">Same-Day Delivery in Bengaluru:</strong> Order before{" "}
                  <strong className="text-ink-950">2:00 PM</strong> (Store Open 10 AM – 7 PM Mon–Sat) for 4–6 hr dispatch or BTM pickup.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-ink-200 bg-white px-4 py-3 text-xs flex items-start gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-ink-700 mt-0.5" />
                <p className="text-ink-800 leading-relaxed">
                  <strong className="text-ink-950">Production Time:</strong> {product.turnaround || "2–3 working days"} · Store hours 10:00 AM – 7:00 PM (Mon–Sat).
                </p>
              </div>
            )}
          </div>

          <ProductConfigurator product={product} />
        </div>
      </div>

      {/* 3. Tabbed Overview / Materials & Specs / FAQs */}
      <ProductInfoTabs product={product} />
    </div>
  );
}
