"use client";

import Link from "next/link";
import { useState, useRef, useEffect, useMemo } from "react";
import { ArrowRight, Grid, Zap } from "lucide-react";
import { MASTER_CATEGORIES } from "@/data/master-categories";
import { products } from "@/data/products";
import { resolveCategoryHref } from "@/lib/seo";

export function CategoryNavStrip() {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const containerRef = useRef<HTMLElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    }, 150);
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

  return (
    <nav
      ref={containerRef}
      aria-label="Product categories navigation"
      className="relative z-40 border-b border-ink-200/80 bg-white text-ink-900"
    >
      {/* 1. Mobile Horizontal Category Bar (< md): Same Day + All Products first, then scrollable categories */}
      <div className="flex md:hidden items-center gap-1.5 px-3 py-2 bg-ink-50/60">
        <Link
          href="/same-day-delivery"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink-950 px-3 py-1.5 text-xs font-extrabold text-amber-400 shadow-2xs"
          onClick={() => setActiveDropdown(null)}
        >
          <Zap className="h-3 w-3 text-amber-400" />
          <span>Same Day</span>
        </Link>

        <div
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <Link
            href="/products"
            className="inline-flex items-center gap-1 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-900 shadow-2xs shrink-0 active:bg-ink-100"
            onClick={() => setActiveDropdown(null)}
          >
            <Grid className="h-3 w-3 text-amber-500" />
            <span>All Products</span>
          </Link>

          {MASTER_CATEGORIES.map((m) => (
            <Link
              key={m.id}
              href={resolveCategoryHref(m.slug)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-2xs shrink-0 active:bg-ink-100 ${
                m.highlightBadge
                  ? "border-amber-300 bg-amber-50 text-ink-950"
                  : "border-ink-200 bg-white text-ink-800 hover:text-brand-700"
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
        </div>
      </div>

      {/* 2. Desktop Single-Row Navigation Bar (>= md): Same Day Delivery -> All Products -> Clean Hover Categories */}
      <div className="hidden md:flex mx-auto max-w-7xl items-center justify-between gap-2 px-4 lg:px-6 h-11">
        <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
          <Link
            href="/same-day-delivery"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#131110] px-2.5 xl:px-3 py-1 text-[11px] xl:text-xs font-extrabold text-amber-400 shadow-2xs ring-1 ring-amber-400/25 transition hover:bg-ink-800"
            onClick={() => setActiveDropdown(null)}
          >
            <Zap className="h-3 w-3 text-amber-400 fill-amber-400/20" />
            <span>
              Same Day<span className="hidden xl:inline"> Delivery</span>
            </span>
          </Link>

          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-[11.5px] xl:text-[12.5px] font-bold text-ink-900 transition hover:bg-ink-50 hover:text-brand-700"
            onClick={() => setActiveDropdown(null)}
          >
            <span>All Products</span>
          </Link>

          <span className="h-4 w-px bg-ink-200 shrink-0" aria-hidden="true" />
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-0.5 xl:gap-1 overflow-x-auto lg:overflow-visible scrollbar-none whitespace-nowrap">
          {MASTER_CATEGORIES.map((master, index) => {
            const isOpen = activeDropdown === master.id;
            const groupCount = master.menuGroups.length;
            const alignRight = index >= MASTER_CATEGORIES.length - 2;
            const alignLeft = index <= 1;

            const popoverWidthClass =
              groupCount >= 3
                ? "w-[620px] max-w-[calc(100vw-2rem)] grid-cols-3"
                : groupCount === 2
                  ? "w-[440px] max-w-[calc(100vw-2rem)] grid-cols-2"
                  : "w-[260px] grid-cols-1";

            const popoverPositionClass = alignRight
              ? "right-0"
              : alignLeft
                ? "left-0"
                : "left-1/2 -translate-x-1/2";

            return (
              <div
                key={master.id}
                className="relative shrink-0"
                onMouseEnter={() => handleMouseEnter(master.id)}
                onMouseLeave={handleMouseLeave}
                onFocus={() => handleMouseEnter(master.id)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setActiveDropdown(null);
                  }
                }}
              >
                <Link
                  href={resolveCategoryHref(master.slug)}
                  onClick={() => setActiveDropdown(null)}
                  className={`relative inline-flex items-center gap-1 rounded-lg px-1 xl:px-2 py-1.5 text-[11px] xl:text-[12.5px] font-semibold tracking-[-0.01em] transition-colors ${
                    isOpen
                      ? "text-brand-700 bg-amber-50/80"
                      : "text-ink-800 hover:text-brand-700 hover:bg-ink-50/70"
                  }`}
                >
                  <span>{master.shortName}</span>
                  {master.highlightBadge ? (
                    <span className="rounded bg-amber-500 px-1 py-0.5 text-[8.5px] font-black uppercase leading-none text-ink-950">
                      {master.highlightBadge}
                    </span>
                  ) : null}
                  {isOpen ? (
                    <span
                      className="absolute inset-x-2 -bottom-[9px] h-[2px] rounded-full bg-brand-600"
                      aria-hidden="true"
                    />
                  ) : null}
                </Link>

                {/* Anchored Floating Popover — zero wasted width, clean card per category */}
                {isOpen && (
                  <div
                    role="menu"
                    aria-label={`${master.name} submenu`}
                    onMouseEnter={() => handleMouseEnter(master.id)}
                    onMouseLeave={handleMouseLeave}
                    className={`absolute top-full z-50 pt-2.5 ${popoverPositionClass}`}
                  >
                    <div className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.18)] ring-1 ring-black/5">
                      <div className={`grid gap-5 ${popoverWidthClass}`}>
                        {master.menuGroups.map((group) => {
                          const groupItems = group.productSlugs
                            .map((slug) => productsBySlug.get(slug))
                            .filter((p): p is (typeof products)[number] => Boolean(p));

                          return (
                            <div key={group.id} className="min-w-0 space-y-2">
                              <Link
                                href={group.href}
                                onClick={() => setActiveDropdown(null)}
                                className="flex items-center justify-between border-b border-ink-100 pb-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-brand-700 transition-colors hover:text-ink-950"
                              >
                                <span className="truncate">{group.title}</span>
                              </Link>
                              <ul className="space-y-0.5">
                                {groupItems.map((product) => (
                                  <li key={product.slug}>
                                    <Link
                                      href={`/${product.slug}`}
                                      onClick={() => setActiveDropdown(null)}
                                      className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[12.5px] font-medium text-ink-800 transition hover:bg-amber-50/70 hover:text-ink-950"
                                    >
                                      <span className="truncate">{product.name}</span>
                                      <ArrowRight className="h-3 w-3 shrink-0 text-ink-400 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-brand-600" />
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-2.5">
                        <span className="text-[11px] font-medium text-ink-500">
                          {master.productSlugs.length}{" "}
                          {master.productSlugs.length === 1 ? "product" : "products"} in{" "}
                          {master.shortName}
                        </span>
                        <Link
                          href={resolveCategoryHref(master.slug)}
                          onClick={() => setActiveDropdown(null)}
                          className="inline-flex items-center gap-1 text-[11.5px] font-bold text-brand-700 hover:text-ink-950 transition-colors"
                        >
                          <span>View all</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
