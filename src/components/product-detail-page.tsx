import { ProductConfigurator } from "@/components/product-configurator";
import { ProductImageGallery } from "@/components/product-image-gallery";
import { ProductInfoTabs } from "@/components/product-info-tabs";
import { getProductBySlug } from "@/lib/cms/queries";
import { formatINR } from "@/lib/currency";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo";
import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Product } from "@/types/product";
import type { Metadata } from "next";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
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

  return resolvePageMetadata({
    path: `/${product.slug}`,
    defaultTitle: title,
    defaultDescription: description,
    defaultKeywords: [
      `${product.name} Bengaluru`,
      `${product.name} Bangalore`,
      `${product.name} BTM Layout`,
      "Fast Prints Bengaluru",
      "custom printing Bangalore",
    ],
    defaultImage: product.image,
    canonicalPath: `/${product.slug}`,
  });
}

function getCategoryDisplay(product: Product) {
  const title = categoryTitles[product.category] ?? "All Products";
  const path = categoryPathMap[product.category] ?? "/products";
  return { title, path };
}

export function ProductDetailView({ product }: { product: Product }) {
  const { title: categoryTitle, path: categoryPath } = getCategoryDisplay(product);
  const turnaroundLower = (product.turnaround || "").toLowerCase();
  const supportsSameDay =
    turnaroundLower.includes("same-day") || turnaroundLower.includes("instant");

  const productJsonLd = buildProductJsonLd(product);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: categoryTitle, path: categoryPath },
    { name: product.name, path: `/${product.slug}` },
  ]);

  const moq = product.options.quantities?.[0] ?? 1;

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

      {/* 2. Balanced 2-Column Editorial Product View (Charts live right inside Gallery thumbnails!) */}
      <div className="grid gap-8 lg:grid-cols-[1.03fr_0.97fr] xl:grid-cols-[1.05fr_0.95fr] items-start">
        {/* LEFT COLUMN: Image + Chart Switcher Gallery -> Clean Overview, Features & Specifications */}
        <div className="min-w-0 space-y-6">
          <ProductImageGallery product={product} />

          {/* Studio Quality Strip */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-3">
              <Printer className="h-4 w-4 mx-auto text-ink-900 mb-1" aria-hidden />
              <p className="text-[11px] font-extrabold text-ink-950">2400 DPI Print</p>
              <p className="text-[10px] text-ink-500">Digital &amp; Offset</p>
            </div>
            <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-3">
              <ShieldCheck className="h-4 w-4 mx-auto text-emerald-700 mb-1" aria-hidden />
              <p className="text-[11px] font-extrabold text-ink-950">Prepress Audit</p>
              <p className="text-[10px] text-ink-500">Free File Check</p>
            </div>
            <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-3">
              <MapPin className="h-4 w-4 mx-auto text-ink-900 mb-1" aria-hidden />
              <p className="text-[11px] font-extrabold text-ink-950">BTM 2nd Stage</p>
              <p className="text-[10px] text-ink-500">Pickup or Courier</p>
            </div>
          </div>

          {/* Printo-Style Clear Product Description & Specifications (Zero vertical gap!) */}
          <section className="rounded-3xl border border-ink-200/80 bg-white p-5 sm:p-7 space-y-5 shadow-2xs">
            <div className="border-b border-ink-100 pb-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-amber-700">
                Product Overview &amp; Specifications
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-ink-950">
                Personalised {product.name}
              </h2>
            </div>

            <p className="text-sm text-ink-700 leading-relaxed">
              {product.description || product.shortDescription}
            </p>

            {/* Key Highlights */}
            {product.highlights && product.highlights.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-500">
                  Features &amp; Benefits
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-ink-800">
                  {product.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quick Structured Spec Grid */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-4 text-xs">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                  Starting Price
                </p>
                <p className="mt-0.5 font-extrabold text-ink-950">
                  {formatINR(product.basePrice)} (incl. GST)
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                  Minimum Order Qty
                </p>
                <p className="mt-0.5 font-extrabold text-ink-950">
                  {moq.toLocaleString("en-IN")} {moq === 1 ? "unit" : "units"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                  Available Sizes
                </p>
                <p className="mt-0.5 font-semibold text-ink-800">
                  {product.options.sizes?.length || 1} option
                  {(product.options.sizes?.length || 1) > 1 ? "s" : ""}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                  GST Tax Invoice
                </p>
                <p className="mt-0.5 font-semibold text-emerald-700">18% B2B GST Ready</p>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Sticky Printo-Style Header + Dropdown Configurator + Artwork Upload + Price Summary */}
        <div className="min-w-0 space-y-4 lg:sticky lg:top-24">
          <div className="space-y-3.5 rounded-3xl border border-ink-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={categoryPath}
                className="rounded-full bg-[#faf8f4] border border-ink-200/90 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink-700 hover:border-ink-400 hover:text-ink-950 transition"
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

            {/* Turnaround / Store Hours Pill */}
            {supportsSameDay ? (
              <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] px-4 py-3 text-xs flex items-start gap-2.5">
                <Zap className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                <p className="text-ink-800 leading-relaxed">
                  <strong className="text-ink-950">Same-Day Delivery in Bengaluru:</strong> Order before{" "}
                  <strong className="text-ink-950">2:00 PM</strong> (Store Open 10 AM – 7 PM Mon–Sat) for 4–6 hr dispatch or BTM pickup.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] px-4 py-3 text-xs flex items-start gap-2.5">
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

      {/* 3. Full-Width Materials Matrix & Product FAQs */}
      <ProductInfoTabs product={product} />
    </div>
  );
}
