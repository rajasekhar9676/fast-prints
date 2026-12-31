"use client";

import { useCart } from "@/context/cart-context";
import { useRequireCustomerLogin } from "@/context/customer-auth-context";
import { useOptionalStoreData } from "@/context/store-data-context";
import { formatINR } from "@/lib/currency";
import {
  HEAVY_DISPLAY_DELIVERY_SLUGS,
  calculateConfiguratorPrice,
  getStandardDeliveryCharge,
  isPriorityDeliveryPincode,
} from "@/lib/pricing-calculator";
import type { Product } from "@/types/product";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  Loader2,
  Mail,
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

const MAX_ONLINE_ORDER_QTY = 1000;
const BULK_QUOTE_SENTINEL = 1001;

export function ProductConfigurator({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { gate, loading } = useRequireCustomerLogin();
  const storeData = useOptionalStoreData();
  const deliveryChargeOverride = storeData?.settings?.standardDeliveryCharge;

  const isVisitingCard =
    product.slug === "visiting-cards" ||
    product.slug === "rounded-visiting-cards" ||
    product.slug === "premium-visiting-cards";
  const hasOptionalLamination =
    product.slug === "visiting-cards" || product.slug === "rounded-visiting-cards";
  // Standard visiting cards have crisp 90° edges (Round Corner has its own dedicated page); show corner selector only on Premium cards
  const showCornerCutSelector = product.slug === "premium-visiting-cards";

  const availableFinishes = useMemo(() => {
    if (product.options.pricing?.rules?.length) {
      return product.options.finishes;
    }
    if (hasOptionalLamination) {
      return product.slug === "rounded-visiting-cards"
        ? [
            "No Lamination (Plain 350GSM)",
            "Matt Lamination (350GSM)",
            "Glossy Lamination (350GSM)",
            "Velvet Touch Lamination",
          ]
        : [
            "No Lamination (Plain 350GSM)",
            "Matt Lamination (350GSM)",
            "Glossy Lamination (350GSM)",
          ];
    }
    return product.options.finishes;
  }, [hasOptionalLamination, product.slug, product.options.finishes, product.options.pricing?.rules?.length]);

  const [selectedSize, setSelectedSize] = useState(product.options.sizes[0] || "");
  const [selectedFinish, setSelectedFinish] = useState(
    product.options.finishes[0] || (hasOptionalLamination ? "No Lamination (Plain 350GSM)" : ""),
  );
  const availablePages = product.options.pages ?? [];
  const availableBindings = product.options.bindings ?? [];
  const [selectedPages, setSelectedPages] = useState(availablePages[0] || "");
  const [selectedBinding, setSelectedBinding] = useState(availableBindings[0] || "");

  const isLaminatedVisitingCard =
    hasOptionalLamination &&
    selectedFinish.toLowerCase().includes("lamination") &&
    !selectedFinish.toLowerCase().includes("no lamination");

  const effectiveQuantities = useMemo(() => {
    const base = product.options.quantities || [1];
    if (isLaminatedVisitingCard) {
      const filtered = base.filter((q) => q >= 500);
      return filtered.length > 0 ? filtered : [500, 1000, 1500, 2000];
    }
    if (product.slug === "diaries-planners" && selectedSize.toLowerCase().includes("hardbound")) {
      const filtered = base.filter((q) => q >= 50);
      return filtered.length > 0 ? filtered : base;
    }
    if (product.slug === "lanyard-tags" && !selectedFinish.toLowerCase().includes("multicolour")) {
      const filtered = base.filter((q) => q >= 25);
      return filtered.length > 0 ? filtered : base;
    }
    if (product.slug === "pamphlets" && !selectedSize.toLowerCase().includes("dl")) {
      const filtered = base.filter((q) => q >= 50);
      return filtered.length > 0 ? filtered : base;
    }
    return base;
  }, [isLaminatedVisitingCard, product.options.quantities, product.slug, selectedFinish, selectedSize]);

  const productMaxOnlineQty =
    product.slug === "canopy-tents" || product.slug === "promo-table-stands"
      ? 1
      : product.slug === "easel-stands" ||
          product.slug === "mouse-pad-print" ||
          product.slug === "rollup-standees" ||
          product.slug === "luxury-rollup-standees" ||
          product.slug === "vinyl-stickers-large" ||
          product.slug === "frosted-stickers"
        ? 10
        : product.slug === "round-pin-badges" ||
            product.slug === "normal-stickers" ||
            product.slug === "non-tearable-stickers-pvc" ||
            product.slug === "gold-stickers" ||
            product.slug === "silver-stickers" ||
            product.slug === "transparent-stickers"
          ? 50
          : product.slug === "magazines" || product.slug === "product-catalogue"
            ? 500
            : MAX_ONLINE_ORDER_QTY;
  const maxOrderLabel = productMaxOnlineQty.toLocaleString("en-IN");

  const isSheetStickerProduct =
    product.slug === "normal-stickers" ||
    product.slug === "non-tearable-stickers-pvc" ||
    product.slug === "gold-stickers" ||
    product.slug === "silver-stickers" ||
    product.slug === "transparent-stickers";

  const effectiveMinQty = effectiveQuantities[0] || 1;
  const allowCustomNumericQty = effectiveMinQty === 1 && product.slug !== "test-payment-item";
  const [selectedUnits, setSelectedUnits] = useState(effectiveMinQty);
  const [qtyInput, setQtyInput] = useState(String(effectiveMinQty));
  const [printSide, setPrintSide] = useState<"Single-Sided (S/S)" | "Double-Sided (D/S)">(
    product.slug === "brochures" || product.slug === "danglers" ? "Double-Sided (D/S)" : "Single-Sided (S/S)",
  );
  const [cornerStyle, setCornerStyle] = useState<"Standard (Square Corners)" | "Rounded Corners">(
    product.slug === "rounded-visiting-cards" ? "Rounded Corners" : "Standard (Square Corners)",
  );
  const [deliveryMode, setDeliveryMode] = useState<"bangalore" | "pickup">(
    product.slug === "test-payment-item" ? "pickup" : "bangalore",
  );
  const [deliveryPincode, setDeliveryPincode] = useState("560076");
  const [aiQualityAccepted, setAiQualityAccepted] = useState(false);

  useEffect(() => {
    if (availableFinishes.length > 0 && !availableFinishes.includes(selectedFinish)) {
      setSelectedFinish(availableFinishes[0]);
    }
  }, [availableFinishes, selectedFinish]);

  useEffect(() => {
    if (
      selectedUnits !== BULK_QUOTE_SENTINEL &&
      (selectedUnits < effectiveMinQty || (!allowCustomNumericQty && !effectiveQuantities.includes(selectedUnits)))
    ) {
      setSelectedUnits(effectiveMinQty);
      setQtyInput(String(effectiveMinQty));
    }
  }, [allowCustomNumericQty, effectiveMinQty, effectiveQuantities, selectedUnits]);

  // Design Upload State
  const [designFile, setDesignFile] = useState<File | null>(null);
  const [designFileUrl, setDesignFileUrl] = useState<string | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [uploadingDesign, setUploadingDesign] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadMethod, setUploadMethod] = useState<"upload" | "whatsapp">("upload");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCartModal, setShowCartModal] = useState(false);

  const isBulkQuoteMode = selectedUnits > productMaxOnlineQty;
  const cleanPincode = deliveryPincode.replace(/\D/g, "").slice(0, 6);
  const isHeavyDisplayDelivery = HEAVY_DISPLAY_DELIVERY_SLUGS.has(product.slug);
  const deliveryChargePreview = getStandardDeliveryCharge(
    product.slug,
    selectedUnits,
    deliveryChargeOverride,
    cleanPincode,
  );

  const priceDetails = useMemo(() => {
    return calculateConfiguratorPrice({
      productSlug: product.slug,
      selectedSize,
      selectedFinish,
      selectedPages,
      selectedBinding,
      selectedUnits,
      quantity: 1,
      printSide,
      basePrice: product.basePrice,
      deliveryMode,
      pricing: product.options.pricing,
      deliveryChargeOverride,
      pincode: cleanPincode,
    });
  }, [
    product.slug,
    product.basePrice,
    product.options.pricing,
    selectedSize,
    selectedFinish,
    selectedPages,
    selectedBinding,
    selectedUnits,
    printSide,
    deliveryMode,
    deliveryChargeOverride,
    cleanPincode,
  ]);

  const tierPreviews = useMemo(() => {
    return effectiveQuantities.map((units) => {
      const calc = calculateConfiguratorPrice({
        productSlug: product.slug,
        selectedSize,
        selectedFinish,
        selectedPages,
        selectedBinding,
        selectedUnits: units,
        quantity: 1,
        printSide,
        basePrice: product.basePrice,
        deliveryMode: "pickup",
        pricing: product.options.pricing,
        deliveryChargeOverride,
      });
      return {
        units,
        unitPrice: calc.unitPrice,
        subtotal: calc.subtotal,
        unitWithGst: Math.round(calc.unitPrice * 1.18 * 100) / 100,
        totalWithGst: calc.totalWithGst,
      };
    });
  }, [effectiveQuantities, product.slug, product.basePrice, selectedSize, selectedFinish, selectedPages, selectedBinding, printSide]);

  const hasOverMaxTier = effectiveQuantities.some((q) => q > productMaxOnlineQty);
  const showGenericBulkOption = !hasOverMaxTier && product.slug !== "test-payment-item";

  const turnaroundLower = (product.turnaround || "").toLowerCase();
  const supportsSameDay = turnaroundLower.includes("same-day") || turnaroundLower.includes("instant");

  const hasBothSidesOption =
    isVisitingCard || product.slug === "brochures" || product.slug === "pamphlets" || product.slug === "danglers";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDesignFile(file);
      setDesignFileUrl(null);
      setAiQualityAccepted(false);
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
    if (isBulkQuoteMode || uploadingDesign) return;
    if (uploadMethod === "upload" && designFile && !aiQualityAccepted) {
      setUploadError(
        "Please read the artwork quality & margin note and tick the acceptance box above before adding to cart.",
      );
      return;
    }
    gate(`/${product.slug}`, () => {
      const deliveryTag =
        deliveryMode === "bangalore"
          ? cleanPincode.length === 6
            ? ` · Standard Delivery (PIN ${cleanPincode} · ₹${priceDetails.deliveryCharge})`
            : ` · Standard Delivery (₹${priceDetails.deliveryCharge})`
          : " · BTM Store Pickup (Free)";
      const extraSpecs = [
        selectedBinding ? `${selectedBinding}` : "",
        selectedPages ? `${selectedPages}` : "",
        hasBothSidesOption
          ? `${printSide === "Double-Sided (D/S)" ? "Double-Sided" : "Single-Sided"}`
          : "",
        showCornerCutSelector ? `${cornerStyle}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      addToCart({
        product: {
          ...product,
          basePrice: priceDetails.grandTotal,
        },
        quantity: 1,
        selectedSize,
        selectedFinish: `${selectedFinish}${extraSpecs ? ` (${extraSpecs})` : ""}${deliveryTag}`,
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

  const qtyDisplayText =
    selectedUnits === BULK_QUOTE_SENTINEL ? `${maxOrderLabel}+ units` : `${selectedUnits.toLocaleString("en-IN")} units`;

  const inquiryBody = useMemo(() => {
    return (
      `Hi Fast Prints Team,\n\nI would like a quotation / to place an order for:\n` +
      `• Product: ${product.name}\n` +
      (selectedSize ? `• Size / Format: ${selectedSize}\n` : "") +
      (showCornerCutSelector ? `• Corner Cut: ${cornerStyle}\n` : "") +
      (selectedFinish ? `• Material / Finish: ${selectedFinish}\n` : "") +
      (selectedBinding ? `• ${product.options.bindingsLabel || "Style / Binding"}: ${selectedBinding}\n` : "") +
      (selectedPages ? `• ${product.options.pagesLabel || "Pages"}: ${selectedPages}\n` : "") +
      (hasBothSidesOption
        ? `• Print Side: ${
            printSide === "Double-Sided (D/S)"
              ? "Double-Sided (Front & Back)"
              : "Single-Sided (Front Only)"
          }\n`
        : "") +
      `• Quantity: ${qtyDisplayText}\n` +
      `• Delivery: ${
        deliveryMode === "bangalore"
          ? `Standard Delivery (+₹${priceDetails.deliveryCharge})`
          : "BTM Store Pickup (Free)"
      }\n` +
      (isBulkQuoteMode
        ? `• Pricing: Requesting bulk quotation (${maxOrderLabel}+ units)\n`
        : `• Estimated Total: ${formatINR(priceDetails.grandTotal)} (inclusive of all taxes${
            priceDetails.deliveryCharge > 0 ? " & delivery" : ""
          })\n`) +
      `• Artwork: ${designFile ? `Uploaded ${designFile.name}` : "Will share artwork on Email / WhatsApp"}\n\n` +
      `Please share final confirmation & timeline.`
    );
  }, [
    product.name,
    selectedSize,
    showCornerCutSelector,
    cornerStyle,
    selectedFinish,
    selectedBinding,
    selectedPages,
    hasBothSidesOption,
    printSide,
    qtyDisplayText,
    deliveryMode,
    priceDetails.deliveryCharge,
    priceDetails.grandTotal,
    isBulkQuoteMode,
    designFile,
  ]);

  const whatsappUrl = `https://wa.me/916366912357?text=${encodeURIComponent(inquiryBody)}`;
  const emailQuoteUrl = `mailto:fastprintsdigital@gmail.com?subject=${encodeURIComponent(
    `Bulk Quote Request — ${product.name} (${qtyDisplayText})`,
  )}&body=${encodeURIComponent(inquiryBody)}`;

  const formatUnitRate = (rate: number) => {
    const rounded = Math.round(rate * 100) / 100;
    return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(2);
  };
  const selectClass =
    "w-full appearance-none rounded-xl border border-ink-200 bg-white px-4 py-3 pr-10 text-xs sm:text-sm font-semibold text-ink-950 transition-all hover:border-ink-300 focus:border-ink-400 focus:outline-none cursor-pointer";

  return (
    <div className="space-y-4">
      {/* SECTION 1: Configure Your Print (Dropdown-Based Clean White UI) */}
      <div className="space-y-5 rounded-3xl border border-ink-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-3.5">
          <div>
            <h3 className="font-[family-name:var(--font-display)] text-base font-extrabold text-ink-950 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-ink-700" />
              Configure Your Print
            </h3>
            <p className="text-xs text-ink-500 mt-0.5">
              Choose specifications and quantity from the dropdowns below.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-ink-200 px-3.5 py-2 text-right shadow-2xs">
            {isBulkQuoteMode ? (
              <>
                <p className="text-[11px] font-bold text-ink-950">Bulk Order ({qtyDisplayText})</p>
                <p className="text-[10px] font-medium text-ink-500">Quotation via Email / WhatsApp</p>
              </>
            ) : (
              <>
                <p className="text-[11px] font-semibold text-ink-600">
                  {selectedUnits.toLocaleString("en-IN")} units —{" "}
                  <span className="font-extrabold text-ink-950">
                    {formatINR(priceDetails.subtotal)}
                  </span>
                  {priceDetails.gstAmount > 0 ? " + GST" : ""}
                </p>
                <p className="text-[10px] font-medium text-ink-500">
                  ₹{formatUnitRate(priceDetails.unitPrice)} / unit
                  {priceDetails.gstAmount > 0 ? " + 18% GST" : " · Taxes incl."}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {/* 1. Size / Format Dropdown */}
          {product.options.sizes?.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <label htmlFor="config-size-select">Size / Format</label>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  {product.options.sizes.length} option{product.options.sizes.length > 1 ? "s" : ""}
                </span>
              </div>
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
            </div>
          )}

          {/* 2. Corner Cut Dropdown (Hidden on already-rounded cards) */}
          {showCornerCutSelector && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <label htmlFor="config-corner-select">Corner Cut</label>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  Standard 90° vs 0.6 cm Round
                </span>
              </div>
              <div className="relative">
                <select
                  id="config-corner-select"
                  value={cornerStyle}
                  onChange={(e) =>
                    setCornerStyle(
                      e.target.value as "Standard (Square Corners)" | "Rounded Corners",
                    )
                  }
                  className={selectClass}
                >
                  <option value="Standard (Square Corners)">Standard Edges (Crisp 90° Corners)</option>
                  <option value="Rounded Corners">Rounded Corners (0.6 cm Smooth Die-Cut)</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
              </div>
            </div>
          )}

          {/* 3. Lamination / Paper Stock & Material Dropdown */}
          {availableFinishes?.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <label htmlFor="config-finish-select">
                  {hasOptionalLamination ? "Lamination & Board Finish" : "Material & Finish"}
                </label>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  {hasOptionalLamination
                    ? isLaminatedVisitingCard
                      ? "MOQ 500 for Lamination"
                      : "Plain starts at 100 · Lamination MOQ 500"
                    : `${availableFinishes.length} choice${availableFinishes.length > 1 ? "s" : ""}`}
                </span>
              </div>
              <div className="relative">
                <select
                  id="config-finish-select"
                  value={selectedFinish}
                  onChange={(e) => setSelectedFinish(e.target.value)}
                  className={selectClass}
                >
                  {availableFinishes.map((finish) => {
                    const isLamOption =
                      hasOptionalLamination &&
                      finish.toLowerCase().includes("lamination") &&
                      !finish.toLowerCase().includes("no lamination");
                    return (
                      <option key={finish} value={finish}>
                        {finish}
                        {isLamOption ? " (Min. 500 cards)" : ""}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
              </div>
            </div>
          )}

          {/* 3.5 Optional Binding / Fold / Shape & Page Count Dropdowns */}
          {availableBindings.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <label htmlFor="config-binding-select">
                  {product.options.bindingsLabel || "Binding / Style"}
                </label>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  {availableBindings.length} option{availableBindings.length > 1 ? "s" : ""}
                </span>
              </div>
              <div className="relative">
                <select
                  id="config-binding-select"
                  value={selectedBinding}
                  onChange={(e) => setSelectedBinding(e.target.value)}
                  className={selectClass}
                >
                  {availableBindings.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
              </div>
            </div>
          )}

          {availablePages.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <label htmlFor="config-pages-select">
                  {product.options.pagesLabel || "Pages"}
                </label>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  {availablePages.length} option{availablePages.length > 1 ? "s" : ""}
                </span>
              </div>
              <div className="relative">
                <select
                  id="config-pages-select"
                  value={selectedPages}
                  onChange={(e) => setSelectedPages(e.target.value)}
                  className={selectClass}
                >
                  {availablePages.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
              </div>
            </div>
          )}

          {/* 4. Print Side Dropdown */}
          {hasBothSidesOption && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-700">
                <label htmlFor="config-side-select">Print Side</label>
                <span className="text-[11px] font-medium normal-case text-ink-500">
                  Single vs Double-Sided
                </span>
              </div>
              <div className="relative">
                <select
                  id="config-side-select"
                  value={printSide}
                  onChange={(e) =>
                    setPrintSide(e.target.value as "Single-Sided (S/S)" | "Double-Sided (D/S)")
                  }
                  className={selectClass}
                >
                  <option value="Single-Sided (S/S)">Single-Sided (Front Only)</option>
                  <option value="Double-Sided (D/S)">Double-Sided (Front &amp; Back Color)</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
              </div>
            </div>
          )}

          {/* 5. Quantity Entry + Quick Price Slabs Dropdown */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold uppercase tracking-wider text-ink-700">
              <label htmlFor={allowCustomNumericQty ? "config-qty-input" : "config-qty-select"}>
                Quantity &amp; Price
              </label>
              <span className="text-emerald-700 font-semibold normal-case text-[11px] sm:text-xs">
                {isLaminatedVisitingCard
                  ? "MOQ 500 (Lamination) · 1,000+ via Quote"
                  : isSheetStickerProduct
                    ? "13\"×19\" Sheets (1 – 50) · 50+ via Quote"
                    : allowCustomNumericQty
                      ? productMaxOnlineQty < MAX_ONLINE_ORDER_QTY
                        ? `Order 1 – ${maxOrderLabel} online · ${maxOrderLabel}+ via Quote`
                        : `Order 1 – ${maxOrderLabel} online`
                      : `Fixed packs (${effectiveMinQty.toLocaleString("en-IN")} – ${maxOrderLabel}) · ${maxOrderLabel}+ via Quote`}
              </span>
            </div>

            {allowCustomNumericQty && (
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-xl border border-ink-200 bg-white shadow-2xs overflow-hidden">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => {
                      const baseVal =
                        selectedUnits === BULK_QUOTE_SENTINEL ? productMaxOnlineQty : selectedUnits;
                      const next = Math.max(effectiveMinQty, baseVal - 1);
                      setSelectedUnits(next);
                      setQtyInput(String(next));
                    }}
                    disabled={selectedUnits <= effectiveMinQty}
                    className="h-11 w-10 flex items-center justify-center text-base font-bold text-ink-700 hover:bg-ink-100 disabled:opacity-35 transition cursor-pointer"
                  >
                    −
                  </button>
                  <input
                    id="config-qty-input"
                    type="number"
                    inputMode="numeric"
                    min={effectiveMinQty}
                    value={selectedUnits === BULK_QUOTE_SENTINEL ? "" : qtyInput}
                    placeholder={`${effectiveMinQty}–${productMaxOnlineQty}`}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setQtyInput(raw);
                      const parsed = Number.parseInt(raw, 10);
                      if (Number.isFinite(parsed) && parsed >= effectiveMinQty) {
                        setSelectedUnits(parsed);
                      }
                    }}
                    onBlur={() => {
                      if (selectedUnits === BULK_QUOTE_SENTINEL) return;
                      const parsed = Number.parseInt(qtyInput, 10);
                      const clamped =
                        !Number.isFinite(parsed) || parsed < effectiveMinQty
                          ? effectiveMinQty
                          : parsed;
                      setSelectedUnits(clamped);
                      setQtyInput(String(clamped));
                    }}
                    className="h-11 w-20 sm:w-24 text-center text-sm font-extrabold text-ink-950 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => {
                      const baseVal =
                        selectedUnits === BULK_QUOTE_SENTINEL ? productMaxOnlineQty : selectedUnits;
                      const next = baseVal + 1;
                      setSelectedUnits(next);
                      setQtyInput(String(next));
                    }}
                    className="h-11 w-10 flex items-center justify-center text-base font-bold text-ink-700 hover:bg-ink-100 transition cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <div className="flex-1 rounded-xl border border-ink-200/80 bg-ink-50/70 px-3 py-2 text-xs">
                  {isBulkQuoteMode ? (
                    <span className="font-bold text-amber-800">Bulk Quote Mode ({qtyDisplayText})</span>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-ink-600 font-medium">
                        {selectedUnits.toLocaleString("en-IN")} × ₹{formatUnitRate(priceDetails.unitPrice)}
                      </span>
                      <span className="font-extrabold text-ink-950">
                        {formatINR(priceDetails.subtotal)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="relative">
              <select
                id="config-qty-select"
                aria-label="Quick quantity tiers"
                value={selectedUnits}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSelectedUnits(val);
                  if (val !== BULK_QUOTE_SENTINEL) {
                    setQtyInput(String(val));
                  }
                }}
                className={selectClass}
              >
                {allowCustomNumericQty &&
                  selectedUnits !== BULK_QUOTE_SENTINEL &&
                  !effectiveQuantities.includes(selectedUnits) && (
                    <option value={selectedUnits}>
                      {selectedUnits > productMaxOnlineQty
                        ? `${selectedUnits.toLocaleString("en-IN")} units — Bulk Quotation (Email / WhatsApp)`
                        : `${selectedUnits.toLocaleString("en-IN")} units (Custom) — ${formatINR(priceDetails.subtotal)} (₹${formatUnitRate(priceDetails.unitPrice)}/pc)`}
                    </option>
                  )}
                {tierPreviews.map((tier) => (
                  <option key={tier.units} value={tier.units}>
                    {tier.units > productMaxOnlineQty
                      ? `${tier.units.toLocaleString("en-IN")} units — Bulk Quotation (Email / WhatsApp)`
                      : `${tier.units.toLocaleString("en-IN")} units — ${formatINR(tier.subtotal)} (₹${formatUnitRate(tier.unitPrice)}/pc)`}
                  </option>
                ))}
                {showGenericBulkOption && (
                  <option value={BULK_QUOTE_SENTINEL}>
                    {maxOrderLabel}+ units — Bulk Quotation (Email / WhatsApp)
                  </option>
                )}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            </div>

            {allowCustomNumericQty &&
              qtyInput !== "" &&
              selectedUnits !== BULK_QUOTE_SENTINEL &&
              Number.isFinite(Number.parseInt(qtyInput, 10)) &&
              Number.parseInt(qtyInput, 10) < effectiveMinQty && (
                <p className="text-[11px] font-bold text-amber-700">
                  Minimum order quantity is {effectiveMinQty.toLocaleString("en-IN")} units.
                </p>
              )}

            <p className="text-[11px] font-medium text-ink-500 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>
                {isBulkQuoteMode
                  ? `Orders above ${maxOrderLabel} units are handled via custom Email or WhatsApp quotation.`
                  : priceDetails.gstAmount > 0
                    ? allowCustomNumericQty
                      ? isSheetStickerProduct
                        ? "Enter sheet count (1–50 sheets, + 18% GST). For customisable shapes & sizes — talk to us for the best price."
                        : "Enter any exact quantity or pick a preset tier (+ 18% GST in summary below)."
                      : isSheetStickerProduct
                        ? "13\"×19\" sheet pricing above (+ 18% GST). For customisable shapes & sizes — talk to us for the best price."
                        : "Base rate shown above (+ 18% GST added in order summary below)."
                    : "Prepress check included."}
              </span>
            </p>
          </div>

          {/* 6. Collection / Delivery Dropdown */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold uppercase tracking-wider text-ink-700">
              <label htmlFor="config-delivery-select">Collection / Delivery</label>
              <span
                className={`normal-case font-semibold text-[11px] sm:text-xs ${
                  deliveryMode === "bangalore" ? "text-ink-700" : "text-emerald-700"
                }`}
              >
                {deliveryMode === "bangalore"
                  ? `Standard Delivery: +${formatINR(deliveryChargePreview)}`
                  : "BTM Store Pickup: Free"}
              </span>
            </div>
            <div className="relative">
              <select
                id="config-delivery-select"
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value as "bangalore" | "pickup")}
                className={selectClass}
              >
                <option value="bangalore">
                  Standard Delivery — +{formatINR(deliveryChargePreview)}
                </option>
                <option value="pickup">BTM Store Pickup — Free (₹0 · 10 AM – 7 PM)</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            </div>

            {deliveryMode === "bangalore" && (
              <div className="rounded-xl border border-ink-200/80 bg-ink-50/70 p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="config-pincode-input"
                    className="text-[11px] font-bold uppercase tracking-wider text-ink-700"
                  >
                    Delivery PIN Code
                  </label>
                  <span
                    className={`text-[11px] font-semibold ${
                      cleanPincode.length === 6 && !isPriorityDeliveryPincode(cleanPincode)
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {cleanPincode.length === 6
                      ? isPriorityDeliveryPincode(cleanPincode)
                        ? `Local PIN (${cleanPincode}) · ${formatINR(deliveryChargePreview)}`
                        : `Extended PIN (${cleanPincode}) · ${formatINR(deliveryChargePreview)}`
                      : "Enter 6-digit PIN"}
                  </span>
                </div>
                <input
                  id="config-pincode-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={deliveryPincode}
                  onChange={(e) => setDeliveryPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit PIN code (e.g. 560076)"
                  className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-bold text-ink-950 focus:border-ink-900 focus:outline-none"
                />
                <p className="text-[10.5px] leading-snug text-ink-500">
                  {isHeavyDisplayDelivery
                    ? "560068, 560076, 560034, 560029, 560102, 560100 & 560078: ₹200 · Other PINs: ₹250"
                    : "560068, 560076, 560034, 560029, 560102, 560100 & 560078: ₹150 · Other PINs: ₹200"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: Design Upload Option (Dropdown + Dropzone) */}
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

        <div className="relative">
          <select
            aria-label="Artwork submission method"
            value={uploadMethod}
            onChange={(e) => setUploadMethod(e.target.value as "upload" | "whatsapp")}
            className={selectClass}
          >
            <option value="upload">Upload Ready Print File (PDF, AI, CDR, PNG, JPG)</option>
            <option value="whatsapp">Send Design via WhatsApp</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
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
                        setAiQualityAccepted(false);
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

            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/75 p-3.5 space-y-2.5 text-xs">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                Note on AI-Generated &amp; Uploaded Artwork
              </p>
              <p className="text-[11px] leading-relaxed text-amber-950/90">
                AI-generated images often do not include required print margins (bleed/safe print area) or print-ready resolution, and may still require design edits. We cannot assure identical final print quality or edge safety on unformatted AI-generated images.
              </p>
              <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1 border-t border-amber-200/80">
                <input
                  type="checkbox"
                  checked={aiQualityAccepted}
                  onChange={(e) => {
                    setAiQualityAccepted(e.target.checked);
                    if (e.target.checked) setUploadError(null);
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-amber-400 text-ink-950 focus:ring-amber-500 cursor-pointer"
                />
                <span className="text-[11px] font-bold text-ink-900 leading-snug">
                  I accept that AI-generated or unformatted files without proper print margins may affect print quality / cropping, and Fast Prints does not assure output quality for unedited AI images.
                </span>
              </label>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs text-emerald-900 space-y-2">
            <p className="leading-relaxed">
              Need help creating artwork? Share your logo or text via WhatsApp for a free soft proof from our BTM team.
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

      {/* SECTION 3: Total & Action Card (Checkout <= 1,000 | Quotation via Mail / WhatsApp > 1,000) */}
      <div className="rounded-3xl border border-ink-200/80 bg-white text-ink-950 p-5 sm:p-6 shadow-xs space-y-4">
        {isBulkQuoteMode ? (
          <>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                Bulk Order Quotation
              </p>
              <h4 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-black text-ink-950 mt-1">
                {qtyDisplayText} — Request Quote
              </h4>
              <p className="text-xs font-medium text-ink-600 mt-1">
                For quantities above {maxOrderLabel} units, please request a custom bulk quote via Email or WhatsApp.
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <a
                href={emailQuoteUrl}
                className="flex items-center justify-center gap-2 rounded-2xl py-3.5 px-5 font-extrabold text-sm text-ink-950 bg-brand-500 hover:bg-brand-400 transition-all shadow-sm"
              >
                <Mail className="h-4 w-4" />
                <span>Quote via Email</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl border border-ink-200 bg-white hover:border-ink-400 hover:bg-ink-50 py-3.5 px-5 font-extrabold text-sm text-ink-900 transition"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                <span>Quote via WhatsApp</span>
              </a>
            </div>
          </>
        ) : (
          <>
            {/* Base + GST + Delivery Breakdown */}
            <div className="space-y-1.5 rounded-2xl border border-ink-100 bg-ink-50/70 px-4 py-3 text-xs">
              <div className="flex items-center justify-between text-ink-700">
                <span>
                  Base Price ({selectedUnits.toLocaleString("en-IN")} × ₹{formatUnitRate(priceDetails.unitPrice)}/pc)
                </span>
                <span className="font-bold text-ink-950">{formatINR(priceDetails.subtotal)}</span>
              </div>
              {priceDetails.gstAmount > 0 && (
                <div className="flex items-center justify-between text-ink-700">
                  <span>GST (18%)</span>
                  <span className="font-bold text-ink-950">+{formatINR(priceDetails.gstAmount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-ink-700">
                <span>{priceDetails.deliveryCharge > 0 ? "Standard Delivery" : "BTM Store Pickup"}</span>
                <span className="font-bold text-ink-950">
                  {priceDetails.deliveryCharge > 0 ? `+${formatINR(priceDetails.deliveryCharge)}` : "Free"}
                </span>
              </div>
            </div>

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
                  Inclusive of 18% GST
                  {priceDetails.deliveryCharge > 0
                    ? ` & ₹${priceDetails.deliveryCharge} Standard Delivery`
                    : " · Free BTM Store Pickup"}
                </p>
              </div>
            </div>

            {uploadMethod === "upload" && designFile && !aiQualityAccepted && (
              <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                Please tick the AI-generated / uploaded artwork acceptance box above before adding to cart.
              </p>
            )}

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
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-ink-100 text-[11px] font-medium text-ink-600">
          <span className="inline-flex items-center gap-1.5">
            {supportsSameDay ? (
              <Zap className="h-3.5 w-3.5 text-ink-700" />
            ) : (
              <Truck className="h-3.5 w-3.5 text-emerald-600" />
            )}
            <span>
              {supportsSameDay ? "Same-day (Mon–Sat, 10 AM – 7 PM)" : `Turnaround: ${product.turnaround}`}
            </span>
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
