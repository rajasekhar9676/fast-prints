import { getDesignGuidelines } from "@/lib/design-guidelines";
import type { Product } from "@/types/product";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileCheck,
  FileSpreadsheet,
  GraduationCap,
  Landmark,
  Ruler,
  ShieldAlert,
} from "lucide-react";

function EnvelopeSizeChartSvg() {
  return (
    <div className="rounded-3xl border border-ink-200/80 bg-[#faf8f4] p-5 sm:p-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-950 text-amber-300">
            <Ruler className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-ink-950">
              Fast Prints Envelope Size Guide
            </h3>
            <p className="text-[11px] text-ink-500">
              100GSM Sunshine Paper · Proportional Cut Reference
            </p>
          </div>
        </div>
        <span className="rounded-full border border-ink-200 bg-white px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink-700">
          CMYK Safe Zones
        </span>
      </div>

      <svg
        viewBox="0 0 760 250"
        className="w-full h-auto"
        role="img"
        aria-label="Fast Prints Envelope Size Chart comparing C4, #10, A5 and A6 sizes"
      >
        {/* C4: 324 x 229 mm */}
        <g transform="translate(20, 16)">
          <path
            d="M8,24 L142,24 L132,6 L18,6 Z"
            fill="#fef3c7"
            stroke="#d97706"
            strokeWidth="2"
          />
          <rect
            x="8"
            y="24"
            width="134"
            height="176"
            rx="4"
            fill="#fffbeb"
            stroke="#d97706"
            strokeWidth="2"
          />
          <rect
            x="18"
            y="34"
            width="114"
            height="156"
            rx="2"
            fill="none"
            stroke="#f59e0b"
            strokeDasharray="4 3"
            strokeWidth="1.2"
          />
          <text x="115" y="48" fontSize="14" fontWeight="800" fill="#92400e">
            C4
          </text>
          <text x="75" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b45309">
            A4 Document
          </text>
          <text x="75" y="125" textAnchor="middle" fontSize="10" fill="#78350f">
            Print Safe Area
          </text>
          <text x="75" y="218" textAnchor="middle" fontSize="12" fontWeight="800" fill="#111827">
            229 × 324 mm
          </text>
        </g>

        {/* #10 / 9.5 x 4.5 in */}
        <g transform="translate(210, 44)">
          <path
            d="M8,20 L108,20 L100,4 L16,4 Z"
            fill="#dbeafe"
            stroke="#2563eb"
            strokeWidth="2"
          />
          <rect
            x="8"
            y="20"
            width="100"
            height="148"
            rx="4"
            fill="#eff6ff"
            stroke="#2563eb"
            strokeWidth="2"
          />
          <rect
            x="16"
            y="28"
            width="84"
            height="132"
            rx="2"
            fill="none"
            stroke="#60a5fa"
            strokeDasharray="4 3"
            strokeWidth="1.2"
          />
          <text x="84" y="42" fontSize="13" fontWeight="800" fill="#1e40af">
            #10
          </text>
          <text x="58" y="92" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">
            9.5&quot; × 4.5&quot;
          </text>
          <text x="58" y="108" textAnchor="middle" fontSize="9.5" fill="#1e3a8a">
            Letter Fold
          </text>
          <text x="58" y="190" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#111827">
            108 × 235 mm
          </text>
        </g>

        {/* A5: 210 x 148 mm */}
        <g transform="translate(385, 62)">
          <path
            d="M8,18 L112,18 L104,4 L16,4 Z"
            fill="#d1fae5"
            stroke="#059669"
            strokeWidth="2"
          />
          <rect
            x="8"
            y="18"
            width="104"
            height="132"
            rx="4"
            fill="#ecfdf5"
            stroke="#059669"
            strokeWidth="2"
          />
          <rect
            x="16"
            y="26"
            width="88"
            height="116"
            rx="2"
            fill="none"
            stroke="#34d399"
            strokeDasharray="4 3"
            strokeWidth="1.2"
          />
          <text x="90" y="39" fontSize="13" fontWeight="800" fill="#065f46">
            A5
          </text>
          <text x="60" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
            Catalog / Invite
          </text>
          <text x="60" y="100" textAnchor="middle" fontSize="9.5" fill="#064e3b">
            A5 Booklet Fit
          </text>
          <text x="60" y="172" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#111827">
            148 × 210 mm
          </text>
        </g>

        {/* A6: 148 x 105 mm */}
        <g transform="translate(570, 92)">
          <path
            d="M8,16 L94,16 L86,4 L16,4 Z"
            fill="#ffe4e6"
            stroke="#e11d48"
            strokeWidth="2"
          />
          <rect
            x="8"
            y="16"
            width="86"
            height="102"
            rx="4"
            fill="#fff1f2"
            stroke="#e11d48"
            strokeWidth="2"
          />
          <rect
            x="15"
            y="23"
            width="72"
            height="88"
            rx="2"
            fill="none"
            stroke="#fb7185"
            strokeDasharray="4 3"
            strokeWidth="1.2"
          />
          <text x="74" y="36" fontSize="12.5" fontWeight="800" fill="#9f1239">
            A6
          </text>
          <text x="51" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#be123c">
            Greeting / Card
          </text>
          <text x="51" y="142" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#111827">
            105 × 148 mm
          </text>
        </g>
      </svg>
    </div>
  );
}

function TentCardSizeChartSvg() {
  return (
    <div className="rounded-3xl border border-ink-200/80 bg-[#faf8f4] p-5 sm:p-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-950 text-amber-300">
            <Ruler className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-ink-950">
              Tent Card Size Comparison (Folded Area)
            </h3>
            <p className="text-[11px] text-ink-500">
              300GSM Lykam Matte Board · Self-Standing Display Sizes
            </p>
          </div>
        </div>
      </div>

      <svg
        viewBox="0 0 760 270"
        className="w-full h-auto"
        role="img"
        aria-label="Fast Prints Tent Card Size Chart comparing A4 Landscape, A5 Landscape, A5 Portrait, A6 Portrait and A6 Landscape"
      >
        {/* A4 Landscape 11.7 x 8.3 in */}
        <g transform="translate(20, 14)">
          <text x="0" y="12" fontSize="12" fontWeight="800" fill="#1e3a8a">
            A4 Landscape
          </text>
          <rect
            x="0"
            y="20"
            width="210"
            height="148"
            rx="6"
            fill="#eff6ff"
            stroke="#2563eb"
            strokeWidth="2"
          />
          <rect
            x="10"
            y="30"
            width="190"
            height="128"
            rx="3"
            fill="none"
            stroke="#60a5fa"
            strokeDasharray="4 3"
          />
          <text x="105" y="96" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d4ed8">
            11.7 × 8.3 in
          </text>
        </g>

        {/* A5 Landscape 8.3 x 5.8 in */}
        <g transform="translate(270, 38)">
          <text x="0" y="12" fontSize="12" fontWeight="800" fill="#065f46">
            A5 Landscape
          </text>
          <rect
            x="0"
            y="20"
            width="156"
            height="110"
            rx="6"
            fill="#ecfdf5"
            stroke="#059669"
            strokeWidth="2"
          />
          <rect
            x="9"
            y="29"
            width="138"
            height="92"
            rx="3"
            fill="none"
            stroke="#34d399"
            strokeDasharray="4 3"
          />
          <text x="78" y="78" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">
            8.3 × 5.8 in
          </text>
        </g>

        {/* A5 Portrait 5.8 x 8.3 in */}
        <g transform="translate(465, 14)">
          <text x="0" y="12" fontSize="12" fontWeight="800" fill="#92400e">
            A5 Portrait
          </text>
          <rect
            x="0"
            y="20"
            width="110"
            height="156"
            rx="6"
            fill="#fffbeb"
            stroke="#d97706"
            strokeWidth="2"
          />
          <rect
            x="9"
            y="29"
            width="92"
            height="138"
            rx="3"
            fill="none"
            stroke="#fbbf24"
            strokeDasharray="4 3"
          />
          <text x="55" y="102" textAnchor="middle" fontSize="12" fontWeight="800" fill="#b45309">
            5.8 × 8.3 in
          </text>
        </g>

        {/* A6 Portrait 4.1 x 5.8 in */}
        <g transform="translate(612, 34)">
          <text x="0" y="12" fontSize="11.5" fontWeight="800" fill="#6b21a8">
            A6 Portrait
          </text>
          <rect
            x="0"
            y="20"
            width="82"
            height="116"
            rx="5"
            fill="#faf5ff"
            stroke="#9333ea"
            strokeWidth="2"
          />
          <text x="41" y="82" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7e22ce">
            4.1 × 5.8 in
          </text>
        </g>

        {/* A6 Landscape 5.8 x 4.1 in */}
        <g transform="translate(520, 184)">
          <text x="0" y="10" fontSize="11.5" fontWeight="800" fill="#9f1239">
            A6 Landscape
          </text>
          <rect
            x="0"
            y="18"
            width="116"
            height="64"
            rx="5"
            fill="#fff1f2"
            stroke="#e11d48"
            strokeWidth="2"
          />
          <text x="58" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#be123c">
            5.8 × 4.1 in
          </text>
        </g>
      </svg>
    </div>
  );
}

function LetterheadBleedChartSvg() {
  return (
    <div className="rounded-3xl border border-ink-200/80 bg-[#faf8f4] p-5 sm:p-6 space-y-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-950 text-amber-300">
          <Ruler className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-ink-950">
            A4 Letterhead Bleed &amp; Trim Blueprint
          </h3>
          <p className="text-[11px] text-ink-500">
            Prepare print-ready A4 files with proper bleed &amp; safety margins
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-[160px_1fr] gap-4 items-center">
        <svg
          viewBox="0 0 180 230"
          className="w-36 mx-auto h-auto"
          role="img"
          aria-label="Fast Prints A4 Letterhead Bleed, Trim and Safe Area diagram"
        >
          <rect x="8" y="8" width="164" height="214" rx="4" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="17" y="17" width="146" height="196" rx="3" fill="none" stroke="#e11d48" strokeDasharray="5 3" strokeWidth="1.8" />
          <rect x="26" y="26" width="128" height="178" rx="2" fill="#ecfdf5" stroke="#059669" strokeWidth="1.6" />
          <text x="90" y="112" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065f46">
            Safe Area
          </text>
          <text x="90" y="129" textAnchor="middle" fontSize="10" fontWeight="600" fill="#047857">
            Logo &amp; Address Zone
          </text>
        </svg>

        <div className="space-y-2.5 text-xs">
          <div className="flex items-start gap-2.5 rounded-xl bg-white border border-ink-200 px-3 py-2">
            <span className="mt-1 h-3 w-3 rounded-full bg-ink-950 shrink-0" />
            <div>
              <p className="font-extrabold text-ink-950">Bleed Size: 8.38&quot; × 11.81&quot; (213 × 300 mm)</p>
              <p className="text-[11px] text-ink-500">Extend background colours to avoid white trim edges.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl bg-rose-50/70 border border-rose-200 px-3 py-2">
            <span className="mt-1 h-3 w-3 rounded-full bg-rose-600 shrink-0" />
            <div>
              <p className="font-extrabold text-rose-950">Final Cut Size: 8.3&quot; × 11.7&quot; (210 × 297 mm)</p>
              <p className="text-[11px] text-rose-800/80">Exact standard A4 trimmed letterhead sheet.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2">
            <span className="mt-1 h-3 w-3 rounded-full bg-emerald-600 shrink-0" />
            <div>
              <p className="font-extrabold text-emerald-950">Safety Area: 8.15&quot; × 11.6&quot; (207 × 294 mm)</p>
              <p className="text-[11px] text-emerald-800/80">Keep text, GSTIN, signatures, and phone inside here.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function IdCardVisualGuide() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* 1. CR80 85 x 55 mm Size Blueprint */}
      <div className="rounded-3xl border border-ink-200/80 bg-[#faf8f4] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-950 text-amber-300">
              <Ruler className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-ink-950">
                ID Card CR80 Size Blueprint (85 × 55 mm)
              </h3>
              <p className="text-[11px] text-ink-500">
                3 mm rounded corners · Double-Sided Matte or Semi-Gloss
              </p>
            </div>
          </div>
        </div>

        <svg
          viewBox="0 0 420 190"
          className="w-full max-w-md mx-auto h-auto"
          role="img"
          aria-label="Fast Prints ID Card 85 by 55 mm size chart"
        >
          {/* Outer CR80 card */}
          <rect
            x="65"
            y="18"
            width="290"
            height="136"
            rx="14"
            fill="#ffffff"
            stroke="#0284c7"
            strokeWidth="2.4"
          />
          <rect
            x="76"
            y="29"
            width="268"
            height="114"
            rx="8"
            fill="#f0f9ff"
            stroke="#38bdf8"
            strokeDasharray="4 3"
            strokeWidth="1.3"
          />
          {/* Lanyard slot + Photo box + Lines */}
          <rect x="190" y="24" width="40" height="5" rx="2.5" fill="#cbd5e1" />
          <rect x="92" y="48" width="90" height="72" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
          <text x="137" y="88" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0369a1">
            PHOTO
          </text>
          <rect x="200" y="54" width="125" height="10" rx="4" fill="#0f172a" />
          <rect x="200" y="74" width="95" height="8" rx="4" fill="#f59e0b" />
          <rect x="200" y="92" width="115" height="7" rx="3.5" fill="#94a3b8" />
          <rect x="200" y="108" width="80" height="7" rx="3.5" fill="#cbd5e1" />

          {/* Dimension labels */}
          <line x1="65" y1="168" x2="355" y2="168" stroke="#0f172a" strokeDasharray="3 3" strokeWidth="1.5" />
          <text x="210" y="184" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f172a">
            85 mm (Width)
          </text>
          <line x1="44" y1="18" x2="44" y2="154" stroke="#0f172a" strokeDasharray="3 3" strokeWidth="1.5" />
          <text
            x="28"
            y="88"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill="#0f172a"
            transform="rotate(-90 28 88)"
          >
            55 mm
          </text>
        </svg>
      </div>

      {/* 2 & 3. Batch Data + Official Authorization Policy */}
      <div className="space-y-4">
        <div className="rounded-3xl border border-ink-200/80 bg-[#faf8f4] p-5 flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-amber-300">
            <FileSpreadsheet className="h-4 w-4" aria-hidden />
          </span>
          <div className="text-xs space-y-1">
            <p className="font-extrabold text-ink-950">
              Multiple Employee Cards? Send Excel Data + Photos ZIP
            </p>
            <p className="text-ink-600 leading-relaxed">
              For batches with individual names and portraits, email your Excel sheet plus a ZIP folder of photos (named by employee ID) to{" "}
              <span className="font-bold text-ink-950">fastprintsdigital@gmail.com</span> or share on WhatsApp after ordering.
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-ink-200/80 bg-[#faf8f4] p-5 space-y-3">
          <div className="flex items-center gap-2 text-ink-950">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" aria-hidden />
            <p className="text-xs font-extrabold uppercase tracking-wider">
              Important ID Verification Note · Fast Prints
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-bold text-ink-800">
            <div className="rounded-xl bg-white border border-ink-200/80 p-2.5 space-y-1">
              <Landmark className="h-4 w-4 mx-auto text-ink-800" aria-hidden />
              <span>Govt. Org</span>
            </div>
            <div className="rounded-xl bg-white border border-ink-200/80 p-2.5 space-y-1">
              <Building2 className="h-4 w-4 mx-auto text-ink-800" aria-hidden />
              <span>Corporate Firm</span>
            </div>
            <div className="rounded-xl bg-white border border-ink-200/80 p-2.5 space-y-1">
              <GraduationCap className="h-4 w-4 mx-auto text-ink-800" aria-hidden />
              <span>School / College</span>
            </div>
            <div className="rounded-xl bg-white border border-ink-200/80 p-2.5 space-y-1">
              <AlertTriangle className="h-4 w-4 mx-auto text-ink-800" aria-hidden />
              <span>Bank / Finance</span>
            </div>
          </div>
          <p className="text-[11px] text-ink-600 leading-relaxed">
            Fast Prints requires an official letter of authorization on company or institutional letterhead before printing organizational ID cards. Orders without authorization cannot be processed.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ProductVisualCharts({ product }: { product: Product }) {
  const slug = product.slug;
  const isEnvelope = slug === "envelopes" || slug === "presentation-envelopes";
  const isTentCard = slug === "tent-cards";
  const isLetterhead = slug === "letterheads";
  const isIdSuite =
    slug === "id-cards-pvc" ||
    slug === "lanyard-tags" ||
    slug === "id-card-holders" ||
    slug === "yoyo-badge-clips";
  const guidelines = getDesignGuidelines(product);

  return (
    <div className="space-y-6">
      {isEnvelope && <EnvelopeSizeChartSvg />}
      {isTentCard && <TentCardSizeChartSvg />}
      {isLetterhead && <LetterheadBleedChartSvg />}
      {isIdSuite && <IdCardVisualGuide />}

      {/* High-Luxury Full-Width Architectural Design Guidelines & Artwork Specs */}
      <section className="rounded-3xl border border-ink-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-600">
              Prepress Standards
            </p>
            <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-ink-950">
              Design Guidelines &amp; Artwork Specs
            </h2>
            <p className="text-xs text-ink-500 mt-0.5">
              One design per job · 7 pt+ minimum legible typography · Calibrated 300 DPI CMYK workflow
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-[#faf8f4] px-3.5 py-1 text-xs font-bold text-ink-800">
            <FileCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
            Complimentary Prepress Audit
          </span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {guidelines.map((g, idx) => (
            <div
              key={g.label}
              className="rounded-2xl border border-ink-200/80 bg-[#faf8f4]/75 hover:bg-white hover:border-ink-300 transition-all p-4 sm:p-5 space-y-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[#131110] px-1.5 text-[11px] font-black text-amber-300">
                  0{idx + 1}
                </span>
                <p className="text-xs sm:text-sm font-extrabold text-ink-950">{g.label}</p>
              </div>
              <p className="text-xs text-ink-600 leading-relaxed">{g.value}</p>
            </div>
          ))}
        </div>

        <p className="flex items-center gap-2 border-t border-ink-100 pt-3.5 text-xs font-medium text-ink-500">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden />
          <span>
            Our BTM 2nd Stage prepress team verifies resolution, bleed margins &amp; trim alignment before starting every press run.
          </span>
        </p>
      </section>
    </div>
  );
}
