"use client";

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
  Layers,
  Ruler,
  ShieldAlert,
  Shirt,
} from "lucide-react";

export type GalleryChartKind =
  | "tshirt-size"
  | "tshirt-locations"
  | "envelope-size"
  | "tent-size"
  | "letterhead-bleed"
  | "id-size"
  | "id-batch"
  | "id-policy"
  | "card-size"
  | "design-guidelines";

export type GalleryChartSlideDef = {
  id: string;
  kind: GalleryChartKind;
  shortLabel: string;
  title: string;
};

export function getGalleryChartSlides(product: Product): GalleryChartSlideDef[] {
  const slug = product.slug;
  const slides: GalleryChartSlideDef[] = [];

  if (slug === "tshirt-printing") {
    slides.push(
      { id: "tshirt-size", kind: "tshirt-size", shortLabel: "Size Chart", title: "T-Shirt Size Chart" },
      { id: "tshirt-locations", kind: "tshirt-locations", shortLabel: "Print Areas", title: "Print Locations" },
    );
  } else if (slug === "envelopes" || slug === "presentation-envelopes") {
    slides.push({
      id: "envelope-size",
      kind: "envelope-size",
      shortLabel: "Size Chart",
      title: "Envelope Size Chart",
    });
  } else if (slug === "tent-cards") {
    slides.push({
      id: "tent-size",
      kind: "tent-size",
      shortLabel: "Size Chart",
      title: "Tent Card Size Chart",
    });
  } else if (slug === "letterheads") {
    slides.push({
      id: "letterhead-bleed",
      kind: "letterhead-bleed",
      shortLabel: "Bleed Guide",
      title: "Letterhead Bleed & Safety Guide",
    });
  } else if (
    slug === "id-cards-pvc" ||
    slug === "lanyard-tags" ||
    slug === "id-card-holders" ||
    slug === "yoyo-badge-clips"
  ) {
    slides.push(
      { id: "id-size", kind: "id-size", shortLabel: "ID Size", title: "ID Card Size Chart" },
      { id: "id-batch", kind: "id-batch", shortLabel: "Batch Guide", title: "Multiple Designs Guide" },
      { id: "id-policy", kind: "id-policy", shortLabel: "ID Policy", title: "Authorization Policy" },
    );
  } else if (
    slug === "visiting-cards" ||
    slug === "rounded-visiting-cards" ||
    slug === "premium-visiting-cards"
  ) {
    slides.push({
      id: "card-size",
      kind: "card-size",
      shortLabel: "Size Chart",
      title: "Visiting Card Size Chart",
    });
  }

  slides.push({
    id: "design-guidelines",
    kind: "design-guidelines",
    shortLabel: "Guidelines",
    title: "Design Submission Guidelines",
  });

  return slides;
}

export function GalleryChartThumbnailIcon({ kind }: { kind: GalleryChartKind }) {
  if (kind === "tshirt-size" || kind === "tshirt-locations") {
    return <Shirt className="h-4 w-4 text-ink-800" aria-hidden />;
  }
  if (kind === "id-batch") {
    return <FileSpreadsheet className="h-4 w-4 text-ink-800" aria-hidden />;
  }
  if (kind === "id-policy") {
    return <ShieldAlert className="h-4 w-4 text-amber-700" aria-hidden />;
  }
  if (kind === "design-guidelines") {
    return <FileCheck className="h-4 w-4 text-emerald-700" aria-hidden />;
  }
  return <Ruler className="h-4 w-4 text-ink-800" aria-hidden />;
}

function TShirtSizeChartSlide() {
  const rows = [
    { size: "S", chest: "42", length: "28" },
    { size: "M", chest: "44", length: "29" },
    { size: "L", chest: "46", length: "30" },
    { size: "XL", chest: "48", length: "31" },
    { size: "2XL", chest: "50", length: "32" },
    { size: "3XL", chest: "52", length: "33" },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto text-ink-900">
      <div className="flex items-start justify-between gap-2 border-b border-ink-100 pb-2.5">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
            Size Chart · All Measurements in Inches
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
            Unisex Regular &amp; Oversized T-Shirt Fit
          </h3>
        </div>
        <span className="rounded-full border border-ink-200 bg-[#faf8f4] px-2.5 py-0.5 text-[10px] font-bold text-ink-700">
          Tolerance ±0.5 in
        </span>
      </div>

      <div className="my-3 grid grid-cols-1 sm:grid-cols-[0.85fr_1.15fr] gap-4 items-center">
        {/* Clean Torso Diagram */}
        <svg viewBox="0 0 210 180" className="w-36 sm:w-44 mx-auto h-auto" role="img" aria-label="T-Shirt chest A and length B measurement diagram">
          <path
            d="M55,22 L82,16 Q105,28 128,16 L155,22 L192,58 L170,82 L152,68 L152,162 L58,162 L58,68 L40,82 L18,58 Z"
            fill="#faf8f4"
            stroke="#131110"
            strokeWidth="2.2"
          />
          <line x1="60" y1="84" x2="150" y2="84" stroke="#131110" strokeWidth="1.8" />
          <circle cx="105" cy="84" r="10" fill="#131110" />
          <text x="105" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fbbf24">
            A
          </text>
          <line x1="126" y1="22" x2="126" y2="160" stroke="#475569" strokeDasharray="4 3" strokeWidth="1.6" />
          <circle cx="126" cy="118" r="10" fill="#131110" />
          <text x="126" y="122" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fbbf24">
            B
          </text>
        </svg>

        {/* Clean Measurement Table */}
        <div className="overflow-hidden rounded-xl border border-ink-200">
          <table className="w-full text-center text-xs">
            <thead className="bg-[#131110] text-white text-[10px] uppercase tracking-wider">
              <tr>
                <th className="py-2 px-2">Size</th>
                <th className="py-2 px-2">A · Chest (in)</th>
                <th className="py-2 px-2">B · Length (in)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white font-semibold text-ink-900">
              {rows.map((r) => (
                <tr key={r.size}>
                  <td className="py-1.5 px-2 font-extrabold">{r.size}</td>
                  <td className="py-1.5 px-2">{r.chest}&quot;</td>
                  <td className="py-1.5 px-2">{r.length}&quot;</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="border-t border-ink-100 pt-2 text-[10px] sm:text-[11px] text-ink-500">
        <strong>How to measure:</strong> A — Chest laid flat underarm to underarm × 2. B — Length from highest shoulder point beside collar to bottom hem.
      </p>
    </div>
  );
}

function TShirtPrintLocationsSlide() {
  const spots = [
    { name: "Left Chest Logo", size: "3.5 × 3.5 in", note: "Ideal for brand monogram" },
    { name: "Full Front", size: "10 × 12 in", note: "Bold graphic or event print" },
    { name: "Full Back", size: "10 × 12 in", note: "Team names, slogan or artwork" },
    { name: "Left / Right Sleeve", size: "3 × 3 in", note: "Badge, flag or sponsor logo" },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="border-b border-ink-100 pb-2.5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
          Branding Placements
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
          Available T-Shirt Print Locations &amp; Areas
        </h3>
      </div>

      <div className="my-3 grid grid-cols-2 gap-2.5 sm:gap-3">
        {spots.map((s) => (
          <div
            key={s.name}
            className="rounded-xl border border-ink-200/80 bg-[#faf8f4] p-3 flex flex-col justify-between space-y-1.5"
          >
            <div className="flex items-center justify-between gap-1">
              <Layers className="h-4 w-4 text-ink-800" aria-hidden />
              <span className="rounded-md bg-[#131110] px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {s.size}
              </span>
            </div>
            <div>
              <p className="text-xs font-extrabold text-ink-950">{s.name}</p>
              <p className="text-[11px] text-ink-600">{s.note}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="border-t border-ink-100 pt-2 text-[11px] text-ink-500">
        Mention your preferred print location in order notes or share your placement mockup after upload.
      </p>
    </div>
  );
}

function EnvelopeSizeChartSlide() {
  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="flex items-center justify-between gap-2 border-b border-ink-100 pb-2.5">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
            100GSM Sunshine Paper
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
            Envelope Size Chart
          </h3>
        </div>
        <span className="rounded-full border border-ink-200 bg-[#faf8f4] px-2.5 py-0.5 text-[10px] font-bold text-ink-700">
          Dimensions in mm
        </span>
      </div>

      <svg
        viewBox="0 0 760 245"
        className="w-full h-auto my-2"
        role="img"
        aria-label="Fast Prints Envelope Size Chart comparing C4, #10, A5 and A6 sizes"
      >
        <g transform="translate(20, 12)">
          <path d="M8,24 L142,24 L132,6 L18,6 Z" fill="#faf8f4" stroke="#131110" strokeWidth="2" />
          <rect x="8" y="24" width="134" height="172" rx="4" fill="#ffffff" stroke="#131110" strokeWidth="2" />
          <rect x="18" y="34" width="114" height="152" rx="2" fill="none" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1.2" />
          <text x="115" y="48" fontSize="14" fontWeight="800" fill="#131110">C4</text>
          <text x="75" y="106" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">A4 Document</text>
          <text x="75" y="122" textAnchor="middle" fontSize="10" fill="#64748b">Safe Print Zone</text>
          <text x="75" y="214" textAnchor="middle" fontSize="12" fontWeight="800" fill="#111827">229 × 324 mm</text>
        </g>

        <g transform="translate(215, 52)">
          <path d="M6,20 L114,20 L106,6 L14,6 Z" fill="#faf8f4" stroke="#131110" strokeWidth="2" />
          <rect x="6" y="20" width="108" height="136" rx="4" fill="#ffffff" stroke="#131110" strokeWidth="2" />
          <rect x="15" y="29" width="90" height="118" rx="2" fill="none" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1.2" />
          <text x="86" y="42" fontSize="13" fontWeight="800" fill="#131110">#10</text>
          <text x="60" y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">Office 9.5×4.5&quot;</text>
          <text x="60" y="174" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#111827">107.95 × 234.95 mm</text>
        </g>

        <g transform="translate(390, 62)">
          <path d="M6,18 L114,18 L106,5 L14,5 Z" fill="#faf8f4" stroke="#131110" strokeWidth="2" />
          <rect x="6" y="18" width="108" height="128" rx="4" fill="#ffffff" stroke="#131110" strokeWidth="2" />
          <rect x="15" y="27" width="90" height="110" rx="2" fill="none" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1.2" />
          <text x="88" y="40" fontSize="13" fontWeight="800" fill="#131110">A5</text>
          <text x="60" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">Booklet / Invite</text>
          <text x="60" y="164" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#111827">148 × 210 mm</text>
        </g>

        <g transform="translate(565, 84)">
          <path d="M6,15 L96,15 L89,4 L13,4 Z" fill="#faf8f4" stroke="#131110" strokeWidth="2" />
          <rect x="6" y="15" width="90" height="104" rx="4" fill="#ffffff" stroke="#131110" strokeWidth="2" />
          <rect x="15" y="23" width="72" height="88" rx="2" fill="none" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1.2" />
          <text x="74" y="36" fontSize="12.5" fontWeight="800" fill="#131110">A6</text>
          <text x="51" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">Card Envelope</text>
          <text x="51" y="138" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#111827">105 × 148 mm</text>
        </g>
      </svg>
    </div>
  );
}

function TentCardSizeChartSlide() {
  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="border-b border-ink-100 pb-2.5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
          300GSM Lykam Matte Board
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
          Tent Card Size Chart (Folded Display Sizes)
        </h3>
      </div>

      <svg
        viewBox="0 0 760 250"
        className="w-full h-auto my-2"
        role="img"
        aria-label="Fast Prints Tent Card Size Chart comparing A4, A5 and A6 sizes"
      >
        <g transform="translate(20, 12)">
          <text x="0" y="12" fontSize="12" fontWeight="800" fill="#131110">A4 Landscape</text>
          <rect x="0" y="20" width="210" height="145" rx="6" fill="#faf8f4" stroke="#131110" strokeWidth="2" />
          <rect x="10" y="30" width="190" height="125" rx="3" fill="none" stroke="#94a3b8" strokeDasharray="4 3" />
          <text x="105" y="96" textAnchor="middle" fontSize="13" fontWeight="800" fill="#131110">11.7 × 8.3 in</text>
        </g>

        <g transform="translate(268, 34)">
          <text x="0" y="12" fontSize="12" fontWeight="800" fill="#131110">A5 Landscape</text>
          <rect x="0" y="20" width="156" height="110" rx="6" fill="#faf8f4" stroke="#131110" strokeWidth="2" />
          <rect x="9" y="29" width="138" height="92" rx="3" fill="none" stroke="#94a3b8" strokeDasharray="4 3" />
          <text x="78" y="78" textAnchor="middle" fontSize="12" fontWeight="800" fill="#131110">8.3 × 5.8 in</text>
        </g>

        <g transform="translate(460, 12)">
          <text x="0" y="12" fontSize="12" fontWeight="800" fill="#131110">A5 Portrait</text>
          <rect x="0" y="20" width="110" height="150" rx="6" fill="#faf8f4" stroke="#131110" strokeWidth="2" />
          <rect x="9" y="29" width="92" height="132" rx="3" fill="none" stroke="#94a3b8" strokeDasharray="4 3" />
          <text x="55" y="98" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#131110">5.8 × 8.3 in</text>
        </g>

        <g transform="translate(605, 16)">
          <text x="0" y="12" fontSize="11.5" fontWeight="800" fill="#131110">A6 Portrait</text>
          <rect x="0" y="20" width="84" height="110" rx="5" fill="#faf8f4" stroke="#131110" strokeWidth="1.8" />
          <text x="42" y="80" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#131110">4.1 × 5.8 in</text>
        </g>

        <g transform="translate(605, 148)">
          <text x="0" y="12" fontSize="11.5" fontWeight="800" fill="#131110">A6 Landscape</text>
          <rect x="0" y="20" width="112" height="72" rx="5" fill="#faf8f4" stroke="#131110" strokeWidth="1.8" />
          <text x="56" y="60" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#131110">5.8 × 4.1 in</text>
        </g>
      </svg>
    </div>
  );
}

function LetterheadBleedSlide() {
  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="border-b border-ink-100 pb-2.5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
          Prepress Blueprint
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
          Design Help for A4 Letterhead
        </h3>
      </div>

      <div className="my-2 grid sm:grid-cols-[150px_1fr] gap-4 items-center">
        <svg viewBox="0 0 180 230" className="w-32 mx-auto h-auto" role="img" aria-label="A4 Letterhead Bleed and Safety zone">
          <rect x="8" y="8" width="164" height="214" rx="4" fill="#faf8f4" stroke="#131110" strokeWidth="2.2" />
          <rect x="17" y="17" width="146" height="196" rx="3" fill="none" stroke="#e11d48" strokeDasharray="5 3" strokeWidth="1.8" />
          <rect x="26" y="26" width="128" height="178" rx="2" fill="#ffffff" stroke="#059669" strokeWidth="1.6" />
          <text x="90" y="112" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065f46">Safe Area</text>
          <text x="90" y="128" textAnchor="middle" fontSize="9.5" fill="#475569">Logo &amp; Address Zone</text>
        </svg>

        <div className="space-y-2 text-xs">
          <div className="rounded-xl border border-ink-200 bg-[#faf8f4] px-3 py-2">
            <p className="font-extrabold text-ink-950">Bleed Size: 8.38&quot; × 11.81&quot; (213 × 300 mm)</p>
            <p className="text-[11px] text-ink-600">Extend backgrounds to avoid white edges after trimming.</p>
          </div>
          <div className="rounded-xl border border-ink-200 bg-white px-3 py-2">
            <p className="font-extrabold text-ink-950">Final Cut Size: 8.3&quot; × 11.7&quot; (210 × 297 mm)</p>
            <p className="text-[11px] text-ink-600">Standard A4 trimmed stationery sheet.</p>
          </div>
          <div className="rounded-xl border border-ink-200 bg-[#faf8f4] px-3 py-2">
            <p className="font-extrabold text-ink-950">Safety Area: 8.15&quot; × 11.6&quot; (207 × 294 mm)</p>
            <p className="text-[11px] text-ink-600">Keep logos, GSTIN, and phone inside safe margins.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function VisitingCardSizeSlide() {
  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="border-b border-ink-100 pb-2.5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
          Standard Business Card Dimensions
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
          Visiting Card Size &amp; Safe Margin Guide
        </h3>
      </div>

      <svg viewBox="0 0 420 200" className="w-full max-w-md mx-auto h-auto my-2" role="img" aria-label="Visiting Card 3.5 x 2 inch bleed and trim dimensions">
        <rect x="40" y="18" width="340" height="145" rx="8" fill="#faf8f4" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1.6" />
        <rect x="52" y="28" width="316" height="125" rx="6" fill="#ffffff" stroke="#131110" strokeWidth="2.4" />
        <rect x="66" y="42" width="288" height="97" rx="3" fill="none" stroke="#d97706" strokeDasharray="4 3" strokeWidth="1.4" />
        <text x="210" y="84" textAnchor="middle" fontSize="14" fontWeight="800" fill="#131110">
          3.5 × 2 inches (89 × 51 mm)
        </text>
        <text x="210" y="104" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          Keep names &amp; logos inside amber Safe Zone · 3 mm bleed outside
        </text>
        <text x="210" y="186" textAnchor="middle" fontSize="11" fontWeight="700" fill="#131110">
          Bold 8 pt+ minimum font recommended for crisp readability
        </text>
      </svg>
    </div>
  );
}

function IdSizeSlide() {
  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="border-b border-ink-100 pb-2.5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
          CR80 Standard Format
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
          ID Card Size Chart (85 × 55 mm)
        </h3>
      </div>

      <svg viewBox="0 0 420 190" className="w-full max-w-md mx-auto h-auto my-2" role="img" aria-label="ID Card 85 x 55 mm size chart">
        <rect x="65" y="16" width="290" height="136" rx="14" fill="#ffffff" stroke="#131110" strokeWidth="2.4" />
        <rect x="76" y="27" width="268" height="114" rx="8" fill="#faf8f4" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1.3" />
        <rect x="190" y="22" width="40" height="5" rx="2.5" fill="#cbd5e1" />
        <rect x="92" y="46" width="90" height="72" rx="6" fill="#ffffff" stroke="#131110" strokeWidth="1.4" />
        <text x="137" y="86" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#131110">PHOTO</text>
        <rect x="200" y="52" width="125" height="10" rx="4" fill="#131110" />
        <rect x="200" y="72" width="95" height="8" rx="4" fill="#d97706" />
        <rect x="200" y="90" width="115" height="7" rx="3.5" fill="#94a3b8" />
        <rect x="200" y="106" width="80" height="7" rx="3.5" fill="#cbd5e1" />
        <line x1="65" y1="166" x2="355" y2="166" stroke="#131110" strokeDasharray="3 3" strokeWidth="1.5" />
        <text x="210" y="182" textAnchor="middle" fontSize="12" fontWeight="800" fill="#131110">85 mm Width × 55 mm Height</text>
      </svg>
    </div>
  );
}

function IdBatchSlide() {
  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="border-b border-ink-100 pb-2.5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
          Multiple Employee Designs
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
          Requirements for Batch ID Orders
        </h3>
      </div>

      <div className="my-3 grid sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-ink-200 bg-[#faf8f4] p-4 space-y-1.5">
          <div className="flex items-center gap-2 font-extrabold text-xs text-ink-950">
            <FileSpreadsheet className="h-4 w-4 text-amber-700" aria-hidden />
            <span>Step 1 · Excel Sheet</span>
          </div>
          <p className="text-[11px] sm:text-xs text-ink-600 leading-relaxed">
            List each team member&apos;s Name, Designation, ID Number, Blood Group &amp; Contact cleanly in an Excel file.
          </p>
        </div>

        <div className="rounded-2xl border border-ink-200 bg-[#faf8f4] p-4 space-y-1.5">
          <div className="flex items-center gap-2 font-extrabold text-xs text-ink-950">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden />
            <span>Step 2 · Photos in ZIP</span>
          </div>
          <p className="text-[11px] sm:text-xs text-ink-600 leading-relaxed">
            Name each portrait file by employee ID and bundle into a ZIP folder (or upload separate files per design).
          </p>
        </div>
      </div>

      <p className="border-t border-ink-100 pt-2 text-[11px] text-ink-600">
        Email Excel + ZIP to <strong className="text-ink-950">fastprintsdigital@gmail.com</strong> or share on WhatsApp (+91 63669 12357).
      </p>
    </div>
  );
}

function IdPolicySlide() {
  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="flex items-center gap-2 border-b border-ink-100 pb-2.5">
        <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" aria-hidden />
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
            Fast Prints Security Compliance
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
            Authorization Letter Requirement
          </h3>
        </div>
      </div>

      <div className="my-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-bold text-ink-900">
        <div className="rounded-xl border border-ink-200 bg-[#faf8f4] p-3 space-y-1.5">
          <Landmark className="h-4 w-4 mx-auto text-ink-800" aria-hidden />
          <span>Govt. Org</span>
        </div>
        <div className="rounded-xl border border-ink-200 bg-[#faf8f4] p-3 space-y-1.5">
          <Building2 className="h-4 w-4 mx-auto text-ink-800" aria-hidden />
          <span>Corporate Firm</span>
        </div>
        <div className="rounded-xl border border-ink-200 bg-[#faf8f4] p-3 space-y-1.5">
          <GraduationCap className="h-4 w-4 mx-auto text-ink-800" aria-hidden />
          <span>Schools &amp; Colleges</span>
        </div>
        <div className="rounded-xl border border-ink-200 bg-[#faf8f4] p-3 space-y-1.5">
          <AlertTriangle className="h-4 w-4 mx-auto text-amber-700" aria-hidden />
          <span>Bank / Finance</span>
        </div>
      </div>

      <p className="rounded-xl border border-ink-200 bg-[#faf8f4] p-3 text-[11px] sm:text-xs text-ink-700 leading-relaxed">
        Fast Prints requires an official letter of authorization on company or institutional letterhead before printing organizational ID cards.
      </p>
    </div>
  );
}

function DesignGuidelinesSlide({ product }: { product: Product }) {
  const guidelines = getDesignGuidelines(product);

  return (
    <div className="w-full h-full flex flex-col justify-between bg-white p-4 sm:p-6 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-2.5">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">
            Fast Prints Prepress Checklist
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-ink-950">
            Design Submission Guidelines
          </h3>
        </div>
        <span className="rounded-full border border-ink-200 bg-[#faf8f4] px-2.5 py-0.5 text-[10px] font-bold text-ink-800">
          300 DPI · CMYK
        </span>
      </div>

      <ul className="my-2.5 space-y-2 text-[11px] sm:text-xs text-ink-700">
        {guidelines.map((g, idx) => (
          <li key={g.label} className="flex items-start gap-2.5 leading-snug">
            <span className="mt-0.5 inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded bg-[#131110] px-1 text-[9px] font-black text-amber-300">
              {idx + 1}
            </span>
            <span>
              <strong className="text-ink-950">{g.label}:</strong> {g.value}
            </span>
          </li>
        ))}
        <li className="flex items-start gap-2.5 leading-snug">
          <span className="mt-0.5 inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded bg-[#131110] px-1 text-[9px] font-black text-amber-300">
            {guidelines.length + 1}
          </span>
          <span>
            <strong className="text-ink-950">One Design Per Job:</strong> Each order item holds one design; place separate items for multiple artworks.
          </span>
        </li>
      </ul>

      <p className="border-t border-ink-100 pt-2 text-[10px] sm:text-[11px] font-medium text-ink-500">
        Free BTM prepress check verifies resolution, bleed margins &amp; cut safety before printing.
      </p>
    </div>
  );
}

export function GalleryChartSlideView({
  kind,
  product,
}: {
  kind: GalleryChartKind;
  product: Product;
}) {
  switch (kind) {
    case "tshirt-size":
      return <TShirtSizeChartSlide />;
    case "tshirt-locations":
      return <TShirtPrintLocationsSlide />;
    case "envelope-size":
      return <EnvelopeSizeChartSlide />;
    case "tent-size":
      return <TentCardSizeChartSlide />;
    case "letterhead-bleed":
      return <LetterheadBleedSlide />;
    case "card-size":
      return <VisitingCardSizeSlide />;
    case "id-size":
      return <IdSizeSlide />;
    case "id-batch":
      return <IdBatchSlide />;
    case "id-policy":
      return <IdPolicySlide />;
    case "design-guidelines":
    default:
      return <DesignGuidelinesSlide product={product} />;
  }
}
