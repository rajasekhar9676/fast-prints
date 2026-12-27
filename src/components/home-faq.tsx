"use client";

import type { FaqItem } from "@/types/cms-content";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useState } from "react";

export function HomeFaq({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-ink-200/80 bg-white shadow-xs">
      <div className="border-b border-ink-100 bg-gradient-to-b from-[#fffdf8] to-white px-6 py-7 text-center md:px-10 md:py-9">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-800">
          <HelpCircle className="h-3.5 w-3.5 text-amber-600" aria-hidden />
          <span>Got questions?</span>
        </div>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-extrabold text-ink-950 md:text-3xl tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="mx-auto mt-1.5 max-w-xl text-xs sm:text-sm text-ink-500">
          Click any question below to view details about turnaround, artwork files, GST billing &amp; Bengaluru delivery.
        </p>
      </div>

      <div className="divide-y divide-ink-100">
        {faqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className={`transition-colors ${isOpen ? "bg-amber-50/40" : "hover:bg-ink-50/60"}`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5 text-left cursor-pointer"
              >
                <span
                  className={`font-[family-name:var(--font-display)] text-sm sm:text-base md:text-lg font-extrabold transition-colors ${
                    isOpen ? "text-ink-950" : "text-ink-900"
                  }`}
                >
                  {item.question}
                </span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all ${
                    isOpen
                      ? "border-amber-400 bg-amber-400 text-ink-950 rotate-180"
                      : "border-ink-200 bg-white text-ink-600"
                  }`}
                >
                  <ChevronDown className="h-4 w-4" aria-hidden />
                </span>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 sm:px-8 sm:pb-6 -mt-1 text-xs sm:text-sm leading-relaxed text-ink-600">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
