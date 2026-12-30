"use client";

import {
  GalleryChartSlideView,
  GalleryChartThumbnailIcon,
  getGalleryChartSlides,
} from "@/components/product-gallery-charts";
import type { Product } from "@/types/product";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";

type ProductImageGalleryProps = {
  product: Product;
};

type GallerySlideItem =
  | { type: "image"; id: string; src: string }
  | {
      type: "chart";
      id: string;
      kind: ReturnType<typeof getGalleryChartSlides>[number]["kind"];
      shortLabel: string;
      title: string;
    };

export function ProductImageGallery({ product }: ProductImageGalleryProps) {
  const slides = useMemo<GallerySlideItem[]>(() => {
    const photos = Array.from(
      new Set([product.image, ...(product.gallery ?? [])].filter(Boolean)),
    ).map<GallerySlideItem>((src, idx) => ({
      type: "image",
      id: `photo-${idx}-${src}`,
      src,
    }));

    const chartDefs = getGalleryChartSlides(product).map<GallerySlideItem>((def) => ({
      type: "chart",
      id: def.id,
      kind: def.kind,
      shortLabel: def.shortLabel,
      title: def.title,
    }));

    return [...photos, ...chartDefs];
  }, [product]);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[activeIndex] || slides[0];
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handlePrev = () => {
    const nextIdx = (activeIndex - 1 + slides.length) % slides.length;
    setActiveIndex(nextIdx);
    scrollToThumbnail(nextIdx);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % slides.length;
    setActiveIndex(nextIdx);
    scrollToThumbnail(nextIdx);
  };

  const scrollToThumbnail = (idx: number) => {
    if (scrollContainerRef.current) {
      const children = scrollContainerRef.current.children;
      if (children[idx]) {
        (children[idx] as HTMLElement).scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    }
  };

  const handleScrollLeft = () => {
    scrollContainerRef.current?.scrollBy({ left: -160, behavior: "smooth" });
  };

  const handleScrollRight = () => {
    scrollContainerRef.current?.scrollBy({ left: 160, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* 1. Main Showcase Display */}
      <div className="relative w-full overflow-hidden rounded-3xl border border-ink-200/80 bg-white shadow-xs">
        <div className="relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/3] w-full bg-[#faf8f4]/50 flex items-center justify-center overflow-hidden">
          {activeSlide?.type === "image" ? (
            <div className="relative h-full w-full p-3 sm:p-6">
              <Image
                src={activeSlide.src}
                alt={`${product.name} - View ${activeIndex + 1}`}
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 55vw, 680px"
                className="object-contain p-2 sm:p-4 transition-all duration-300"
              />
            </div>
          ) : activeSlide ? (
            <GalleryChartSlideView kind={activeSlide.kind} product={product} />
          ) : null}

          {/* Badges over photos only (never covering text charts) */}
          {activeSlide?.type === "image" && (product.badge || product.popular) && (
            <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex flex-wrap gap-1.5">
              {product.badge ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#131110]/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 shadow-xs backdrop-blur-xs">
                  <Sparkles className="h-3 w-3" aria-hidden />
                  {product.badge}
                </span>
              ) : null}
            </div>
          )}

          {/* Left / Right Chevron Controls */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-ink-900 shadow-md transition-all hover:bg-white hover:scale-105 active:scale-95 border border-ink-200/80 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-ink-900 shadow-md transition-all hover:bg-white hover:scale-105 active:scale-95 border border-ink-200/80 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4 stroke-[2.5]" />
              </button>

              <div className="absolute bottom-3 right-3 z-10 rounded-full bg-ink-950/75 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white tracking-wider">
                {activeIndex + 1} / {slides.length}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. Single-Row Thumbnails (Photos + Interactive Size Charts & Guidelines) */}
      {slides.length > 1 && (
        <div className="relative flex items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={handleScrollLeft}
            aria-label="Scroll left thumbnails"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 shadow-2xs hover:bg-ink-50 hover:text-ink-950 transition-all cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
          </button>

          <div
            ref={scrollContainerRef}
            className="flex flex-nowrap gap-2.5 overflow-x-auto no-scrollbar scroll-smooth py-1 px-0.5 flex-1"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    scrollToThumbnail(idx);
                  }}
                  aria-label={slide.type === "chart" ? slide.title : `View photo ${idx + 1}`}
                  className={`group relative h-16 w-16 sm:h-18 sm:w-18 shrink-0 overflow-hidden rounded-xl border p-1 transition-all duration-200 focus:outline-none cursor-pointer ${
                    isActive
                      ? "border-ink-950 ring-1 ring-ink-950 bg-white shadow-xs"
                      : "border-ink-200/80 bg-white hover:border-ink-400 opacity-85 hover:opacity-100"
                  }`}
                >
                  {slide.type === "image" ? (
                    <div className="relative h-full w-full overflow-hidden rounded-lg bg-[#faf8f4]">
                      <Image
                        src={slide.src}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-contain p-0.5 transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-lg bg-[#faf8f4] px-1 text-center">
                      <GalleryChartThumbnailIcon kind={slide.kind} />
                      <span className="text-[9px] font-extrabold leading-tight text-ink-900 line-clamp-2">
                        {slide.shortLabel}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleScrollRight}
            aria-label="Scroll right thumbnails"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 shadow-2xs hover:bg-ink-50 hover:text-ink-950 transition-all cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>
      )}
    </div>
  );
}
