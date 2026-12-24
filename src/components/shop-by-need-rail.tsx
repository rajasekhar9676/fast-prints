"use client";

import Image from "next/image";
import Link from "next/link";
import type { ShopNeedItem } from "@/types/cms-content";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ShopByNeedRail({ needs }: { needs: ShopNeedItem[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  if (!needs || !needs.length) return null;

  const updateScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScroll();
    el.addEventListener("scroll", updateScroll);
    window.addEventListener("resize", updateScroll);
    return () => {
      el.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  const handleScroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = dir === "left" ? -350 : 350;
    el.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  return (
    <section className="w-full">
      {/* Header bar matching the user's reference */}
      <div className="mb-6 flex items-baseline justify-between border-b border-neutral-200 pb-4">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            Shop by business need
          </h2>
        </div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-neutral-900 hover:text-amber-600 transition-colors"
        >
          <span>Browse all</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Horizontal Carousel Rail with Floating Next/Prev Arrow Controls */}
      <div className="relative group/rail">
        {/* Scroll Left Button (Desktop only to prevent horizontal overflow on mobile touch screens) */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => handleScroll("left")}
            aria-label="Scroll left"
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 sm:-translate-x-4 z-20 hidden md:flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white text-neutral-900 shadow-xl border border-neutral-200 hover:bg-neutral-50 hover:scale-105 transition-all"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {/* Scroll Right Button (Desktop only to prevent horizontal overflow on mobile touch screens) */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => handleScroll("right")}
            aria-label="Scroll right"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 sm:translate-x-4 z-20 hidden md:flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white text-neutral-900 shadow-xl border border-neutral-200 hover:bg-neutral-50 hover:scale-105 transition-all"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        {/* Horizontal Scrollable Row */}
        <div
          ref={scrollRef}
          className="flex gap-3 sm:gap-5 overflow-x-auto scroll-smooth pb-4 pt-1 scrollbar-none snap-x snap-mandatory"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {needs.map((need) => (
            <Link
              key={need.id}
              href={need.href}
              className="group relative flex-shrink-0 w-[155px] sm:w-[215px] md:w-[235px] aspect-[3/4.2] snap-start overflow-hidden rounded-[18px] sm:rounded-[20px] bg-neutral-950 shadow-md border border-black/5 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 ring-1 ring-black/5"
            >
              {/* 1. Full-Bleed Edge-to-Edge Photographic Background */}
              <Image
                src={need.image}
                alt={need.title}
                fill
                priority
                className="object-cover object-center w-full h-full transition-transform duration-700 ease-out group-hover:scale-108"
                sizes="(max-width: 640px) 155px, (max-width: 768px) 215px, 235px"
              />

              {/* 2. Top Dark Gradient Overlay with Title and Subtitle */}
              <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/85 via-black/45 to-transparent px-3 sm:px-4 pt-3 sm:pt-4 pb-12 text-center pointer-events-none">
                <h3 className="font-[family-name:var(--font-display)] text-[13.5px] sm:text-base md:text-[17px] font-bold text-white tracking-tight leading-snug drop-shadow-md">
                  {need.title}
                </h3>
                {need.subtitle && (
                  <p className="mt-1 text-[10px] sm:text-[11.5px] text-neutral-200/90 font-medium drop-shadow-xs leading-tight">
                    {need.subtitle}
                  </p>
                )}
              </div>

              {/* 3. Bottom Gradient with Luxury Studio Pill Button */}
              <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3.5 flex justify-center pointer-events-none bg-gradient-to-t from-black/75 via-black/20 to-transparent">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 rounded-full bg-white/95 group-hover:bg-amber-400 text-ink-950 text-[11px] sm:text-xs font-extrabold shadow-lg backdrop-blur-xs transition-all group-hover:scale-105 pointer-events-auto">
                  <span>Explore</span>
                  <span className="transition-transform group-hover:translate-x-0.5">&rarr;</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
