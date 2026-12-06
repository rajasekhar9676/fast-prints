import { ProductCard } from "@/components/product-card";
import {
  categoryLabelFromList,
  getCategories,
  getProducts,
} from "@/lib/cms/queries";
import {
  STANDALONE_CATEGORY_VIEWS,
  getMasterCategories,
  getMasterCategory,
  isProductInMasterCategory,
} from "@/data/master-categories";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles, CheckCircle2 } from "lucide-react";

type CategoryPageProps = {
  params: Promise<{ categorySlug: string }>;
};

const categoryAliasMap: Record<string, string> = {
  "calendars": "calendars-diaries",
  "diaries": "calendars-diaries",
  "calendars-diaries": "calendars-diaries",
  "business-cards": "visiting-cards",
  "visiting-cards": "visiting-cards",
  "business-essentials": "visiting-cards",
  "office": "office-stationery",
  "stationery": "office-stationery",
  "office-stationery": "office-stationery",
  "digital-prints": "office-stationery",
  "flyers": "flyers-brochures",
  "brochures": "flyers-brochures",
  "flyers-brochures": "flyers-brochures",
  "marketing": "flyers-brochures",
  "marketing-events": "flyers-brochures",
  "marketing-materials": "flyers-brochures",
  "events": "flyers-brochures",
  "labels-packaging": "stickers-labels",
  "stickers-labels": "stickers-labels",
  "stickers": "stickers-labels",
  "parcel": "stickers-labels",
  "parcel-packaging": "stickers-labels",
  "packaging": "stickers-labels",
  "banners-signage": "banners-signages",
  "signage": "banners-signages",
  "large-format": "banners-signages",
  "banners-signages": "banners-signages",
  "banners-standees": "banners-standees",
  "boards-signs": "boards-signs",
  "bill-books": "bill-books-registers",
  "bill-books-registers": "bill-books-registers",
  "stamps": "stamps",
  "stamps-seals": "stamps",
  "id-cards": "office-stationery",
  "gifts": "personalised-gifts",
  "merchandise": "personalised-gifts",
  "gifts-merchandise": "personalised-gifts",
  "customised": "personalised-gifts",
  "customised-gifts": "personalised-gifts",
  "personalised-gifts": "personalised-gifts",
  "photo-gifts": "personalised-gifts",
  "apparel": "personalised-gifts",
  "t-shirts": "personalised-gifts",
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const categories = await getCategories();
  const resolvedSlug = categoryAliasMap[categorySlug] || categorySlug;
  const standalone = STANDALONE_CATEGORY_VIEWS[resolvedSlug];
  const master = standalone ? undefined : getMasterCategory(resolvedSlug);
  const category = categories.find((c) => c.id === resolvedSlug);

  if (!category && !master && !standalone) {
    return {
      title: "Category Not Found · Fast Prints Bengaluru",
    };
  }

  const titleName = standalone?.name ?? (master ? master.name : category?.name);
  const tagline = standalone?.tagline ?? (master ? master.tagline : category?.tagline);
  const canonicalPath = `/category/${resolvedSlug}`;
  const ogImage = standalone?.heroImage || master?.heroImage || category?.image;

  return {
    title: `${titleName} Printing Bengaluru`,
    description: `${tagline || titleName} — Order ${titleName?.toLowerCase()} in Bengaluru with high quality print finish and fast turnaround from BTM 2nd Stage.`,
    keywords: [
      `${titleName} printing Bengaluru`,
      `${titleName} printing Bangalore`,
      `BTM ${titleName}`,
      `Fast Prints ${titleName}`,
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${titleName} Printing Bengaluru · Fast Prints`,
      description: `${tagline || titleName} — Fast Prints BTM 2nd Stage, Bengaluru.`,
      url: canonicalPath,
      images: ogImage ? [{ url: ogImage, alt: titleName || "Fast Prints" }] : undefined,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { categorySlug } = await params;
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  const resolvedSlug = categoryAliasMap[categorySlug] || categorySlug;
  const standalone = STANDALONE_CATEGORY_VIEWS[resolvedSlug];
  const master = standalone ? undefined : getMasterCategory(resolvedSlug);
  const category = categories.find((c) => c.id === resolvedSlug);

  if (!category && !master && !standalone) {
    notFound();
  }

  const categoryName = standalone?.name ?? (master ? master.name : category?.name || resolvedSlug);
  const categoryTagline = standalone?.tagline ?? (master ? master.tagline : category?.tagline);
  const categoryBadge = standalone?.badge ?? (master ? master.badge : "Bengaluru Print Shop");

  // Filter products: standalone view slugs, master department, or single category ID
  const categoryProducts = standalone
    ? standalone.productSlugs
        .map((slug) => products.find((p) => p.slug === slug))
        .filter((p): p is (typeof products)[number] => Boolean(p))
    : master
      ? products.filter((p) => isProductInMasterCategory(p, master.id))
      : products.filter((p) => p.category === resolvedSlug);

  const masterList = getMasterCategories();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: categoryName, path: `/category/${resolvedSlug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-7 space-y-5 sm:space-y-6 pb-12 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {/* Category Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-[1.8rem] bg-gradient-to-br from-[#181512] via-[#0f0d0b] to-[#1a1610] p-4 sm:p-8 text-white shadow-lg border border-brand-500/20">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" aria-hidden />

        <div className="relative space-y-2.5 sm:space-y-3">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-300 hover:text-white transition-colors mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All categories
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/20 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-brand-300 ring-1 ring-brand-400/30">
              <Sparkles className="h-3 w-3 text-brand-400" />
              {categoryBadge}
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-xl sm:text-4xl font-extrabold text-white">
            {categoryName}
          </h1>

          <p className="max-w-2xl text-[11px] sm:text-sm text-white/75 leading-relaxed">
            {categoryTagline ||
              `Browse our complete range of ${categoryName.toLowerCase()} printing options with custom sizes, finishes, and fast Bengaluru turnaround.`}
          </p>

          {/* If Master Category: Show Section Jump Anchors */}
          {master && master.menuGroups.length > 0 && (
            <div className="pt-1 sm:pt-2">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white/60 mb-1.5">
                Sections in {master.shortName}:
              </p>
              <div className="flex flex-wrap gap-1 sm:gap-1.5">
                {master.menuGroups.map((group) => (
                  <a
                    key={group.id}
                    href={`#${group.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold text-white/90 hover:bg-brand-500 hover:text-ink-950 transition"
                  >
                    <CheckCircle2 className="h-2.5 w-2.5 text-brand-400" />
                    {group.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Master Category Switcher Pills */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 scrollbar-none whitespace-nowrap" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
        <Link
          href="/products"
          className="shrink-0 rounded-full border border-ink-200 bg-white px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-ink-700 hover:border-brand-400 hover:text-ink-950 transition"
        >
          All Products
        </Link>

        {masterList.map((m) => (
          <Link
            key={m.id}
            href={`/category/${m.slug}`}
            className={`shrink-0 rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-bold transition ${
              master?.slug === m.slug || resolvedSlug === m.slug || resolvedSlug === m.id
                ? "bg-brand-500 text-ink-950 shadow-md shadow-brand-500/20"
                : "border border-ink-200 bg-white text-ink-700 hover:border-brand-400 hover:text-ink-950"
            }`}
          >
            {m.name}
          </Link>
        ))}
      </div>

      {/* Products Grid (Grouped by Printo-style Sub-sections when viewing a Master Department) */}
      {categoryProducts.length === 0 ? (
        <div className="panel-light px-6 py-16 text-center rounded-2xl">
          <p className="text-xl font-extrabold text-ink-950">No products in this category yet</p>
          <p className="mt-2 text-sm text-ink-500">
            Explore other categories or contact our BTM team for custom orders.
          </p>
          <Link href="/products" className="btn-primary mt-6 inline-flex text-xs">
            Browse All Catalogue
          </Link>
        </div>
      ) : master && master.menuGroups.length > 0 ? (
        <div className="space-y-8 sm:space-y-10">
          {master.menuGroups.map((group) => {
            const groupProducts = group.productSlugs
              .map((slug) => categoryProducts.find((p) => p.slug === slug))
              .filter((p): p is (typeof categoryProducts)[number] => Boolean(p));

            if (groupProducts.length === 0) return null;

            return (
              <section key={group.id} id={group.id} className="scroll-mt-28 space-y-3 sm:space-y-4">
                <div className="flex items-baseline justify-between border-b border-ink-200/80 pb-2">
                  <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-2xl font-extrabold text-ink-950">
                    {group.title}
                  </h2>
                  <span className="text-xs font-bold text-ink-400">
                    {groupProducts.length} {groupProducts.length === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {groupProducts.map((product) => (
                    <ProductCard
                      key={`${group.id}-${product.id}`}
                      product={product}
                      categoryName={categoryLabelFromList(categories, product.category)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
          {(() => {
            const groupedSlugs = new Set(master.menuGroups.flatMap((g) => g.productSlugs));
            const ungrouped = categoryProducts.filter((p) => !groupedSlugs.has(p.slug));
            if (ungrouped.length === 0) return null;
            return (
              <section className="space-y-3 sm:space-y-4">
                <div className="flex items-baseline justify-between border-b border-ink-200/80 pb-2">
                  <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-2xl font-extrabold text-ink-950">
                    More {master.shortName}
                  </h2>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {ungrouped.map((product) => (
                    <ProductCard
                      key={`other-${product.id}`}
                      product={product}
                      categoryName={categoryLabelFromList(categories, product.category)}
                    />
                  ))}
                </div>
              </section>
            );
          })()}
        </div>
      ) : (
        <section className="grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categoryProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryLabelFromList(categories, product.category)}
            />
          ))}
        </section>
      )}
    </div>
  );
}
