import { ProductConfigurator } from "@/components/product-configurator";
import { ProductImageGallery } from "@/components/product-image-gallery";
import { getProductBySlug } from "@/lib/cms/queries";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo";
import type { Product } from "@/types/product";
import type { Metadata } from "next";
import {
  ChevronRight,
  Clock,
  MapPin,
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

const idealForMap: Record<string, string> = {
  "business-essentials": "Startups, Corporate Teams, Consultants & Retail Stores",
  "marketing-materials": "Marketing Campaigns, Product Promotions, Events & Exhibitions",
  "marketing-collateral": "Marketing Campaigns, Product Promotions, Events & Exhibitions",
  "large-format": "Storefront Signages, Retail Displays, Trade Shows & Outdoor Branding",
  "signage-displays": "Storefront Signages, Retail Displays, Trade Shows & Outdoor Branding",
  packaging: "Ecommerce Packaging, Shipping, Corporate Dispatch & Product Delivery",
  apparel: "Corporate Uniforms, Tech Conferences, College Fests & Team Events",
  "apparel-promotional": "Corporate Uniforms, Tech Conferences, College Fests & Team Events",
  "photo-gifts": "Personalized Gifting, Employee Welcome Kits & Client Appreciation",
  "photo-gifting": "Personalized Gifting, Employee Welcome Kits & Client Appreciation",
  stationery: "Offices, Schools, Accounting Departments & Executive Desks",
  events: "Seminars, Conferences, Expos, Weddings & Festivals",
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

export function ProductDetailView({ product }: { product: Product }) {
  const categoryTitle = categoryTitles[product.category] || "Printing Services";
  const categoryPath = categoryPathMap[product.category] || `/category/${product.category}`;
  const turnaroundLower = (product.turnaround || "").toLowerCase();
  const supportsSameDay = turnaroundLower.includes("same-day") || turnaroundLower.includes("instant");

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
      {/* 1. Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-ink-500 sm:mb-6 sm:text-sm"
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
        <span className="font-semibold text-ink-950 truncate max-w-[200px] sm:max-w-none">{product.name}</span>
      </nav>

      {/* 2. Main 2-Column Product Grid */}
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] xl:grid-cols-[1.15fr_0.85fr] items-start">
        {/* LEFT COLUMN: Clean Image Showcase & Single-Row Thumbnails */}
        <div className="space-y-5">
          <ProductImageGallery
            primaryImage={product.image}
            gallery={product.gallery}
            productName={product.name}
            badge={product.badge}
            turnaround={product.turnaround}
          />

          {/* Left Column Storefront Badges */}
          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-ink-100 bg-white p-3.5 shadow-2xs space-y-1">
              <p className="font-extrabold text-ink-950 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> 100% Quality Assurance
              </p>
              <p className="text-ink-600 leading-relaxed">
                Color-calibrated digital &amp; offset presses with precise razor-sharp die-cutting and inspection.
              </p>
            </div>

            <div className="rounded-xl border border-ink-100 bg-white p-3.5 shadow-2xs space-y-1">
              <p className="font-extrabold text-ink-950 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-brand-600" /> Walk-In Store Pickup
              </p>
              <p className="text-ink-600 leading-relaxed">
                BTM 2nd Stage, Bengaluru facility for direct walk-in pickup or express courier across India.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Header, Description & Dropdown Configurator */}
        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-ink-100 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                {categoryTitle}
              </span>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-700">
                <div className="flex text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                </div>
                <span className="font-bold">{product.rating ?? 4.8}</span>
                <span className="text-ink-400 font-normal">({product.reviewCount ?? 1895} reviews)</span>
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

            {product.description && product.description !== product.shortDescription && (
              <p className="text-xs sm:text-sm text-ink-700 leading-relaxed border-t border-ink-100 pt-3">
                {product.description}
              </p>
            )}

            <div className="space-y-2 border-t border-ink-100 pt-3 text-xs sm:text-sm text-ink-700">
              <ul className="space-y-1.5">
                {product.options.sizes?.length > 0 && (
                  <li className="flex items-start gap-2">
                    <span className="text-brand-600 font-bold">•</span>
                    <span>
                      <strong>Sizes / Formats:</strong> {product.options.sizes.join(", ")}
                    </span>
                  </li>
                )}

                {(product.slug === "visiting-cards" ||
                  product.slug === "rounded-visiting-cards" ||
                  product.slug === "premium-visiting-cards") && (
                  <li className="flex items-start gap-2">
                    <span className="text-brand-600 font-bold">•</span>
                    <span>
                      <strong>Corner Types:</strong> Standard (Square Corners) &amp; Rounded Corners (Smooth Die-Cut)
                    </span>
                  </li>
                )}

                {product.options.finishes?.length > 0 && (
                  <li className="flex items-start gap-2">
                    <span className="text-brand-600 font-bold">•</span>
                    <span>
                      <strong>Stock &amp; Finish:</strong>{" "}
                      {product.slug === "visiting-cards" || product.slug === "rounded-visiting-cards"
                        ? "No Lamination (Plain 350GSM Board) or With Lamination (Matt / Glossy)"
                        : product.options.finishes.join(", ")}
                    </span>
                  </li>
                )}

                {product.highlights && product.highlights.length > 0 ? (
                  product.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-brand-600 font-bold">•</span>
                      <span>{highlight}</span>
                    </li>
                  ))
                ) : (
                  <li className="flex items-start gap-2">
                    <span className="text-brand-600 font-bold">•</span>
                    <span>
                      <strong>Printing:</strong> Commercial high-definition digital &amp; offset print
                    </span>
                  </li>
                )}

                {product.turnaround && (
                  <li className="flex items-start gap-2">
                    <span className="text-brand-600 font-bold">•</span>
                    <span>
                      <strong>Turnaround:</strong> {product.turnaround}
                    </span>
                  </li>
                )}

                <li className="flex items-start gap-2">
                  <span className="text-brand-600 font-bold">•</span>
                  <span>
                    <strong>Artwork Options:</strong> Upload print-ready PDF, AI, CDR, PSD, PNG designs or share via WhatsApp
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl bg-ink-50/70 p-2.5 text-xs text-ink-700 font-medium">
              <strong className="text-ink-950 font-bold">Ideal for:</strong>{" "}
              {idealForMap[product.category] || "Startups, Businesses, Events & Personal Gifting"}
            </div>

            {supportsSameDay ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1 text-xs">
                <p className="font-extrabold text-amber-950 flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-amber-600 fill-amber-500" /> Same Day Delivery in Bengaluru
                </p>
                <p className="text-amber-900/90 leading-relaxed">
                  <strong>Order before 12:00 Noon</strong> for same-day delivery within 4–6 hours across Bengaluru. Orders placed after 12:00 Noon will be delivered the next working day.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1 text-xs">
                <p className="font-extrabold text-amber-950 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-amber-600" /> Delivery Time: {product.turnaround || "2–3 working days"}
                </p>
                <p className="text-amber-900/90 leading-relaxed">
                  Custom production &amp; quality finishing takes <strong>{product.turnaround || "2–3 working days"}</strong> before dispatch or BTM 2nd Stage store pickup.
                </p>
              </div>
            )}
          </div>

          <ProductConfigurator product={product} />
        </div>
      </div>
    </div>
  );
}
