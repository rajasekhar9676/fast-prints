"use client";

import type { Product } from "@/types/product";
import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  FileCheck,
  HelpCircle,
  Layers,
  Ruler,
  Sparkles,
} from "lucide-react";

type TabId = "overview" | "specs" | "guidelines" | "faq";

export function ProductInfoTabs({
  product,
  categoryTitle,
  idealFor,
}: {
  product: Product;
  categoryTitle: string;
  idealFor: string;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [openFaq, setOpenFaq] = useState<number>(0);

  const isCard =
    product.slug === "visiting-cards" ||
    product.slug === "rounded-visiting-cards" ||
    product.slug === "premium-visiting-cards";
  const isWideFormat =
    product.slug.includes("banner") ||
    product.slug.includes("standee") ||
    product.slug.includes("sunboard") ||
    product.slug.includes("sunpack") ||
    product.slug.includes("canopy") ||
    product.slug.includes("board");
  const isSticker = product.slug.includes("sticker") || product.slug.includes("label");

  const guidelines = isCard
    ? [
        { label: "Bleed Size", value: "3.7 × 2.2 in (94 × 56 mm) including 2.5 mm bleed on all sides; trimmed to 3.5 × 2 in (89 × 51 mm)." },
        { label: "Safe Margin", value: "Keep logos, phone numbers, and borders at least 5 mm inside the trim line." },
        { label: "Resolution & Color", value: "300–500 DPI in CMYK color mode for crisp rich blacks and accurate brand tones." },
        { label: "Typography", value: "Use 6–8 pt minimum font size; convert all fonts to outlines / curves before export." },
        { label: "QR Codes & Proof", value: "Verify all QR links, spellings, and contrast; designs print exactly as approved." },
      ]
    : isWideFormat
      ? [
          { label: "Bleed & Borders", value: "Add 1–2 inch extra bleed for hems, pockets, or eyelet folding where applicable." },
          { label: "Resolution", value: "150–300 DPI at full scale in CMYK color profile (PDF, CDR, AI, or high-res TIFF/PNG)." },
          { label: "Safe Margin", value: "Keep text and logos 2 inches away from grommets, corners, and standee clamp bars." },
          { label: "Typography", value: "Convert all text to curves/outlines and embed linked bitmap images." },
        ]
      : isSticker
        ? [
            { label: "Cut Path / Contour", value: "Include a vector cutline layer for custom contour shapes, or choose square/round/rectangle grid sizes." },
            { label: "Resolution & Mode", value: "300 DPI CMYK for clean barcode edges, micro-text legibility, and vivid metallic/PVC prints." },
            { label: "Safe Zone", value: "Keep MRP text, barcodes, and fine borders 3 mm inside the kiss-cut edge." },
          ]
        : [
            { label: "Bleed Margin", value: "Extend background colors/images 3 mm beyond the final trim size on all four sides." },
            { label: "Resolution & Color", value: "300 DPI high-resolution CMYK files (PDF, AI, CDR, PSD, or PNG)." },
            { label: "Fonts & Vectors", value: "Convert all text to outlines/curves and avoid hairline strokes thinner than 0.25 pt." },
            { label: "File Check", value: "Our BTM prepress team inspects bleed, resolution & orientation before running production." },
          ];

  const faqs = [
    {
      q: `What is the minimum order quantity (MOQ) and turnaround for ${product.name}?`,
      a: `You can start ordering ${product.name} from ${product.options.quantities?.[0] ?? 1} unit(s). Standard production turnaround is ${product.turnaround || "24–48 hrs"} with walk-in collection at BTM 2nd Stage or delivery across Bengaluru.`,
    },
    {
      q: "What file formats can I upload for printing?",
      a: "We accept print-ready PDF, CorelDRAW (CDR), Adobe Illustrator (AI), Photoshop (PSD), and high-resolution PNG/JPG files. Don't have print-ready artwork yet? Choose WhatsApp Assistance and our BTM design team will prepare a free soft proof.",
    },
    {
      q: "Are GST invoices provided for business orders?",
      a: "Yes. Every Fast Prints bill includes GST, and if your company has a GSTIN, simply enter it during checkout to claim B2B input tax credit.",
    },
    {
      q: "Do you inspect artwork before printing?",
      a: "Yes — every uploaded file receives a complimentary prepress check for bleed margins, resolution, cutlines, and safe text zones before production starts.",
    },
  ];

  const tabs: { id: TabId; label: string; Icon: typeof Sparkles }[] = [
    { id: "overview", label: "Overview", Icon: Sparkles },
    { id: "specs", label: "Materials & Specs", Icon: Layers },
    { id: "guidelines", label: "Design Guidelines", Icon: Ruler },
    { id: "faq", label: "FAQs", Icon: HelpCircle },
  ];

  return (
    <section className="mt-10 sm:mt-14 rounded-3xl border border-ink-200/80 bg-white shadow-xs overflow-hidden">
      {/* Tab Navigation Strip */}
      <div
        role="tablist"
        aria-label="Product specifications and guidelines"
        className="flex overflow-x-auto border-b border-ink-200/80 bg-[#faf9f6] px-3 sm:px-6 pt-3 gap-1 sm:gap-2 scrollbar-none"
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
                  : "text-ink-600 hover:text-ink-950 hover:bg-white/50"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-brand-600" : "text-ink-400"}`} aria-hidden />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-8">
        {activeTab === "overview" && (
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-start">
            <div className="space-y-4">
              <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold text-ink-950">
                About {product.name}
              </h2>
              <p className="text-sm text-ink-700 leading-relaxed">
                {product.description || product.shortDescription}
              </p>

              {product.highlights && product.highlights.length > 0 && (
                <div className="pt-2 space-y-2.5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-500">
                    Key Highlights
                  </h3>
                  <ul className="grid gap-2.5 sm:grid-cols-2">
                    {product.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-ink-100 bg-ink-50/50 p-3 text-xs sm:text-sm font-medium text-ink-800"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-4 rounded-2xl border border-ink-100 bg-[#faf9f6] p-5">
              <div className="space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700">
                  Ideal Applications
                </span>
                <p className="text-sm font-semibold text-ink-900 leading-relaxed">{idealFor}</p>
              </div>
              <div className="border-t border-ink-200/70 pt-3 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-ink-500 block">Department</span>
                  <span className="font-bold text-ink-950">{categoryTitle}</span>
                </div>
                <div>
                  <span className="text-ink-500 block">Min Order Qty</span>
                  <span className="font-bold text-ink-950">
                    {product.options.quantities?.[0] ?? 1} unit(s)
                  </span>
                </div>
                <div>
                  <span className="text-ink-500 block">Turnaround</span>
                  <span className="font-bold text-ink-950">{product.turnaround}</span>
                </div>
                <div>
                  <span className="text-ink-500 block">B2B GST Ready</span>
                  <span className="font-bold text-emerald-700">18% Tax Invoice</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "specs" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-ink-950">
                Available Sizes, Stocks &amp; Finishes
              </h2>
              <p className="text-xs sm:text-sm text-ink-600 mt-1">
                All configurable options verified for digital and offset production at our BTM 2nd Stage facility.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {product.options.sizes?.length > 0 && (
                <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4 space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                    Sizes &amp; Formats
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-ink-800 font-medium">
                    {product.options.sizes.map((s) => (
                      <li key={s} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.options.finishes?.length > 0 && (
                <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4 space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                    Paper Stocks &amp; Finishes
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-ink-800 font-medium">
                    {product.options.finishes.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.options.quantities?.length > 0 && (
                <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4 space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                    Quantity Tiers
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
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-ink-950">
                  Artwork &amp; Print Preparation Guidelines
                </h2>
                <p className="text-xs sm:text-sm text-ink-600 mt-0.5">
                  Follow these print-ready specs so text stays tack-sharp and colors match cleanly.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                <FileCheck className="h-3.5 w-3.5" /> Free Prepress Check Included
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {guidelines.map((g, idx) => (
                <div
                  key={g.label}
                  className="rounded-2xl border border-ink-100 bg-ink-50/50 p-4 space-y-1"
                >
                  <p className="text-xs font-extrabold text-ink-950">
                    {idx + 1}. {g.label}
                  </p>
                  <p className="text-xs text-ink-600 leading-relaxed">{g.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "faq" && (
          <div className="space-y-3 max-w-3xl">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-ink-950 mb-4">
              Frequently Asked Questions
            </h2>
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-ink-200/80 bg-[#faf9f6] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs sm:text-sm font-bold text-ink-950 cursor-pointer hover:bg-white/70 transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-ink-500 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-ink-200/60 bg-white px-4 py-3 text-xs sm:text-sm text-ink-600 leading-relaxed">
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
