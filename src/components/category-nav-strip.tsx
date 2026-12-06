"use client";

import Image from "next/image";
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
    activeMaster && activeMaster.menuGroups.length >= 4
      ? "grid-cols-2 lg:grid-cols-4"
      : "grid-cols-2 lg:grid-cols-3";

  return (
    <nav
      ref={containerRef}
      aria-label="Product categories navigation"
      className="relative z-50 border-b border-neutral-200/90 bg-white text-neutral-900 shadow-2xs"
    >
      {/* 1. Mobile Horizontal Swipeable Category Strip (Phones / Tablets < md) */}
      <div
        className="flex md:hidden items-center gap-1.5 overflow-x-auto scrollbar-none px-3 py-2 whitespace-nowrap bg-neutral-50/70"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        <Link
          href="/same-day-delivery"
          className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-900 shadow-2xs shrink-0"
          onClick={() => setActiveDropdown(null)}
        >
          <Zap className="h-3 w-3 text-amber-600" />
          <span>Same Day</span>
        </Link>

        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-bold text-neutral-900 shadow-2xs shrink-0 active:bg-neutral-100"
          onClick={() => setActiveDropdown(null)}
        >
          <Grid className="h-3.5 w-3.5 text-amber-500" />
          <span>All</span>
        </Link>

        {MASTER_CATEGORIES.map((m) => {
          const Icon = iconMap[m.iconName] || Printer;
          return (
            <Link
              key={m.id}
              href={`/category/${m.slug}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-2xs shrink-0 active:bg-neutral-100 ${
                m.highlightBadge
                  ? "border-amber-300 bg-amber-50/70 text-ink-950"
                  : "border-neutral-200 bg-white text-neutral-800 hover:text-amber-600"
              }`}
              onClick={() => setActiveDropdown(null)}
            >
              <Icon className="h-3.5 w-3.5 text-amber-500" />
              <span>{m.shortName}</span>
              {m.highlightBadge ? (
                <span className="rounded bg-brand-500 px-1 py-0.5 text-[9px] font-black uppercase text-ink-950 leading-none">
                  {m.highlightBadge}
                </span>
              ) : null}
            </Link>
          );
        })}

        <Link
          href="/corporate"
          className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 shadow-2xs shrink-0 active:bg-neutral-100"
          onClick={() => setActiveDropdown(null)}
        >
          <span>Corporate</span>
        </Link>
      </div>

      {/* 2. Desktop Single-Row Printo-Style Category Strip (>= md) */}
      <div className="hidden md:block mx-auto max-w-7xl px-3 py-1.5 md:px-4 lg:px-6">
        <div
          className="flex items-center justify-start xl:justify-center gap-0.5 lg:gap-1 overflow-x-auto scrollbar-none whitespace-nowrap"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <Link
            href="/same-day-delivery"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 border border-amber-200/80 px-2.5 py-1.5 text-xs font-extrabold text-amber-900 transition hover:bg-amber-100"
            onClick={() => setActiveDropdown(null)}
          >
            <Zap className="h-3.5 w-3.5 text-amber-600" />
            <span>Same Day</span>
          </Link>

          <Link
            href="/products"
            className="group inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-ink-50 hover:text-ink-950"
            onClick={() => setActiveDropdown(null)}
          >
            <Grid className="h-3.5 w-3.5 text-ink-400 group-hover:text-brand-600 transition-colors" />
            <span>All</span>
          </Link>

          {MASTER_CATEGORIES.map((master) => {
            const Icon = iconMap[master.iconName] || Printer;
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
                  className={`group inline-flex items-center gap-1 rounded-lg px-2 xl:px-2.5 py-1.5 text-xs xl:text-[13px] font-semibold transition-all cursor-pointer ${
                    isOpen
                      ? "bg-ink-900 text-white shadow-xs"
                      : "text-ink-800 hover:bg-ink-50 hover:text-brand-600"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 transition-transform ${
                      isOpen ? "text-brand-400 scale-105" : "text-brand-500 group-hover:scale-105"
                    }`}
                  />
                  <span>{master.shortName}</span>
                  {master.highlightBadge ? (
                    <span className="rounded bg-amber-500 px-1 py-0.5 text-[9px] font-black uppercase leading-none text-ink-950">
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
            href="/corporate"
            className="inline-flex shrink-0 items-center rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-ink-50 hover:text-ink-950"
            onClick={() => setActiveDropdown(null)}
          >
            <span>Corporate</span>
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
                  href={`/category/${activeMaster.slug}`}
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

            {/* Organized Subcategory Columns + Spotlight Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className={`lg:col-span-9 grid ${groupColsClass} gap-6`}>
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
                              href={`/products/${product.slug}`}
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

              {/* Department Featured Visual Card */}
              <div className="hidden lg:block lg:col-span-3">
                <Link
                  href={`/category/${activeMaster.slug}`}
                  onClick={() => setActiveDropdown(null)}
                  className="group block overflow-hidden rounded-2xl border border-ink-200 bg-ink-950 text-white shadow-sm"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={activeMaster.heroImage}
                      alt={activeMaster.name}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="280px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <span className="absolute bottom-2.5 left-3 right-3 text-xs font-extrabold text-white">
                      {activeMaster.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5 text-xs font-bold text-brand-300 group-hover:text-white transition-colors">
                    <span>Explore {activeMaster.shortName}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              </div>
            </div>

            {/* Mega-Menu Bottom Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-3.5">
              <p className="text-xs text-ink-500">
                Need custom sizing, bulk pricing, or GST tax invoice?{" "}
                <a
                  href="https://wa.me/916366912357?text=Hi%20Fast%20Prints%20Team%2C%20I%20need%20a%20custom%20quote"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-brand-600 hover:underline"
                >
                  Chat with our BTM team on WhatsApp (+91 63669 12357)
                </a>
              </p>
              <Link
                href={`/category/${activeMaster.slug}`}
                onClick={() => setActiveDropdown(null)}
                className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-500 hover:text-ink-950"
              >
                <span>Browse Entire {activeMaster.shortName} Catalog</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
