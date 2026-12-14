"use client";

import { useCart } from "@/context/cart-context";
import { useRequireCustomerLogin } from "@/context/customer-auth-context";
import { formatINR } from "@/lib/currency";
import {
  calculateConfiguratorPrice,
  getStandardDeliveryCharge,
} from "@/lib/pricing-calculator";
import type { Product } from "@/types/product";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  Loader2,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
  UploadCloud,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

function getFinishSwatchColor(label: string): string | null {
  const l = label.toLowerCase();
  if (l.includes("gold")) return "bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600";
  if (l.includes("silver")) return "bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400";
  if (l.includes("linen cream") || l.includes("ivory")) return "bg-[#f5ebd6]";
  if (l.includes("linen white") || l.includes("needle")) return "bg-[#fafafa] border border-ink-300";
  if (l.includes("canvas") || l.includes("linenweave")) return "bg-[#ede8dc]";
  if (l.includes("velvet")) return "bg-ink-900";
  if (l.includes("matt")) return "bg-ink-400";
  if (l.includes("gloss")) return "bg-sky-400";
  return null;
}

/** Crisp circular radio/check indicator for white option cards. */
function SelectionIndicator({ active }: { active: boolean }) {
  return (
    <span
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
        active
          ? "border-ink-950 bg-ink-950 text-white"
          : "border-ink-300 bg-white"
      }`}
    >
      {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
    </span>
  );
}

export function ProductConfigurator({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { gate, loading } = useRequireCustomerLogin();

  const isVisitingCard =
    product.slug === "visiting-cards" ||
    product.slug === "rounded-visiting-cards" ||
    product.slug === "premium-visiting-cards";
  const hasOptionalLamination =
    product.slug === "visiting-cards" || product.slug === "rounded-visiting-cards";

  const [selectedSize, setSelectedSize] = useState(product.options.sizes[0] || "");
  const [wantsLamination, setWantsLamination] = useState(false);
  const [selectedFinish, setSelectedFinish] = useState(
    hasOptionalLamination ? "No Lamination (Plain 350GSM)" : product.options.finishes[0] || ""
  );
  const [selectedUnits, setSelectedUnits] = useState(product.options.quantities[0] || 100);
  const [printSide, setPrintSide] = useState<"Single-Sided (S/S)" | "Double-Sided (D/S)">(
    "Single-Sided (S/S)"
  );
  const [cornerStyle, setCornerStyle] = useState<"Standard (Square Corners)" | "Rounded Corners">(
    product.slug === "rounded-visiting-cards" ? "Rounded Corners" : "Standard (Square Corners)"
  );
  const [deliveryMode, setDeliveryMode] = useState<"bangalore" | "pickup">("pickup");

  const availableFinishes = useMemo(() => {
    if (hasOptionalLamination) {
      if (!wantsLamination) {
        return ["No Lamination (Plain 350GSM)"];
      }
      return product.slug === "rounded-visiting-cards"
        ? ["Matt Lamination (350GSM)", "Glossy Lamination (350GSM)", "Velvet Touch Lamination"]
        : ["Matt Lamination (350GSM)", "Glossy Lamination (350GSM)"];
    }
    return product.options.finishes;
  }, [hasOptionalLamination, product.slug, product.options.finishes, wantsLamination]);

  useEffect(() => {
    if (availableFinishes.length > 0 && !availableFinishes.includes(selectedFinish)) {
      setSelectedFinish(availableFinishes[0]);
    }
  }, [availableFinishes, selectedFinish]);

  // Design Upload State
  const [designFile, setDesignFile] = useState<File | null>(null);
  const [designFileUrl, setDesignFileUrl] = useState<string | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [uploadingDesign, setUploadingDesign] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadMethod, setUploadMethod] = useState<"upload" | "whatsapp">("upload");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCartModal, setShowCartModal] = useState(false);

  const deliveryChargePreview = getStandardDeliveryCharge(product.slug, selectedUnits);

  const priceDetails = useMemo(() => {
    return calculateConfiguratorPrice({
      productSlug: product.slug,
      selectedSize,
      selectedFinish,
      selectedUnits,
      quantity: 1,
      printSide,
      basePrice: product.basePrice,
      deliveryMode,
    });
  }, [
    product.slug,
    product.basePrice,
    selectedSize,
    selectedFinish,
    selectedUnits,
    printSide,
    deliveryMode,
  ]);

  // Compute live unit price preview across all quantity tiers
  const tierPreviews = useMemo(() => {
    return (product.options.quantities || []).map((units) => {
      const calc = calculateConfiguratorPrice({
        productSlug: product.slug,
        selectedSize,
        selectedFinish,
        selectedUnits: units,
        quantity: 1,
        printSide,
        basePrice: product.basePrice,
        deliveryMode: "pickup",
      });
      return {
        units,
        unitPrice: calc.unitPrice,
        unitWithGst: Math.round(calc.unitPrice * 1.18 * 100) / 100,
        totalWithGst: calc.totalWithGst,
      };
    });
  }, [product.slug, product.basePrice, product.options.quantities, selectedSize, selectedFinish, printSide]);

  const turnaroundLower = (product.turnaround || "").toLowerCase();
  const supportsSameDay = turnaroundLower.includes("same-day") || turnaroundLower.includes("instant");
  const minQty = product.options.quantities?.[0] || 1;

  const hasBothSidesOption =
    isVisitingCard || product.slug === "brochures" || product.slug === "pamphlets";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDesignFile(file);
      setDesignFileUrl(null);
      setUploadingDesign(true);
      setUploadError(null);

      try {
        const localPreview = URL.createObjectURL(file);
        setLocalPreviewUrl(localPreview);
      } catch {
        setLocalPreviewUrl(null);
      }

      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.url) {
          setDesignFileUrl(data.url);
          setUploadError(null);
        } else {
          setUploadError(data?.error || "Upload failed. Please try again or share on WhatsApp.");
        }
      } catch (err) {
        console.error("Design upload error:", err);
        setUploadError("Upload network issue. Please retry upload or submit via WhatsApp.");
      } finally {
        setUploadingDesign(false);
      }
    }
  };

  const handleAddToCart = () => {
    gate(`/${product.slug}`, () => {
      const deliveryTag =
        deliveryMode === "bangalore"
          ? ` · Same-Day Delivery 4–6 hrs (₹${priceDetails.deliveryCharge})`
          : " · BTM Store Pickup (Free)";
      addToCart({
        product: {
          ...product,
          basePrice: priceDetails.grandTotal,
        },
        quantity: 1,
        selectedSize,
        selectedFinish: `${selectedFinish}${
          hasBothSidesOption
            ? ` (${printSide === "Double-Sided (D/S)" ? "Double-Sided" : "Single-Sided"})`
            : ""
        }${isVisitingCard ? ` · ${cornerStyle}` : ""}${deliveryTag}`,
        selectedUnits,
        unitPrice: priceDetails.grandTotal,
        deliveryCharge: priceDetails.deliveryCharge,
        designFileName: designFile
          ? designFile.name
          : uploadMethod === "whatsapp"
            ? "Submitting on WhatsApp"
            : undefined,
        designFileUrl: designFileUrl || undefined,
      });
      setShowCartModal(true);
    });
  };

  const whatsappUrl = useMemo(() => {
    const text = encodeURIComponent(
      `Hi Fast Prints, I want to order ${product.name} / send my design:\n` +
        `• Product: ${product.name}\n` +
        `• Size: ${selectedSize}\n` +
        (isVisitingCard ? `• Corner Style: ${cornerStyle}\n` : "") +
        `• Finish / Material: ${selectedFinish}\n` +
        (hasBothSidesOption
          ? `• Print Sides: ${
              printSide === "Double-Sided (D/S)"
                ? "Double-Sided (Front & Back)"
                : "Single-Sided (Front Only)"
            }\n`
          : "") +
        `• Quantity: ${selectedUnits} units\n` +
        `• Delivery: ${
          deliveryMode === "bangalore"
            ? `Same-Day Delivery 4–6 hrs (+₹${priceDetails.deliveryCharge})`
            : "Store Pickup BTM (Free)"
        }\n` +
        `• Total Payable: ${formatINR(priceDetails.grandTotal)} (inclusive of all taxes${
          priceDetails.deliveryCharge > 0 ? " & delivery" : ""
        })\n` +
        `• Artwork: ${
          designFile ? `Uploaded ${designFile.name}` : "Sharing file directly on WhatsApp"
        }\n` +
        `Please confirm soft proof & delivery!`
    );
    return `https://wa.me/916366912357?text=${text}`;
  }, [
    product.name,
    selectedSize,
    cornerStyle,
    selectedFinish,
    hasBothSidesOption,
    printSide,
    selectedUnits,
    deliveryMode,
    designFile,
    priceDetails.grandTotal,
    priceDetails.deliveryCharge,
    isVisitingCard,
  ]);

  const inclGstPerUnit = Math.round(priceDetails.unitPrice * 1.18 * 100) / 100;
  const selectClass =
    "w-full appearance-none rounded-xl border border-ink-200 bg-white px-4 py-3 pr-10 text-xs sm:text-sm font-semibold text-ink-950 transition-all hover:border-ink-300 focus:border-ink-400 focus:outline-none cursor-pointer";
  const activeOptionBtn =
    "border-ink-400 bg-white text-ink-950 shadow-2xs";
  const idleOptionBtn =
    "border-ink-200 bg-white text-ink-700 hover:border-ink-300 hover:bg-ink-50/40";

  return (
    <div className="space-y-4">
      {/* Live Selection Header + Configurator Options */}
      <div className="space-y-5 rounded-3xl border border-ink-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-3.5">
          <div>
            <h3 className="font-[family-name:var(--font-display)] text-base font-extrabold text-ink-950 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-ink-700" />
              Configure Your Print
            </h3>
            <p className="text-xs text-ink-500 mt-0.5">
              Select dimensions, stock, and quantity tier below.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-ink-200 px-3.5 py-2 text-right shadow-2xs">
            <p className="text-[11px] font-semibold text-ink-600">
              Buy {selectedUnits.toLocaleString("en-IN")} for{" "}
              <span className="font-extrabold text-ink-950">{formatINR(priceDetails.totalWithGst)}</span>
            </p>
            <p className="text-[10px] font-medium text-ink-500">
              ₹{inclGstPerUnit.toFixed(2)} / unit · All taxes incl.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* 1. Size / Dimensions (Dropdown when 3+, crisp white buttons for 2, clean chip for 1) */}
          {product.options.sizes?.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <label htmlFor="config-size-select">Size / Format</label>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  {product.options.sizes.length} option{product.options.sizes.length > 1 ? "s" : ""}
                </span>
              </div>

              {product.options.sizes.length === 1 ? (
                <div className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-xs font-bold text-ink-950 shadow-2xs">
                  <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>{product.options.sizes[0]}</span>
                </div>
              ) : product.options.sizes.length === 2 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.options.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold text-left transition-all cursor-pointer ${
                          active ? activeOptionBtn : idleOptionBtn
                        }`}
                      >
                        <span className="truncate">{size}</span>
                        <SelectionIndicator active={active} />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="relative">
                  <select
                    id="config-size-select"
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className={selectClass}
                  >
                    {product.options.sizes.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
                </div>
              )}
            </div>
          )}

          {/* 1.5 Corner Style Toggle (Visiting Cards) */}
          {isVisitingCard && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <span>Corner Cut</span>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  Square vs Die-Cut 0.6 cm Round
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCornerStyle("Standard (Square Corners)")}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    cornerStyle === "Standard (Square Corners)" ? activeOptionBtn : idleOptionBtn
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-5 w-8 shrink-0 border border-current rounded-none opacity-80" />
                    <div>
                      <span className="block text-xs font-extrabold">Standard Edges</span>
                      <span className="text-[10px] text-ink-500">Crisp 90° corners</span>
                    </div>
                  </div>
                  <SelectionIndicator active={cornerStyle === "Standard (Square Corners)"} />
                </button>

                <button
                  type="button"
                  onClick={() => setCornerStyle("Rounded Corners")}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    cornerStyle === "Rounded Corners" ? activeOptionBtn : idleOptionBtn
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-5 w-8 shrink-0 border border-current rounded-md opacity-80" />
                    <div>
                      <span className="block text-xs font-extrabold">Rounded Corners</span>
                      <span className="text-[10px] text-ink-500">0.6 cm smooth die-cut</span>
                    </div>
                  </div>
                  <SelectionIndicator active={cornerStyle === "Rounded Corners"} />
                </button>
              </div>
            </div>
          )}

          {/* 2. Lamination / Paper Stock Selector (Dropdown when 3+, white buttons for 2, clean chip for 1) */}
          {hasOptionalLamination ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <span>Lamination</span>
                <span className="text-ink-500 font-medium normal-case text-[11px]">
                  {wantsLamination ? "With Lamination" : "No Lamination (Plain)"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setWantsLamination(false)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                    !wantsLamination ? activeOptionBtn : idleOptionBtn
                  }`}
                >
                  <div>
                    <span className="block font-extrabold">No Finish (Plain)</span>
                    <span className="text-[11px] font-medium text-ink-500">
                      350GSM Board
                    </span>
                  </div>
                  <SelectionIndicator active={!wantsLamination} />
                </button>
                <button
                  type="button"
                  onClick={() => setWantsLamination(true)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                    wantsLamination ? activeOptionBtn : idleOptionBtn
                  }`}
                >
                  <div>
                    <span className="block font-extrabold">With Lamination</span>
                    <span className="text-[11px] font-medium text-ink-500">
                      Matt, Glossy or Velvet
                    </span>
                  </div>
                  <SelectionIndicator active={wantsLamination} />
                </button>
              </div>

              {wantsLamination && (
                availableFinishes.length > 2 ? (
                  <div className="relative mt-1">
                    <select
                      aria-label="Select lamination finish"
                      value={selectedFinish}
                      onChange={(e) => setSelectedFinish(e.target.value)}
                      className={selectClass}
                    >
                      {availableFinishes.map((finish) => (
                        <option key={finish} value={finish}>
                          {finish}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {availableFinishes.map((finish) => {
                      const active = selectedFinish === finish;
                      const swatch = getFinishSwatchColor(finish);
                      return (
                        <button
                          key={finish}
                          type="button"
                          onClick={() => setSelectedFinish(finish)}
                          className={`inline-flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                            active ? activeOptionBtn : idleOptionBtn
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 truncate">
                            {swatch && <span className={`h-3 w-3 rounded-full shrink-0 ${swatch}`} />}
                            <span className="truncate">{finish}</span>
                          </span>
                          <SelectionIndicator active={active} />
                        </button>
                      );
                    })}
                  </div>
                )
              )}
            </div>
          ) : (
            availableFinishes?.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                  <label htmlFor="config-finish-select">Paper Stock &amp; Finish</label>
                  <span className="text-[11px] font-medium normal-case text-ink-500">
                    {availableFinishes.length} choice{availableFinishes.length > 1 ? "s" : ""}
                  </span>
                </div>

                {availableFinishes.length === 1 ? (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-xs font-bold text-ink-950 shadow-2xs">
                    {getFinishSwatchColor(availableFinishes[0]) && (
                      <span className={`h-3 w-3 rounded-full shrink-0 ${getFinishSwatchColor(availableFinishes[0])}`} />
                    )}
                    <span>{availableFinishes[0]}</span>
                  </div>
                ) : availableFinishes.length === 2 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {availableFinishes.map((finish) => {
                      const active = selectedFinish === finish;
                      const swatch = getFinishSwatchColor(finish);
                      return (
                        <button
                          key={finish}
                          type="button"
                          onClick={() => setSelectedFinish(finish)}
                          className={`inline-flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold text-left transition-all cursor-pointer ${
                            active ? activeOptionBtn : idleOptionBtn
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 truncate">
                            {swatch && <span className={`h-3 w-3 rounded-full shrink-0 ${swatch}`} />}
                            <span className="truncate">{finish}</span>
                          </span>
                          <SelectionIndicator active={active} />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="relative">
                    <select
                      id="config-finish-select"
                      value={selectedFinish}
                      onChange={(e) => setSelectedFinish(e.target.value)}
                      className={selectClass}
                    >
                      {availableFinishes.map((finish) => (
                        <option key={finish} value={finish}>
                          {finish}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
                  </div>
                )}
              </div>
            )
          )}

          {/* 3. Print Sides */}
          {hasBothSidesOption && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <span>Print Side</span>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  Single vs Double-Sided
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  [
                    { value: "Single-Sided (S/S)", title: "Single-Sided", sub: "Front Side Only" },
                    { value: "Double-Sided (D/S)", title: "Double-Sided", sub: "Front & Back Color" },
                  ] as const
                ).map((opt) => {
                  const active = printSide === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPrintSide(opt.value)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                        active ? activeOptionBtn : idleOptionBtn
                      }`}
                    >
                      <div>
                        <span className="block text-xs font-extrabold">{opt.title}</span>
                        <span className="text-[11px] text-ink-500">{opt.sub}</span>
                      </div>
                      <SelectionIndicator active={active} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Quantity & Pricing Dropdown (clean prices without GST clutter; note below) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold uppercase tracking-wider text-ink-700">
              <label htmlFor="config-qty-select">Quantity &amp; Price</label>
              <span className="text-emerald-700 font-semibold normal-case text-[11px] sm:text-xs">
                {minQty > 1 ? `MOQ ${minQty} · Bulk savings available` : "Bulk savings available"}
              </span>
            </div>
            <div className="relative">
              <select
                id="config-qty-select"
                value={selectedUnits}
                onChange={(e) => setSelectedUnits(Number(e.target.value))}
                className={selectClass}
              >
                {tierPreviews.map((tier, idx) => {
                  const isBestValue = tierPreviews.length >= 3 && idx === tierPreviews.length - 1;
                  return (
                    <option key={tier.units} value={tier.units}>
                      {tier.units.toLocaleString("en-IN")} units — {formatINR(tier.totalWithGst)} (₹{tier.unitWithGst.toFixed(2)}/pc)
                      {isBestValue ? " ★ Best Value" : ""}
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            </div>
            <p className="text-[11px] font-medium text-ink-500 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Inclusive of all charges &amp; 18% GST · Prepress check included.</span>
            </p>
          </div>

          {/* 5. Collection / Delivery Option (Shown on ALL products: BTM Pickup Free vs Bangalore Courier) */}
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold uppercase tracking-wider text-ink-700">
              <span>Collection / Delivery</span>
              <span
                className={`normal-case font-semibold text-[11px] sm:text-xs ${
                  deliveryMode === "bangalore" ? "text-ink-700" : "text-emerald-700"
                }`}
              >
                {deliveryMode === "bangalore"
                  ? `Same-Day Delivery (4–6 hrs): +${formatINR(deliveryChargePreview)}`
                  : "BTM Store Pickup: Free"}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setDeliveryMode("pickup")}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                  deliveryMode === "pickup" ? activeOptionBtn : idleOptionBtn
                }`}
              >
                <div>
                  <span className="block font-extrabold">BTM Store Pickup</span>
                  <span className="text-[11px] font-semibold text-emerald-700">
                    Free Express Counter (₹0)
                  </span>
                </div>
                <SelectionIndicator active={deliveryMode === "pickup"} />
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMode("bangalore")}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                  deliveryMode === "bangalore" ? activeOptionBtn : idleOptionBtn
                }`}
              >
                <div>
                  <span className="block font-extrabold">Same-Day Delivery</span>
                  <span className="text-[11px] font-medium text-ink-500">
                    +{formatINR(deliveryChargePreview)} · 4 to 6 hrs delivery
                  </span>
                </div>
                <SelectionIndicator active={deliveryMode === "bangalore"} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Design Upload Option */}
      <div className="space-y-3 rounded-3xl border border-ink-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-3">
          <h3 className="font-[family-name:var(--font-display)] text-sm sm:text-base font-extrabold text-ink-950 flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-ink-700" />
            Upload Design / Artwork
          </h3>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            Free Soft Proof
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setUploadMethod("upload")}
            className={`flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-xl border transition-all cursor-pointer ${
              uploadMethod === "upload" ? activeOptionBtn : idleOptionBtn
            }`}
          >
            <span>Upload Ready File</span>
            <SelectionIndicator active={uploadMethod === "upload"} />
          </button>
          <button
            type="button"
            onClick={() => setUploadMethod("whatsapp")}
            className={`flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-xl border transition-all cursor-pointer ${
              uploadMethod === "whatsapp" ? activeOptionBtn : idleOptionBtn
            }`}
          >
            <span>Send via WhatsApp</span>
            <SelectionIndicator active={uploadMethod === "whatsapp"} />
          </button>
        </div>

        {uploadMethod === "upload" ? (
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.ai,.cdr,.psd,.eps,.jpg,.jpeg,.png,.svg,.zip"
              className="hidden"
            />

            {!designFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="group flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-300 p-5 text-center transition-all hover:border-ink-400 hover:bg-ink-50/40 cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-100 text-ink-600 group-hover:bg-ink-900 group-hover:text-white transition-colors">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <p className="mt-2 text-xs font-extrabold text-ink-900">
                  Click to Browse or Drop Print Artwork
                </p>
                <p className="mt-0.5 text-[11px] text-ink-500">
                  PDF, AI, CDR, PSD, PNG, JPG (up to 50MB)
                </p>
              </div>
            ) : uploadingDesign ? (
              <div className="flex items-center gap-3 rounded-xl border border-ink-200 bg-ink-50/70 p-4 text-xs">
                <Loader2 className="h-5 w-5 shrink-0 animate-spin text-ink-700" />
                <div>
                  <p className="font-extrabold text-ink-900">Uploading {designFile.name}...</p>
                  <p className="text-[10px] text-ink-500">Preparing file for prepress check</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50/70 p-3 text-xs">
                  <div className="flex items-center gap-2.5 truncate">
                    <FileCheck2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    <div className="truncate">
                      <p className="font-extrabold text-emerald-950 truncate">{designFile.name}</p>
                      <p className="text-[10px] text-emerald-700">
                        {(designFile.size / (1024 * 1024)).toFixed(2)} MB · Ready for print
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(designFileUrl || localPreviewUrl) && (
                      <a
                        href={designFileUrl || localPreviewUrl || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-200"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Preview
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setDesignFile(null);
                        setDesignFileUrl(null);
                        setLocalPreviewUrl(null);
                        setUploadError(null);
                      }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-400 hover:bg-emerald-100 hover:text-ink-700 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {uploadError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-[11px] text-red-700">
                    {uploadError}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs text-emerald-900 space-y-2">
            <p className="leading-relaxed">
              Need help creating artwork? Place your order and send your logo or text on WhatsApp for a free soft proof from our BTM team.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-emerald-800 hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
              Chat with Designer (+91 63669 12357)
            </a>
          </div>
        )}
      </div>

      {/* SECTION 3: Total & Primary Action Card (Clean White Studio Theme) */}
      <div className="rounded-3xl border border-ink-200/80 bg-white text-ink-950 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
              Total Payable
            </p>
            <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
              <span className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-black text-ink-950">
                {formatINR(priceDetails.grandTotal)}
              </span>
              {priceDetails.compareAtUnitPrice ? (
                <span className="text-sm text-ink-400 line-through">
                  ₹{priceDetails.compareAtUnitPrice}/pc
                </span>
              ) : null}
            </div>
            <p className="text-xs font-medium text-ink-600 mt-1">
              Inclusive of all charges &amp; 18% GST
              {priceDetails.deliveryCharge > 0
                ? ` · Includes ₹${priceDetails.deliveryCharge} Same-Day Delivery (4–6 hrs)`
                : " · Free BTM Store Pickup"}
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-[1fr_auto]">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={loading || uploadingDesign}
            className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 px-5 font-extrabold text-sm sm:text-base text-ink-950 bg-brand-500 hover:bg-brand-400 disabled:opacity-60 transition-all active:scale-[0.99] shadow-sm cursor-pointer"
          >
            <ShoppingCart className="h-5 w-5" />
            <span>
              {uploadingDesign
                ? "Uploading Artwork…"
                : `Add to Cart — ${formatINR(priceDetails.grandTotal)}`}
            </span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-ink-200 bg-white hover:border-ink-400 hover:bg-ink-50 px-4 py-3.5 text-xs sm:text-sm font-bold text-ink-900 transition"
          >
            <MessageCircle className="h-4 w-4 text-emerald-600" />
            <span>WhatsApp Order</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-ink-100 text-[11px] font-medium text-ink-600">
          <span className="inline-flex items-center gap-1.5">
            {supportsSameDay ? (
              <Zap className="h-3.5 w-3.5 text-ink-700" />
            ) : (
              <Truck className="h-3.5 w-3.5 text-emerald-600" />
            )}
            <span>{supportsSameDay ? "Same-day before 2 PM" : `Turnaround: ${product.turnaround}`}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Free BTM Counter Pickup</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <PackageCheck className="h-3.5 w-3.5 text-ink-700" />
            <span>Prepress Checked</span>
          </span>
        </div>
      </div>

      {/* Added To Cart Modal */}
      {showCartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-ink-100 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-ink-950">
                    Added to Your Cart
                  </h4>
                  <p className="text-xs text-ink-500">Order configured &amp; ready</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCartModal(false)}
                className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-ink-50 p-4 border border-ink-100 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-ink-950 text-sm">
                <span>{product.name}</span>
                <span>{formatINR(priceDetails.grandTotal)}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-ink-600">
                <span className="bg-white border border-ink-200 px-2 py-0.5 rounded-md">
                  {selectedSize}
                </span>
                <span className="bg-white border border-ink-200 px-2 py-0.5 rounded-md">
                  {selectedFinish}
                </span>
                <span className="bg-white border border-ink-200 px-2 py-0.5 rounded-md">
                  {selectedUnits} units
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowCartModal(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-ink-200 py-3 text-xs sm:text-sm font-bold text-ink-800 hover:bg-ink-50 cursor-pointer"
              >
                Continue Shopping
              </button>
              <Link
                href="/cart"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-500 hover:bg-brand-400 py-3 text-xs sm:text-sm font-extrabold text-ink-950 shadow-sm"
              >
                <Check className="h-4 w-4" />
                View Cart &amp; Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
