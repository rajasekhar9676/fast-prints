"use client";

import { getDesignGuidelines } from "@/lib/design-guidelines";
import type { Product } from "@/types/product";
import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  FileCheck,
  HelpCircle,
  Layers,
} from "lucide-react";

type TabId = "specs" | "guidelines" | "faq";

export function ProductInfoTabs({
  product,
}: {
  product: Product;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("specs");
  const [openFaq, setOpenFaq] = useState<number>(0);
  const guidelines = getDesignGuidelines(product);

  const faqs = [
    {
      q: `What is the minimum order quantity (MOQ) and turnaround for ${product.name}?`,
      a: `You can start ordering ${product.name} from ${product.options.quantities?.[0] ?? 1} unit(s). Store hours are 10:00 AM – 7:00 PM (Monday to Saturday) with walk-in pickup at BTM 2nd Stage or courier delivery across Bengaluru.`,
    },
    {
      q: "What file formats can I upload for printing?",
      a: "We accept print-ready PDF, CorelDRAW (CDR), Adobe Illustrator (AI), Photoshop (PSD), and high-resolution PNG/JPG files. Need layout help? Select WhatsApp Design Assistance and our BTM studio team will prepare a soft proof.",
    },
    {
      q: "Are GST tax invoices provided for business orders?",
      a: "Yes. Every Fast Prints order includes GST, and businesses can enter their Company Name & GSTIN at checkout for a formal B2B tax invoice.",
    },
    {
      q: "Do you inspect artwork before starting production?",
      a: "Yes — every uploaded artwork undergoes a complimentary prepress audit for resolution, bleed margins, cutlines, and safe text zones before printing.",
    },
  ];

  const tabs: { id: TabId; label: string; Icon: typeof Layers }[] = [
    { id: "specs", label: "Materials, Sizes & Quantities", Icon: Layers },
    { id: "guidelines", label: "Design & File Specs", Icon: FileCheck },
    { id: "faq", label: "Frequently Asked Questions", Icon: HelpCircle },
  ];

  return (
    <section className="mt-10 sm:mt-12 rounded-3xl border border-ink-200/80 bg-white shadow-xs overflow-hidden">
      {/* Tab Navigation Strip */}
      <div
        role="tablist"
        aria-label="Product specifications and FAQs"
        className="flex overflow-x-auto border-b border-ink-200/80 bg-[#faf8f4] px-3 sm:px-6 pt-3 gap-1.5 sm:gap-2 scrollbar-none"
      >
        {tabs.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(id)}
              className={`relative inline-flex shrink-0 items-center gap-2 rounded-t-xl px-4 py-3 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-white text-ink-950 border border-b-0 border-ink-200/80 shadow-2xs"
                  : "text-ink-600 hover:text-ink-950 hover:bg-white/60"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-amber-600" : "text-ink-400"}`} aria-hidden />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-8">
        {activeTab === "specs" && (
          <div className="space-y-5">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-ink-950">
                Available Sizes, Stocks &amp; Quantity Tiers
              </h2>
              <p className="text-xs sm:text-sm text-ink-600 mt-1">
                Verified production specifications available at Fast Prints BTM 2nd Stage, Bengaluru.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {product.options.sizes?.length > 0 && (
                <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-4 sm:p-5 space-y-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-ink-950">
                    Sizes &amp; Formats
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-ink-700 font-medium">
                    {product.options.sizes.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.options.finishes?.length > 0 && (
                <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-4 sm:p-5 space-y-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-ink-950">
                    Materials &amp; Finishes
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-ink-700 font-medium">
                    {product.options.finishes.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.options.quantities?.length > 0 && (
                <div className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-4 sm:p-5 space-y-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-ink-950">
                    Instant Order Quantities
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {product.options.quantities.map((q) => (
                      <span
                        key={q}
                        className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-xs font-bold text-ink-900"
                      >
                        {q.toLocaleString("en-IN")}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "guidelines" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-ink-950">
                Design Submission &amp; Artwork Guidelines
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-[#faf8f4] px-3 py-1 text-xs font-bold text-ink-800">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
                Free Prepress Check Included
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {guidelines.map((g, idx) => (
                <div
                  key={g.label}
                  className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-4 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-[#131110] px-1 text-[10px] font-black text-amber-300">
                      0{idx + 1}
                    </span>
                    <p className="text-xs font-extrabold text-ink-950">{g.label}</p>
                  </div>
                  <p className="text-xs text-ink-600 leading-relaxed">{g.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "faq" && (
          <div className="space-y-3 max-w-3xl">
            <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-ink-950 mb-4">
              Frequently Asked Questions
            </h2>
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-ink-200/80 bg-[#faf8f4] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs sm:text-sm font-bold text-ink-950 cursor-pointer hover:bg-white transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-ink-500 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-ink-200/70 bg-white px-4 py-3.5 text-xs sm:text-sm text-ink-600 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
