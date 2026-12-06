"use client";

import Link from "next/link";
import { useState, useRef, useEffect, useMemo } from "react";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  CreditCard,
  FileText,
  Gift,
  Grid,
  Megaphone,
  Printer,
  Tag,
  X,
  Zap,
} from "lucide-react";
import { MASTER_CATEGORIES } from "@/data/master-categories";
import { products } from "@/data/products";
import { resolveCategoryHref } from "@/lib/seo";

const iconMap = {
  Calendar,
  CreditCard,
  Printer,
  FileText,
  Tag,
  Megaphone,
  Gift,
};

export function CategoryNavStrip() {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const containerRef = useRef<HTMLElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const productsBySlug = useMemo(() => {
    const map = new Map<string, (typeof products)[number]>();
    for (const p of products) {
      map.set(p.slug, p);
    }
    return map;
  }, []);

  const handleMouseEnter = (categoryId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setActiveDropdown(categoryId);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 180);
  };

  const handleToggleClick = (categoryId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveDropdown((prev) => (prev === categoryId ? null : categoryId));
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const activeMaster = activeDropdown
    ? MASTER_CATEGORIES.find((m) => m.id === activeDropdown)
    : null;
  const ActiveIcon = activeMaster ? iconMap[activeMaster.iconName] || Printer : Printer;

  const groupColsClass =
    activeMaster && activeMaster.menuGroups.length >= 3
      ? "grid-cols-2 lg:grid-cols-3"
      : activeMaster && activeMaster.menuGroups.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1";

  return (
    <nav
      ref={containerRef}
      aria-label="Product categories navigation"
      className="relative z-50 border-b border-neutral-200/90 bg-white text-neutral-900 shadow-2xs"
    >
      {/* 1. Mobile Horizontal Category Bar (< md): Same Day pinned on left + scrollable categories */}
      <div className="flex md:hidden items-center gap-1.5 px-3 py-2 bg-neutral-50/70">
        <Link
          href="/same-day-delivery"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink-950 px-3 py-1.5 text-xs font-extrabold text-amber-400 shadow-xs"
          onClick={() => setActiveDropdown(null)}
        >
          <Zap className="h-3 w-3 text-amber-400" />
          <span>Same Day</span>
        </Link>

        <div
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {MASTER_CATEGORIES.map((m) => (
            <Link
              key={m.id}
              href={resolveCategoryHref(m.slug)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-2xs shrink-0 active:bg-neutral-100 ${
                m.highlightBadge
                  ? "border-amber-300 bg-amber-50 text-ink-950"
                  : "border-neutral-200 bg-white text-neutral-800 hover:text-amber-600"
              }`}
              onClick={() => setActiveDropdown(null)}
            >
              <span>{m.shortName}</span>
              {m.highlightBadge ? (
                <span className="rounded bg-amber-500 px-1 py-0.5 text-[9px] font-black uppercase text-ink-950 leading-none">
                  {m.highlightBadge}
                </span>
              ) : null}
            </Link>
          ))}

          <Link
            href="/products"
            className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-bold text-neutral-900 shadow-2xs shrink-0 active:bg-neutral-100"
            onClick={() => setActiveDropdown(null)}
          >
            <Grid className="h-3.5 w-3.5 text-amber-500" />
            <span>All Products</span>
          </Link>
        </div>
      </div>

      {/* 2. Desktop Printo-Style Category Bar (>= md): Same Day Delivery FIRST on left + compact categories */}
      <div className="hidden md:flex mx-auto max-w-7xl items-center gap-2 px-4 py-2 lg:px-6">
        {/* Pinned FIRST: Same Day Delivery */}
        <Link
          href="/same-day-delivery"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#131110] px-3 py-1.5 text-[11px] xl:text-xs font-extrabold text-amber-400 shadow-xs ring-1 ring-amber-400/30 transition hover:bg-neutral-800"
          onClick={() => setActiveDropdown(null)}
        >
          <Zap className="h-3.5 w-3.5 text-amber-400 fill-amber-400/20" />
          <span>Same Day Delivery</span>
        </Link>

        <div
          className="flex min-w-0 flex-1 items-center justify-start gap-0.5 lg:gap-1 overflow-x-auto lg:overflow-visible scrollbar-none whitespace-nowrap"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {MASTER_CATEGORIES.map((master) => {
            const isOpen = activeDropdown === master.id;

            return (
              <div
                key={master.id}
                className="shrink-0"
                onMouseEnter={() => handleMouseEnter(master.id)}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={(e) => handleToggleClick(master.id, e)}
                  aria-expanded={isOpen}
                  className={`group inline-flex items-center gap-1 rounded-lg px-1.5 xl:px-2.5 py-2 text-[11.5px] xl:text-[13px] font-semibold transition-all cursor-pointer ${
                    isOpen
                      ? "bg-ink-950 text-white shadow-xs"
                      : "text-ink-800 hover:bg-ink-50 hover:text-brand-700"
                  }`}
                >
                  <span>{master.shortName}</span>
                  {master.highlightBadge ? (
                    <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-black uppercase leading-none text-ink-950">
                      {master.highlightBadge}
                    </span>
                  ) : null}
                  <ChevronDown
                    className={`h-3 w-3 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-white" : "text-ink-400 group-hover:text-ink-700"
                    }`}
                  />
                </button>
              </div>
            );
          })}

          <Link
            href="/products"
            className="inline-flex shrink-0 items-center rounded-lg px-1.5 xl:px-2.5 py-2 text-[11.5px] xl:text-[13px] font-semibold text-ink-600 transition hover:bg-ink-50 hover:text-ink-950"
            onClick={() => setActiveDropdown(null)}
          >
            All Products
          </Link>
        </div>
      </div>

      {/* FULL-WIDTH Printo-Style Grouped Mega-Menu */}
      {activeMaster && (
        <div
          className="absolute left-0 right-0 top-full z-50 border-b border-ink-200/90 bg-white shadow-2xl animate-in fade-in slide-in-from-top-1 duration-150"
          role="menu"
          onMouseEnter={() => handleMouseEnter(activeMaster.id)}
          onMouseLeave={handleMouseLeave}
        >
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {/* Mega-Menu Header Bar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <ActiveIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-extrabold text-ink-950">{activeMaster.name}</h3>
                    <span className="hidden sm:inline-block rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                      {activeMaster.badge}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-500">{activeMaster.tagline}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href={resolveCategoryHref(activeMaster.slug)}
                  onClick={() => setActiveDropdown(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ink-50 border border-ink-200 px-3.5 py-1.5 text-xs font-bold text-ink-900 transition hover:bg-brand-50 hover:border-brand-300 hover:text-brand-800"
                >
                  <span>View All {activeMaster.shortName}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveDropdown(null)}
                  className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 transition cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Organized Subcategory Columns (Full Width, No Right-Side Image, No Bottom GST/Quote Bar) */}
            <div className={`grid ${groupColsClass} gap-6`}>
              {activeMaster.menuGroups.map((group) => {
                const groupItems = group.productSlugs
                  .map((slug) => productsBySlug.get(slug))
                  .filter((p): p is (typeof products)[number] => Boolean(p));

                return (
                  <div key={group.id} className="space-y-2.5">
                    <Link
                      href={group.href}
                      onClick={() => setActiveDropdown(null)}
                      className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-brand-700 hover:text-ink-950 transition-colors border-b border-ink-100 pb-1.5 w-full"
                    >
                      <span>{group.title}</span>
                    </Link>
                    <ul className="space-y-1">
                      {groupItems.map((product) => (
                        <li key={product.slug}>
                          <Link
                            href={`/${product.slug}`}
                            onClick={() => setActiveDropdown(null)}
                            className="group flex items-center justify-between rounded-lg px-2 py-1 text-xs sm:text-[13px] font-medium text-ink-800 transition hover:bg-ink-50 hover:text-brand-700"
                          >
                            <span className="truncate">{product.name}</span>
                            <ArrowRight className="h-3 w-3 shrink-0 text-ink-300 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-brand-600" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
