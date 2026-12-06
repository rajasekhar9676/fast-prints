"use client";

import { ProductCard } from "@/components/product-card";
import { resolveCategoryHref } from "@/lib/seo";
import { MASTER_CATEGORIES, isProductInMasterCategory } from "@/data/master-categories";
import type { Product, ProductCategory } from "@/types/product";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Filter,
  Search,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

type ProductsCatalogClientProps = {
  allProducts: Product[];
  categories: ProductCategory[];
  initialSearchQuery?: string;
};

type SortOption = "featured" | "price-asc" | "price-desc" | "popular";

const BUDGET_OPTIONS = [
  { id: "all", label: "All Prices", min: 0, max: Infinity },
  { id: "0-250", label: "Under ₹250", min: 0, max: 250 },
  { id: "250-500", label: "₹250 – ₹500", min: 250, max: 500 },
  { id: "500-1000", label: "₹500 – ₹1,000", min: 500, max: 1000 },
  { id: "1000-100000", label: "₹1,000 & Above", min: 1000, max: Infinity },
];

export function ProductsCatalogClient({
  allProducts,
  categories,
  initialSearchQuery = "",
}: ProductsCatalogClientProps) {
  const [activeDept, setActiveDept] = useState<string | null>(null);
  const [speed, setSpeed] = useState<"all" | "same-day" | "standard">("all");
  const [budgetId, setBudgetId] = useState<string>("all");
  const [sort, setSort] = useState<SortOption>("featured");
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.id, c.name);
    return map;
  }, [categories]);

  const activeMaster = useMemo(
    () => (activeDept ? MASTER_CATEGORIES.find((m) => m.id === activeDept) : undefined),
    [activeDept],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const budget = BUDGET_OPTIONS.find((b) => b.id === budgetId) ?? BUDGET_OPTIONS[0];

    let list = allProducts.filter((product) => {
      if (activeMaster && !isProductInMasterCategory(product, activeMaster.id)) {
        return false;
      }

      if (q) {
        const match =
          product.name.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.shortDescription.toLowerCase().includes(q) ||
          product.slug.toLowerCase().includes(q.replace(/\s+/g, "-")) ||
          product.highlights?.some((h) => h.toLowerCase().includes(q));
        if (!match) return false;
      }

      if (speed === "same-day") {
        const isSameDay =
          product.turnaround.toLowerCase().includes("same-day") ||
          product.turnaround.toLowerCase().includes("same day");
        if (!isSameDay) return false;
      } else if (speed === "standard") {
        const isStandard =
          product.turnaround.toLowerCase().includes("24") ||
          product.turnaround.toLowerCase().includes("48") ||
          product.turnaround.toLowerCase().includes("standard");
        if (!isStandard) return false;
      }

      if (budget.id !== "all") {
        if (product.basePrice < budget.min || product.basePrice > budget.max) return false;
      }

      return true;
    });

    if (sort === "price-asc") {
      list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    } else if (sort === "price-desc") {
      list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    } else if (sort === "popular") {
      list = [...list].sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0));
    }

    return list;
  }, [allProducts, activeMaster, searchQuery, speed, budgetId, sort]);

  const hasFilters =
    Boolean(activeDept) || speed !== "all" || budgetId !== "all" || Boolean(searchQuery.trim()) || sort !== "featured";

  const resetFilters = () => {
    setActiveDept(null);
    setSpeed("all");
    setBudgetId("all");
    setSort("featured");
    setSearchQuery("");
  };

  return (
    <div className="w-full bg-[#fcfcfd] min-h-screen pb-16">
      {/* Breadcrumbs Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 text-xs text-slate-500 sm:px-6 md:px-8">
          <Link href="/" className="hover:text-slate-900 transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-bold text-slate-900">
            {initialSearchQuery ? `Search: ${initialSearchQuery}` : activeMaster ? activeMaster.name : "All Products"}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8 pt-4 sm:pt-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 border-b border-slate-200 pb-4 sm:pb-5">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Full Printing Catalogue</span>
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
              {activeMaster ? activeMaster.name : initialSearchQuery ? `Results for "${initialSearchQuery}"` : "All Products"}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-2xl">
              {activeMaster
                ? activeMaster.description
                : "Browse all commercial digital prints, visiting cards, calendars & diaries, banners, stickers, and personalised gifts."}
            </p>
          </div>

          {/* Desktop Sort Controls (Zero ? query strings!) */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs shadow-2xs">
              <span className="text-slate-500 font-medium shrink-0">Sort:</span>
              <div className="flex items-center gap-1 shrink-0">
                {(
                  [
                    { id: "featured", label: "Featured" },
                    { id: "price-asc", label: "Price: Low to High" },
                    { id: "price-desc", label: "Price: High to Low" },
                    { id: "popular", label: "Popular" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSort(s.id)}
                    className={`rounded px-2 py-0.5 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                      sort === s.id
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Category & Sort Bar */}
        <div className="lg:hidden mt-3 mb-4 space-y-2.5">
          <div
            className="flex items-center gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap py-1"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <Link
              href="/same-day-delivery"
              className="rounded-full bg-ink-950 px-3 py-1.5 text-xs font-extrabold text-amber-400 shadow-xs shrink-0 flex items-center gap-1"
            >
              <Zap className="h-3 w-3 text-amber-400" />
              <span>Same-Day</span>
            </Link>
            <button
              type="button"
              onClick={() => setActiveDept(null)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all shrink-0 cursor-pointer ${
                !activeDept
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              All
            </button>
            {MASTER_CATEGORIES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveDept(activeDept === m.id ? null : m.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === m.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-700"
                }`}
              >
                {m.shortName}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs shadow-2xs">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-bold text-slate-900 truncate text-[11px] sm:text-xs">
                {activeMaster ? activeMaster.name : "All Products"}
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 cursor-pointer shrink-0"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none whitespace-nowrap shrink-0">
              {(
                [
                  { id: "featured", label: "Featured" },
                  { id: "price-asc", label: "₹ Low" },
                  { id: "price-desc", label: "₹ High" },
                  { id: "popular", label: "Popular" },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSort(s.id)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors shrink-0 cursor-pointer ${
                    sort === s.id
                      ? "bg-slate-900 text-white font-bold"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Sidebar + Grid */}
        <div className="mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <Filter className="h-4 w-4 text-amber-500" />
                  <span>Filters</span>
                </div>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 hover:text-amber-800 cursor-pointer"
                  >
                    <span>Reset</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Instant Filter Input */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter products..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>

              {/* Department Filters (Click to filter inline, or click arrow link to visit SEO category page) */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Departments
                </h3>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setActiveDept(null)}
                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      !activeDept
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>All Products</span>
                  </button>

                  {MASTER_CATEGORIES.map((m) => (
                    <div key={m.id} className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setActiveDept(activeDept === m.id ? null : m.id)}
                        className={`flex-1 flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                          activeDept === m.id
                            ? "bg-slate-900 text-white"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="truncate">{m.name}</span>
                      </button>
                      <Link
                        href={resolveCategoryHref(m.slug)}
                        title={`Open ${m.name} page`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-600"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              {/* Turnaround Speed */}
              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Turnaround Speed
                </h3>
                <div className="space-y-1">
                  {(
                    [
                      { id: "all", label: "All Turnarounds" },
                      { id: "same-day", label: "Same-Day Ready" },
                      { id: "standard", label: "Standard (24–48 hrs)" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSpeed(item.id)}
                      className={`w-full text-left rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        speed === item.id
                          ? "bg-amber-50 text-amber-900 font-bold border border-amber-200"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Price Range
                </h3>
                <div className="space-y-1">
                  {BUDGET_OPTIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBudgetId(item.id)}
                      className={`w-full text-left rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        budgetId === item.id
                          ? "bg-amber-50 text-amber-900 font-bold border border-amber-200"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-900 p-5 text-white shadow-2xs space-y-2.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                Corporate Volume
              </span>
              <h4 className="font-bold text-sm text-white">Need 500+ pieces or custom sizes?</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Get direct wholesale slab rates, GST input credit, and sample proofing.
              </p>
              <Link
                href="/corporate"
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
              >
                <span>Request Bulk Quote</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
                <p className="text-lg font-bold text-slate-900">No products match your criteria</p>
                <p className="mt-1 text-xs text-slate-500">
                  Try clearing some filters or searching with a different term.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 inline-flex rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-amber-500 hover:text-slate-950 transition-colors cursor-pointer"
                >
                  View All {allProducts.length} Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categoryName={categoryNameMap.get(product.category)}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
