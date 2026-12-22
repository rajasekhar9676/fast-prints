import { rateCardData, RateItem } from "@/data/rate-card";
import type { Product, ProductPricingConfig, ProductPricingRule } from "@/types/product";

export const STANDARD_BANGALORE_DELIVERY = 150;

export function getStandardDeliveryCharge(
  _productSlug?: string,
  _selectedUnits?: number,
  deliveryChargeOverride?: number,
): number {
  if (typeof deliveryChargeOverride === "number" && Number.isFinite(deliveryChargeOverride) && deliveryChargeOverride >= 0) {
    return deliveryChargeOverride;
  }
  return STANDARD_BANGALORE_DELIVERY;
}

/**
 * Extracts square-foot area from strings like "3 x 2 ft", "1 x 1.5 ft", "10 x 4 ft".
 * Returns 1 when no W x H ft dimensions are specified (e.g. "Custom Sq. Ft.").
 */
function parseSqFtFromSize(sizeLabel: string): number {
  const match = sizeLabel.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*ft/i);
  if (!match) return 1;
  const w = Number.parseFloat(match[1]);
  const h = Number.parseFloat(match[2]);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return 1;
  return Math.round(w * h * 100) / 100;
}

export type ConfiguratorInput = {
  productSlug: string;
  selectedSize: string;
  selectedFinish: string;
  selectedUnits: number;
  quantity: number; // repeat sets
  printSide?: "Single-Sided (S/S)" | "Double-Sided (D/S)";
  basePrice?: number;
  deliveryMode?: "bangalore" | "pickup";
  pricing?: ProductPricingConfig;
  deliveryChargeOverride?: number;
};

export function calculateConfiguratorPrice(input: ConfiguratorInput): {
  unitPrice: number;
  compareAtUnitPrice?: number;
  subtotal: number;
  gstAmount: number;
  totalWithGst: number;
  deliveryCharge: number;
  grandTotal: number;
  matchedRate?: RateItem;
} {
  const raw = computeBaseConfiguratorPrice(input);
  const effectiveStdDelivery = getStandardDeliveryCharge(
    input.productSlug,
    input.selectedUnits,
    input.deliveryChargeOverride,
  );
  const deliveryCharge =
    input.deliveryMode === "pickup"
      ? 0
      : raw.deliveryCharge !== undefined
        ? input.deliveryChargeOverride !== undefined
          ? effectiveStdDelivery * Math.max(1, input.quantity)
          : raw.deliveryCharge
        : input.deliveryMode === "bangalore"
          ? effectiveStdDelivery * Math.max(1, input.quantity)
          : 0;
  return {
    ...raw,
    deliveryCharge,
    grandTotal: Math.round((raw.totalWithGst + deliveryCharge) * 100) / 100,
  };
}

function resolveTierRate(tierRates: Record<string, number>, thresholdValue: number): number | null {
  const entries = Object.entries(tierRates)
    .map(([k, v]) => [Number(k), Number(v)] as const)
    .filter(([k, v]) => Number.isFinite(k) && k >= 0 && Number.isFinite(v) && v >= 0)
    .sort((a, b) => a[0] - b[0]);

  if (entries.length === 0) return null;

  let matched = entries[0][1];
  for (const [tierMin, rate] of entries) {
    if (thresholdValue >= tierMin) {
      matched = rate;
    } else {
      break;
    }
  }
  return matched;
}

function computePriceFromConfig(input: ConfiguratorInput, pricing: ProductPricingConfig) {
  const isDoubleSided =
    input.printSide === "Double-Sided (D/S)" ||
    input.selectedFinish.includes("D/S") ||
    input.selectedFinish.includes("Double") ||
    input.selectedSize.includes("Duplex");
  const sideKey: "ss" | "ds" = isDoubleSided ? "ds" : "ss";

  let bestRule: ProductPricingRule | null = null;
  let bestScore = -1;

  for (const rule of pricing.rules) {
    const ruleSize = rule.size?.trim() || "";
    const ruleFinish = rule.finish?.trim() || "";
    const ruleSide = rule.side || "all";

    if (ruleSize && ruleSize !== "*" && ruleSize !== input.selectedSize) continue;
    if (ruleFinish && ruleFinish !== "*" && ruleFinish !== input.selectedFinish) continue;
    if (ruleSide !== "all" && ruleSide !== sideKey) continue;

    const score =
      (ruleSize && ruleSize !== "*" ? 4 : 0) +
      (ruleFinish && ruleFinish !== "*" ? 2 : 0) +
      (ruleSide !== "all" ? 1 : 0);

    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (!bestRule) return null;

  const qty = Math.max(1, input.quantity);
  const units = Math.max(1, input.selectedUnits);
  const areaSqFt = pricing.mode === "per_sqft" ? parseSqFtFromSize(input.selectedSize) : 1;
  const threshold = pricing.mode === "per_sqft" ? areaSqFt * units * qty : units;

  const rawRate = resolveTierRate(bestRule.tierRates, threshold);
  if (rawRate === null) return null;

  const unitPrice =
    pricing.mode === "per_sqft" ? Math.round(rawRate * areaSqFt * 100) / 100 : Math.round(rawRate * 100) / 100;
  const subtotal = Math.round(unitPrice * units * qty * 100) / 100;
  const gstPercent = typeof pricing.gstPercent === "number" ? pricing.gstPercent : 18;
  const gstAmount = Math.round(subtotal * (gstPercent / 100) * 100) / 100;
  const totalWithGst = Math.round((subtotal + gstAmount) * 100) / 100;

  return { unitPrice, subtotal, gstAmount, totalWithGst };
}

function computeBaseConfiguratorPrice(input: ConfiguratorInput): {
  unitPrice: number;
  compareAtUnitPrice?: number;
  subtotal: number;
  gstAmount: number;
  totalWithGst: number;
  deliveryCharge?: number;
  grandTotal?: number;
  matchedRate?: RateItem;
} {
  if (input.pricing && input.pricing.rules?.length > 0) {
    const customResult = computePriceFromConfig(input, input.pricing);
    if (customResult) return customResult;
  }
  const { productSlug, selectedSize, selectedFinish, selectedUnits, quantity } = input;
  const isDoubleSided =
    input.printSide === "Double-Sided (D/S)" ||
    selectedFinish.includes("D/S") ||
    selectedFinish.includes("Double") ||
    selectedSize.includes("Duplex");

  // Visiting Cards specific logic (Standard 350GSM, Rounded, Premium Textures & Gold/Silver Metallic)
  if (
    productSlug === "visiting-cards" ||
    productSlug === "rounded-visiting-cards" ||
    productSlug === "premium-visiting-cards"
  ) {
    const finishLower = selectedFinish.toLowerCase();
    const isLaminated =
      finishLower.includes("lamination") &&
      !finishLower.includes("no lamination") &&
      !finishLower.includes("non-laminated");

    let rate = 2.0;
    let compareAtUnitPrice: number | undefined;

    if (productSlug === "premium-visiting-cards") {
      const isMetallic = finishLower.includes("gold") || finishLower.includes("silver");
      if (isMetallic) {
        // 100 qty ₹6.30 + 18% GST = ₹7.43/card (₹743.40 total) — scales down cleanly for bulk
        if (selectedUnits >= 1000) rate = isDoubleSided ? 4.5 : 3.5;
        else if (selectedUnits >= 500) rate = isDoubleSided ? 5.25 : 4.25;
        else if (selectedUnits >= 200) rate = isDoubleSided ? 6.0 : 5.0;
        else rate = isDoubleSided ? 7.3 : 6.3;

        if (selectedUnits >= 200 && selectedUnits <= 500) {
          compareAtUnitPrice = isDoubleSided ? 7.3 : 6.3;
        }
      } else {
        // Texture boards (Needle, Linen White, Linen Cream, Canvas): 100 qty ₹4.60 + 18% GST = ₹5.43/card (₹542.80)
        if (selectedUnits >= 1000) rate = isDoubleSided ? 3.5 : 2.5;
        else if (selectedUnits >= 500) rate = isDoubleSided ? 4.0 : 3.0;
        else if (selectedUnits >= 200) rate = isDoubleSided ? 4.5 : 3.5;
        else rate = isDoubleSided ? 5.6 : 4.6;

        if (selectedUnits >= 200 && selectedUnits <= 500) {
          compareAtUnitPrice = isDoubleSided ? 5.6 : 4.6;
        }
      }
    } else if (productSlug === "rounded-visiting-cards") {
      // 100 qty ₹3.70 + 18% GST = ₹4.37/card (₹436.60) — scales down cleanly to ₹2.5/₹3.5 at 1,000
      const lamAddon = isLaminated ? 0.5 : 0;
      if (selectedUnits >= 1000) {
        rate = (isDoubleSided ? 3.5 : 2.5) + lamAddon;
      } else if (selectedUnits >= 500) {
        rate = (isDoubleSided ? 4.0 : 3.0) + lamAddon;
      } else if (selectedUnits >= 200) {
        rate = (isDoubleSided ? 4.25 : 3.4) + lamAddon;
      } else {
        rate = (isDoubleSided ? 4.7 : 3.7) + lamAddon;
      }
    } else {
      // Standard Visiting Cards: 100 qty ₹2.00 + 18% GST = ₹2.36/card (₹236)
      if (isLaminated) {
        if (selectedUnits >= 1000) rate = isDoubleSided ? 3.0 : 2.25;
        else if (selectedUnits >= 500) rate = isDoubleSided ? 4.0 : 3.0;
        else if (selectedUnits >= 200) rate = isDoubleSided ? 4.25 : 3.25;
        else rate = isDoubleSided ? 4.5 : 3.5;
      } else {
        if (selectedUnits >= 1000) rate = isDoubleSided ? 2.5 : 1.8;
        else if (selectedUnits >= 500) rate = isDoubleSided ? 3.0 : 2.0;
        else if (selectedUnits >= 200) rate = isDoubleSided ? 3.0 : 2.0;
        else rate = isDoubleSided ? 3.0 : 2.0;
      }
    }

    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    const totalWithGst = Math.round((subtotal + gstAmount) * 100) / 100;
    const deliveryCharge =
      input.deliveryMode === "pickup" ? 0 : STANDARD_BANGALORE_DELIVERY * Math.max(1, quantity);
    return {
      unitPrice: rate,
      compareAtUnitPrice,
      subtotal,
      gstAmount,
      totalWithGst,
      deliveryCharge,
      grandTotal: Math.round((totalWithGst + deliveryCharge) * 100) / 100,
    };
  }

  // 13x19 Digital Prints
  if (
    productSlug === "13x19-digital-print" ||
    productSlug === "sheet-prints-13x19" ||
    productSlug === "texture-sheet-prints-13x19"
  ) {
    let rate = 50;
    const is350 = selectedFinish.includes("350GSM");
    const is300 = selectedFinish.includes("300GSM");
    const isTexture = selectedFinish.toLowerCase().includes("texture");
    const isNonTearable = selectedFinish.toLowerCase().includes("non-tearable") || selectedFinish.toLowerCase().includes("n.terable");

    if (is350 || isTexture || isNonTearable) {
      if (selectedUnits >= 21) rate = isDoubleSided ? 35 : 25;
      else if (selectedUnits >= 2) rate = isDoubleSided ? 50 : 40;
      else rate = isDoubleSided ? 70 : 60;
    } else if (is300) {
      if (selectedUnits >= 21) rate = isDoubleSided ? 30 : 20;
      else if (selectedUnits >= 2) rate = isDoubleSided ? 40 : 30;
      else rate = isDoubleSided ? 60 : 50;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Stickers & Labels (Printo starter MOQ 30/50 + Fast Prints bulk wholesale discounts)
  if (
    productSlug === "normal-stickers" ||
    productSlug === "barcode-stickers" ||
    productSlug === "mrp-labels" ||
    productSlug === "non-tearable-stickers-pvc" ||
    productSlug === "gold-stickers" ||
    productSlug === "silver-stickers" ||
    productSlug === "transparent-stickers"
  ) {
    // Barcode / QR Code Labels (Printo qr-code-labels: MOQ 50 @ ₹5.05 incl. GST -> ₹4.28 ex-GST)
    if (productSlug === "barcode-stickers") {
      let rate = selectedUnits >= 1000 ? 1.5 : selectedUnits >= 500 ? 2.0 : selectedUnits >= 200 ? 2.75 : selectedUnits >= 100 ? 3.5 : 4.28;
      if (selectedSize.includes('2" x 3"')) rate = Math.round(rate * 1.6 * 100) / 100;
      else if (selectedSize.includes('2" x 2"')) rate = Math.round(rate * 1.3 * 100) / 100;
      if (selectedFinish.toLowerCase().includes("n.t.") || selectedFinish.toLowerCase().includes("poly")) {
        rate = Math.round(rate * 1.25 * 100) / 100;
      }
      const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
      const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
      return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
    }

    // MRP / Price Labels (Printo price-labels: MOQ 50 @ ₹6.31 incl. GST -> ₹5.35 ex-GST)
    if (productSlug === "mrp-labels") {
      let rate = selectedUnits >= 1000 ? 1.6 : selectedUnits >= 500 ? 2.2 : selectedUnits >= 200 ? 3.1 : selectedUnits >= 100 ? 4.0 : 5.35;
      if (selectedSize.includes('4"')) rate = Math.round(rate * 2.0 * 100) / 100;
      else if (selectedSize.includes('2" x 3"')) rate = Math.round(rate * 1.5 * 100) / 100;
      else if (selectedSize.includes('2" x 2"')) rate = Math.round(rate * 1.25 * 100) / 100;
      if (selectedFinish.toLowerCase().includes("n.t.") || selectedFinish.toLowerCase().includes("pvc")) {
        rate = Math.round(rate * 1.3 * 100) / 100;
      }
      const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
      const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
      return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
    }

    // Normal Paper Stickers (Printo custom-stickers: MOQ 30 @ ₹17.70 incl. GST -> ₹15 ex-GST)
    // Waterproof / N.T. White & Clear Vinyl (Printo: MOQ 30 @ ₹15.34 incl. GST -> ₹13 ex-GST)
    // Gold / Silver Foil Vinyl (MOQ 30 @ ₹18.29 incl. GST -> ₹15.50 ex-GST)
    const finishLower = selectedFinish.toLowerCase();
    const isMetallic =
      productSlug === "gold-stickers" ||
      productSlug === "silver-stickers" ||
      finishLower.includes("gold") ||
      finishLower.includes("silver");
    const isNonTearable =
      productSlug === "non-tearable-stickers-pvc" ||
      productSlug === "transparent-stickers" ||
      finishLower.includes("n.t.") ||
      finishLower.includes("pvc") ||
      finishLower.includes("clear");

    const starterRate = isMetallic ? 15.5 : isNonTearable ? 13.0 : 15.0; // Printo 30-pc starter rate
    let qtyScale = 1.0;
    if (selectedUnits >= 2000) qtyScale = 0.22;
    else if (selectedUnits >= 1000) qtyScale = 0.28;
    else if (selectedUnits >= 500) qtyScale = 0.36;
    else if (selectedUnits >= 200) qtyScale = 0.48;
    else if (selectedUnits >= 100) qtyScale = 0.62;
    else if (selectedUnits >= 50) qtyScale = 0.8;

    let sizeMultiplier = 1.0;
    if (selectedSize.includes('6"')) sizeMultiplier = 2.8;
    else if (selectedSize.includes('5"')) sizeMultiplier = 2.3;
    else if (selectedSize.includes('4"')) sizeMultiplier = 1.85;
    else if (selectedSize.includes('2" x 3"')) sizeMultiplier = 1.35;
    else if (selectedSize.includes('2" x 2"')) sizeMultiplier = 1.15;
    else if (selectedSize.includes('1.5"')) sizeMultiplier = 1.05;

    const rate = Math.round(starterRate * qtyScale * sizeMultiplier * 100) / 100;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // ID Cards (PVC Card, D/S Print: 1->150, 5->140, 10->125, 25->110, 50->100, 100+->90 + GST)
  if (productSlug === "id-cards-pvc") {
    let rate = 150;
    if (selectedUnits >= 100) rate = 90;
    else if (selectedUnits >= 50) rate = 100;
    else if (selectedUnits >= 25) rate = 110;
    else if (selectedUnits >= 10) rate = 125;
    else if (selectedUnits >= 5) rate = 140;
    else rate = 150;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // ID Card Holders (Standard Holder: 10->20, 25->18, 50->15, 100+->12.5 | Gold/Silver Metal: 10->50, 25->45, 50->40, 100+->38)
  if (productSlug === "id-card-holders") {
    const f = selectedFinish.toLowerCase();
    const isMetal = f.includes("metal") || f.includes("gold") || f.includes("silver");
    let rate = 20;
    if (isMetal) {
      if (selectedUnits >= 100) rate = 38;
      else if (selectedUnits >= 50) rate = 40;
      else if (selectedUnits >= 25) rate = 45;
      else rate = 50;
    } else {
      if (selectedUnits >= 100) rate = 12.5;
      else if (selectedUnits >= 50) rate = 15;
      else if (selectedUnits >= 25) rate = 18;
      else rate = 20;
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Lanyards (20mm & 16mm Multicolor Print — No 10mm, smooth 100-step interpolation)
  if (
    productSlug === "lanyards" ||
    productSlug === "id-cards-lanyards" ||
    productSlug === "lanyard-tags"
  ) {
    const sizeText = (selectedSize || selectedFinish).toLowerCase();
    let rate = 60;
    if (sizeText.includes("16mm")) {
      if (selectedUnits >= 1000) rate = 22;
      else if (selectedUnits >= 600) rate = 23;
      else if (selectedUnits >= 500) rate = 24;
      else if (selectedUnits >= 400) rate = 26;
      else if (selectedUnits >= 300) rate = 28;
      else if (selectedUnits >= 100) rate = 30;
      else rate = 55;
    } else {
      // 20mm Multicolor Print
      if (selectedUnits >= 1000) rate = 25;
      else if (selectedUnits >= 600) rate = 26.5;
      else if (selectedUnits >= 500) rate = 28;
      else if (selectedUnits >= 400) rate = 30;
      else if (selectedUnits >= 300) rate = 33;
      else if (selectedUnits >= 100) rate = 35;
      else rate = 60;
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Button Badges (Printo round-button-badges: MOQ 5 @ ₹73.16 incl. GST -> ₹62 ex-GST, bulk drops cleanly)
  if (productSlug === "button-badges" || productSlug === "round-pin-badges") {
    let rate = 15;
    const size = selectedSize || selectedFinish;
    if (selectedUnits < 10) {
      rate = size.includes("70mm") ? 72 : 62;
    } else if (selectedUnits < 25) {
      rate = size.includes("70mm") ? 42 : 35;
    } else if (size.includes("55mm") || size.includes("58mm")) {
      if (selectedUnits >= 1000) rate = 9;
      else if (selectedUnits >= 500) rate = 10;
      else if (selectedUnits >= 100) rate = 12;
      else rate = 15;
    } else if (size.includes("44mm")) {
      if (selectedUnits >= 1000) rate = 8;
      else if (selectedUnits >= 500) rate = 9;
      else if (selectedUnits >= 100) rate = 11;
      else rate = 14;
    } else if (size.includes("70mm")) {
      if (selectedUnits >= 1000) rate = 14;
      else if (selectedUnits >= 500) rate = 15;
      else if (selectedUnits >= 100) rate = 18;
      else rate = 20;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Lamination
  if (productSlug === "document-lamination" || productSlug === "lamination-13x19") {
    let rate = 30;
    if (selectedSize.includes("A4")) {
      if (selectedUnits >= 1000) rate = 14;
      else if (selectedUnits >= 500) rate = 20;
      else if (selectedUnits >= 100) rate = 30;
      else if (selectedUnits >= 10) rate = 40;
      else rate = 50;
    } else if (selectedSize.includes("A3")) {
      if (selectedUnits >= 1000) rate = 35;
      else if (selectedUnits >= 500) rate = 40;
      else if (selectedUnits >= 100) rate = 60;
      else if (selectedUnits >= 10) rate = 75;
      else rate = 100;
    } else if (selectedSize.includes("A5")) {
      if (selectedUnits >= 1000) rate = 12;
      else if (selectedUnits >= 500) rate = 16;
      else if (selectedUnits >= 100) rate = 20;
      else if (selectedUnits >= 10) rate = 35;
      else rate = 40;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Banners & Large-Format Vinyl (Printo custom-printed-banners ₹637.35 -> ₹540.13 ex-GST starter, Non-Tearable ₹1,241.36 -> ₹1,052 ex-GST)
  if (
    productSlug === "banners-vinyl-stickers" ||
    productSlug === "flex-banners" ||
    productSlug === "vinyl-stickers-large"
  ) {
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const totalSqFt = areaSqFt * selectedUnits * quantity;
    if (productSlug === "vinyl-stickers-large") {
      const ratePerSqFt = totalSqFt >= 100 ? 110 : totalSqFt >= 50 ? 120 : 130;
      const unitPrice = Math.round(ratePerSqFt * areaSqFt * 100) / 100;
      const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
      const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
      return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
    }
    // Printo Flex / Black Back Banner & Star Flex scale
    const isStar = selectedFinish.includes("Star Flex");
    const ratePerSqFt = isStar
      ? totalSqFt >= 100 ? 115 : totalSqFt >= 50 ? 140 : 175.33
      : totalSqFt >= 100 ? 55 : totalSqFt >= 50 ? 70 : 90.02;
    const effectiveSqFt = selectedSize.includes("Custom") ? 6 : areaSqFt;
    const unitPrice = Math.round(ratePerSqFt * effectiveSqFt * 100) / 100;
    const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Frosted Glass Film & One-Way Vision Stickers (per sq. ft. + finish)
  if (productSlug === "frosted-stickers" || productSlug === "one-way-vision-stickers") {
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const totalSqFt = areaSqFt * selectedUnits * quantity;
    const finishLower = selectedFinish.toLowerCase();
    let ratePerSqFt = productSlug === "frosted-stickers" ? 55 : 75;
    if (productSlug === "frosted-stickers") {
      if (finishLower.includes("printed")) ratePerSqFt = totalSqFt >= 50 ? 95 : 110;
      else if (finishLower.includes("plotter")) ratePerSqFt = totalSqFt >= 50 ? 75 : 85;
      else ratePerSqFt = totalSqFt >= 50 ? 45 : 55;
    } else {
      ratePerSqFt = totalSqFt >= 100 ? 55 : totalSqFt >= 50 ? 65 : 75;
    }
    const unitPrice = Math.round(ratePerSqFt * areaSqFt * 100) / 100;
    const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Sunboard 5mm Rigid Boards (3mm & UV Print removed; 2x3ft 5mm w/ vinyl = ₹900 ex-GST = ₹1,062 incl. GST)
  if (productSlug === "sunboard-prints") {
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const totalSqFt = areaSqFt * selectedUnits * quantity;
    let ratePerSqFt = areaSqFt >= 6 || totalSqFt >= 6 ? 150 : 225;

    if (totalSqFt >= 100) ratePerSqFt = Math.round(ratePerSqFt * 0.75);
    else if (totalSqFt >= 50) ratePerSqFt = Math.round(ratePerSqFt * 0.85);

    const unitPrice = Math.round(ratePerSqFt * areaSqFt * 100) / 100;
    const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Sunpack 3mm Fluted Promotional Sheets
  if (productSlug === "sunpack-prints") {
    let rate = 35;
    if (selectedSize.includes("2 x 3")) rate = 85;
    else if (selectedSize.includes("2 x 2")) rate = 58;
    else if (selectedSize.includes("2 x 1.5")) rate = 45;
    else rate = 35; // 1 x 1.5 ft

    if (selectedUnits >= 100) rate = Math.round(rate * 0.72);
    else if (selectedUnits >= 50) rate = Math.round(rate * 0.8);
    else if (selectedUnits >= 25) rate = Math.round(rate * 0.9);

    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Easel Stands (Wooden Stand ₹1,100 | 5mm Sunboard 2x3 Vinyl ₹900 (₹1,062 incl GST) | Combo ₹2,000 + 18% = ₹2,360)
  if (productSlug === "easel-stands") {
    const f = selectedFinish.toLowerCase();
    const rate = f.includes("combo")
      ? 2000
      : f.includes("5mm sunboard") || f.includes("mounted")
        ? 900
        : 1100;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  if (productSlug === "canopy-tents") {
    const isLarge = selectedSize.includes("6 x 6");
    const f = selectedFinish.toLowerCase();
    let rate = isLarge ? 4500 : 3500;
    if (f.includes("4-sided") || f.includes("full")) rate = isLarge ? 8500 : 6500;
    else if (f.includes("back wall")) rate = isLarge ? 6200 : 4800;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  if (productSlug === "engraving-services") {
    const s = selectedSize.toLowerCase();
    const f = selectedFinish.toLowerCase();
    let rate = s.includes("large") ? 850 : s.includes("medium") ? 450 : 250;
    if (f.includes("metal")) rate += 100;
    if (selectedUnits >= 25) rate = Math.round(rate * 0.75);
    else if (selectedUnits >= 10) rate = Math.round(rate * 0.85);
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  if (productSlug === "2d-boards" || productSlug === "3d-led-boards") {
    if (productSlug === "3d-led-boards") {
      const f = selectedFinish.toLowerCase();
      const rate = f.includes("stainless") || f.includes("halo") ? 1950 : f.includes("neon") ? 1650 : 1500;
      const subtotal = rate * selectedUnits * quantity;
      const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
      return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
    }
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const ratePerSqFt = selectedFinish.toLowerCase().includes("acrylic") ? 650 : 450;
    const unitPrice = Math.round(ratePerSqFt * areaSqFt * 100) / 100;
    const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Bill Books (A4: 1->499, 2->449, 10+->399 | A5: 1->449, 2->425, 10+->399) & Voucher Books (A5 Single Copy: 10->150, 20->120, 100->100)
  if (
    productSlug === "single-color-bill-books" ||
    productSlug === "bill-books" ||
    productSlug === "voucher-books" ||
    productSlug === "delivery-challan-books" ||
    productSlug === "register-books"
  ) {
    let rate = 200;
    if (productSlug === "voucher-books") {
      rate =
        selectedUnits >= 100
          ? 100
          : selectedUnits >= 50
            ? 110
            : selectedUnits >= 30
              ? 115
              : selectedUnits >= 20
                ? 120
                : 150;
    } else if (productSlug === "bill-books" || productSlug === "single-color-bill-books") {
      if (selectedSize.includes("A5")) {
        rate =
          selectedUnits >= 10
            ? 399
            : selectedUnits >= 5
              ? 410
              : selectedUnits >= 2
                ? 425
                : 449;
      } else {
        // A4 Size (210 x 297 mm) 1+1 + Wrapper 100 sets
        rate =
          selectedUnits >= 10
            ? 399
            : selectedUnits >= 5
              ? 425
              : selectedUnits >= 2
                ? 449
                : 499;
      }
    } else {
      if (selectedSize.includes("A4")) rate = 350;
      else if (selectedSize.includes("1/4")) rate = 260;
      else if (selectedSize.includes("A5")) rate = 200;
      else if (selectedSize.includes("1/8")) rate = 160;
      else if (selectedSize.includes("1/5th")) rate = 300;
      else if (selectedSize.includes("1/6th")) rate = 280;
      else if (selectedSize.includes("1/16th")) rate = 120;

      if (selectedFinish.includes("1+2")) rate += 60;
      else if (selectedFinish.toLowerCase().includes("single")) rate = Math.max(120, rate - 30);
    }

    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Photo Frames (Printo classic-photo-frames: ₹408.28 incl. GST -> ₹346 ex-GST starter)
  if (productSlug === "photo-print-with-frame" || productSlug === "photo-frames") {
    let rate = 346;
    const sz = selectedSize.toLowerCase();
    if (sz.includes("4 x 4")) rate = 346;
    else if (sz.includes("4 x 6") || sz.includes("6 x 4")) rate = 390;
    else if (sz.includes("5 x 7")) rate = 440;
    else if (sz.includes("a4") || sz.includes("8 x 12")) rate = 550;
    else if (sz.includes("6 x 8")) rate = 490;
    else if (sz.includes("10 x 8")) rate = 690;
    else if (sz.includes("12 x 18")) rate = 1100;
    else if (sz.includes("20 x 30")) rate = 1900;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Mugs & Magic Mugs (Printo custom-photo-mugs: ₹315 incl. GST -> ₹266.95 ex-GST)
  if (productSlug === "ceramic-magic-mugs" || productSlug === "ceramic-mug-print") {
    let rate = 266.95;
    const f = selectedFinish.toLowerCase();
    const isMagic = f.includes("magic");
    const isTwoTone = f.includes("two-tone") || f.includes("inside");
    if (isMagic) {
      rate = selectedUnits >= 50 ? 260 : selectedUnits >= 10 ? 320 : 395;
    } else if (isTwoTone) {
      rate = selectedUnits >= 50 ? 200 : selectedUnits >= 10 ? 240 : 299;
    } else {
      rate = selectedUnits >= 50 ? 180 : selectedUnits >= 10 ? 220 : 266.95;
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Stamps & Seals (Printo custom-rubber-stamps ₹394.12 -> ₹334 ex-GST; self-ink-rubber-stamps ₹415.36 -> ₹352 ex-GST)
  if (productSlug === "seals-stamps" || productSlug === "rubber-stamps" || productSlug === "self-inking-seals") {
    let rate = productSlug === "self-inking-seals" ? 352 : 334;
    const f = selectedFinish.toLowerCase();
    const s = selectedSize.toLowerCase();
    if (productSlug === "rubber-stamps") {
      rate = s.includes("large") ? 420 : s.includes("medium") ? 375 : 334;
      if (f.includes("acrylic")) rate += 40;
    } else if (s.includes("18x55") || s.includes("18 x 55")) rate = 352;
    else if (s.includes("30x30") || s.includes("30 x 30")) rate = 352;
    else if (s.includes("22x67") || s.includes("22 x 67")) rate = 440;
    else if (s.includes("42x42") || s.includes("42 x 42")) rate = 520;
    else if (s.includes("43x80") || s.includes("43 x 80")) rate = 680;
    else if (f.includes("round") || s.includes("round")) rate = productSlug === "self-inking-seals" ? 352 : 334;
    else if (f.includes("address") || s.includes("address")) rate = 334;
    else if (f.includes("small") || s.includes("small")) rate = 450;
    else if (f.includes("medium") || s.includes("medium")) rate = 650;
    else if (f.includes("large") || s.includes("large")) rate = 750;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Envelopes (100 GSM Sunshine Paper S/S Digital with smooth intermediate tiers 200..400, 600..900)
  // Presentation Envelopes (10x4 100GSM Sunshine Only -> 100:15, 200..400:12.5, 500..1000:10.5)
  if (productSlug === "envelopes" || productSlug === "presentation-envelopes") {
    let rate = 25;
    if (productSlug === "presentation-envelopes") {
      rate = selectedUnits >= 500 ? 10.5 : selectedUnits >= 200 ? 12.5 : 15;
    } else if (selectedSize.startsWith("A4")) {
      rate =
        selectedUnits >= 1000
          ? 20
          : selectedUnits >= 900
            ? 20.25
            : selectedUnits >= 800
              ? 20.5
              : selectedUnits >= 700
                ? 21
                : selectedUnits >= 600
                  ? 21.5
                  : selectedUnits >= 500
                    ? 22
                    : selectedUnits >= 400
                      ? 23
                      : selectedUnits >= 300
                        ? 23.5
                        : selectedUnits >= 200
                          ? 24
                          : selectedUnits >= 100
                            ? 25
                            : selectedUnits >= 50
                              ? 30
                              : 35;
    } else {
      // 9" x 4.5", 5" x 7", 9" x 6"
      rate =
        selectedUnits >= 1000
          ? 10
          : selectedUnits >= 900
            ? 10.25
            : selectedUnits >= 800
              ? 10.5
              : selectedUnits >= 700
                ? 11
                : selectedUnits >= 600
                  ? 11.5
                  : selectedUnits >= 500
                    ? 12
                    : selectedUnits >= 400
                      ? 14
                      : selectedUnits >= 300
                        ? 16
                        : selectedUnits >= 200
                          ? 18
                          : selectedUnits >= 100
                            ? 20
                            : selectedUnits >= 50
                              ? 22
                              : 25;
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Letterheads (100GSM Executive Bond Paper ONLY, S/S Digital Print: 500 -> 6.5 down to 1000 -> 5.5)
  if (productSlug === "letterheads") {
    const rate =
      selectedUnits >= 1000
        ? 5.5
        : selectedUnits >= 900
          ? 5.6
          : selectedUnits >= 800
            ? 5.75
            : selectedUnits >= 700
              ? 6.0
              : selectedUnits >= 600
                ? 6.25
                : 6.5;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Pamphlets / Flyers (130GSM Art Paper Digital Print, No DL, Tri-Fold +₹2/pc, smooth intermediate steps)
  if (productSlug === "pamphlets") {
    const isA4 = selectedSize.includes("A4");
    const isTriFold = selectedFinish.toLowerCase().includes("tri-fold") || selectedFinish.toLowerCase().includes("trifold");
    let rate = 12;
    if (isA4) {
      if (selectedUnits >= 1000) rate = isDoubleSided ? 18 : 10;
      else if (selectedUnits >= 900) rate = isDoubleSided ? 18.25 : 10.25;
      else if (selectedUnits >= 800) rate = isDoubleSided ? 18.5 : 10.5;
      else if (selectedUnits >= 700) rate = isDoubleSided ? 19 : 11;
      else if (selectedUnits >= 600) rate = isDoubleSided ? 19.5 : 11.5;
      else if (selectedUnits >= 500) rate = isDoubleSided ? 20 : 12;
      else if (selectedUnits >= 400) rate = isDoubleSided ? 21 : 13.5;
      else if (selectedUnits >= 300) rate = isDoubleSided ? 22.5 : 15;
      else if (selectedUnits >= 200) rate = isDoubleSided ? 23.5 : 16.5;
      else if (selectedUnits >= 100) rate = isDoubleSided ? 25 : 18;
      else rate = isDoubleSided ? 30 : 20;
    } else {
      // A5
      if (selectedUnits >= 1000) rate = isDoubleSided ? 14 : 7.5;
      else if (selectedUnits >= 900) rate = isDoubleSided ? 14.25 : 7.6;
      else if (selectedUnits >= 800) rate = isDoubleSided ? 14.5 : 7.8;
      else if (selectedUnits >= 700) rate = isDoubleSided ? 15 : 8;
      else if (selectedUnits >= 600) rate = isDoubleSided ? 15.5 : 8.25;
      else if (selectedUnits >= 500) rate = isDoubleSided ? 16 : 8.5;
      else if (selectedUnits >= 400) rate = isDoubleSided ? 16.5 : 9;
      else if (selectedUnits >= 300) rate = isDoubleSided ? 17 : 9.25;
      else if (selectedUnits >= 200) rate = isDoubleSided ? 17.5 : 9.5;
      else if (selectedUnits >= 100) rate = isDoubleSided ? 18 : 10;
      else rate = isDoubleSided ? 20 : 12;
    }
    if (isTriFold) rate += 2;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Brochures (170GSM Art Paper 4 pages A3 Fold D/S: 5->65, 10->60, 25->40, 50->30, 100->25, scaling down smoothly)
  if (productSlug === "brochures" || productSlug === "magazines" || productSlug === "product-catalogue") {
    const finishLower = selectedFinish.toLowerCase();
    let rate = 18;
    if (productSlug === "brochures" && !finishLower.includes("8 pages") && !finishLower.includes("12 pages")) {
      rate =
        selectedUnits >= 500
          ? 18
          : selectedUnits >= 400
            ? 20
            : selectedUnits >= 300
              ? 21
              : selectedUnits >= 200
                ? 23
                : selectedUnits >= 100
                  ? 25
                  : selectedUnits >= 50
                    ? 30
                    : selectedUnits >= 25
                      ? 40
                      : selectedUnits >= 10
                        ? 60
                        : 65;
    } else if (productSlug === "product-catalogue" && selectedUnits < 25) {
      rate = selectedUnits >= 10 ? 85 : 114.4;
    } else {
      if (finishLower.includes("32 pages")) rate = 68;
      else if (finishLower.includes("24 pages")) rate = 56;
      else if (finishLower.includes("16 pages")) rate = 44;
      else if (finishLower.includes("12 pages")) rate = 34;
      else if (finishLower.includes("8 pages")) rate = 24;
      else if (finishLower.includes("4 pages")) rate = 14;
      else if (productSlug === "product-catalogue") rate = 65;
      else rate = 12;

      if (selectedSize.includes("A5")) rate = Math.round(rate * 0.8);
      else if (selectedSize.includes("A3")) rate = Math.round(rate * 1.25);

      if (selectedUnits >= 4000) rate = Math.max(5, Math.round(rate * 0.65 * 10) / 10);
      else if (selectedUnits >= 2000) rate = Math.max(6, Math.round(rate * 0.75 * 10) / 10);
      else if (selectedUnits >= 1000) rate = Math.max(7, Math.round(rate * 0.85 * 10) / 10);
      else if (selectedUnits >= 500) rate = Math.max(8, Math.round(rate * 0.92 * 10) / 10);
    }

    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Certificates (2->50, 10->35, 50->25, 100->20, 250->15, 500->15, 1000->14 + GST)
  if (productSlug === "certificates" || productSlug === "tent-cards" || productSlug === "danglers" || productSlug === "posters") {
    let rate = 31;
    if (productSlug === "certificates") {
      rate =
        selectedUnits >= 1000
          ? 14
          : selectedUnits >= 600
            ? 14.5
            : selectedUnits >= 250
              ? 15
              : selectedUnits >= 200
                ? 17
                : selectedUnits >= 100
                  ? 20
                  : selectedUnits >= 50
                    ? 25
                    : selectedUnits >= 25
                      ? 30
                      : selectedUnits >= 10
                        ? 35
                        : selectedUnits >= 5
                          ? 42
                          : 50;
    } else if (productSlug === "posters") {
      const sz = selectedSize.toLowerCase();
      const basePoster = sz.includes("18 x 24") ? 85 : sz.includes("12 x 18") ? 55 : sz.includes("a4") ? 35 : 44;
      rate = selectedUnits >= 50 ? Math.round(basePoster * 0.6) : selectedUnits >= 25 ? Math.round(basePoster * 0.72) : selectedUnits >= 10 ? Math.round(basePoster * 0.82) : basePoster;
      if (selectedFinish.toLowerCase().includes("lamination")) rate += 10;
    } else {
      // tent-cards & danglers: Printo ₹36.58/pc incl. GST (₹31 ex-GST)
      rate = selectedUnits >= 200 ? 18 : selectedUnits >= 100 ? 21 : selectedUnits >= 50 ? 24 : selectedUnits >= 20 ? 28 : 31;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Roll-Up Standees (Printo roll-up-standees: ₹1,980.04 incl. GST -> ₹1,678 ex-GST)
  if (productSlug === "rollup-standees" || productSlug === "luxury-rollup-standees") {
    let rate = productSlug === "luxury-rollup-standees" ? 2150 : 1678;
    if (productSlug === "rollup-standees" && selectedSize.includes("5 x 2")) {
      rate = 1450;
    } else if (productSlug === "luxury-rollup-standees" && selectedSize.includes("6.5 x 3.2")) {
      rate = 2550;
    }
    if (selectedFinish.toLowerCase().includes("pet")) {
      rate += 200;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Invitations (Printo standard-invitations: 10 pcs ₹365.80 incl. GST -> ₹31 ex-GST)
  if (productSlug === "invitations") {
    let rate = 31;
    if (selectedUnits >= 500) rate = 6;
    else if (selectedUnits >= 200) rate = 8;
    else if (selectedUnits >= 100) rate = 11;
    else if (selectedUnits >= 50) rate = 15;
    else if (selectedUnits >= 25) rate = 22;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Table Top Calendar 3" x 6" (Separate product: 1->99, 10->75, 25->60, 50->49, 100->39, 500->30, 1000->27)
  if (productSlug === "table-top-calendar-3x6") {
    const rate =
      selectedUnits >= 1000
        ? 27
        : selectedUnits >= 600
          ? 28.5
          : selectedUnits >= 500
            ? 30
            : selectedUnits >= 400
              ? 32
              : selectedUnits >= 300
                ? 34
                : selectedUnits >= 200
                  ? 36
                  : selectedUnits >= 100
                    ? 39
                    : selectedUnits >= 50
                      ? 49
                      : selectedUnits >= 25
                        ? 60
                        : selectedUnits >= 10
                          ? 75
                          : 99;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Table Calendars (A5 6-Page D/S: 50->180, 100->140, 500->100, 1000->90 | A5 12-Page S/S: 50->165, 100->155, 500->135, 1000->125)
  if (productSlug === "table-calendars") {
    const sizeLower = selectedSize.toLowerCase();
    let rate = 180;
    if (sizeLower.includes("12 page") || sizeLower.includes("12-page")) {
      rate =
        selectedUnits >= 1000
          ? 125
          : selectedUnits >= 600
            ? 130
            : selectedUnits >= 500
              ? 135
              : selectedUnits >= 400
                ? 140
                : selectedUnits >= 300
                  ? 145
                  : selectedUnits >= 200
                    ? 150
                    : selectedUnits >= 100
                      ? 155
                      : 165;
    } else {
      // A5 Size · 6 Pages D/S Print (300GSM)
      rate =
        selectedUnits >= 1000
          ? 90
          : selectedUnits >= 600
            ? 95
            : selectedUnits >= 500
              ? 100
              : selectedUnits >= 400
                ? 110
                : selectedUnits >= 300
                  ? 120
                  : selectedUnits >= 200
                    ? 130
                    : selectedUnits >= 100
                      ? 140
                      : 180;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Wall Calendars (smooth intermediate steps 200..400, 600..900):
  // - 12" x 18" (300GSM S/S + Lam): 50->40, 100->35, 500->30, 1000->23
  // - 12" x 28" (300GSM S/S + Lam): 50->49, 100->45, 500->40, 1000->35
  // - 12" x 18" 6 Pages (180GSM D/S): 500->60, 1000->50
  // - 12" x 18" 12 Pages (180GSM D/S): 500->100, 1000->90
  if (productSlug === "wall-calendars") {
    const sizeLower = selectedSize.toLowerCase();
    let rate = 40;
    if (sizeLower.includes("12 page") || sizeLower.includes("12-page")) {
      rate =
        selectedUnits >= 1000
          ? 90
          : selectedUnits >= 900
            ? 92
            : selectedUnits >= 800
              ? 94
              : selectedUnits >= 700
                ? 96
                : selectedUnits >= 600
                  ? 98
                  : 100;
    } else if (sizeLower.includes("6 page") || sizeLower.includes("6-page")) {
      rate =
        selectedUnits >= 1000
          ? 50
          : selectedUnits >= 900
            ? 52
            : selectedUnits >= 800
              ? 54
              : selectedUnits >= 700
                ? 56
                : selectedUnits >= 600
                  ? 58
                  : 60;
    } else if (sizeLower.includes("28")) {
      rate =
        selectedUnits >= 1000
          ? 35
          : selectedUnits >= 900
            ? 36
            : selectedUnits >= 800
              ? 37
              : selectedUnits >= 700
                ? 38
                : selectedUnits >= 600
                  ? 39
                  : selectedUnits >= 500
                    ? 40
                    : selectedUnits >= 400
                      ? 41
                      : selectedUnits >= 300
                        ? 42.5
                        : selectedUnits >= 200
                          ? 44
                          : selectedUnits >= 100
                            ? 45
                            : 49;
    } else {
      // 12" x 18" 300GSM S/S + Lamination
      rate =
        selectedUnits >= 1000
          ? 23
          : selectedUnits >= 900
            ? 24
            : selectedUnits >= 800
              ? 25
              : selectedUnits >= 700
                ? 26.5
                : selectedUnits >= 600
                  ? 28
                  : selectedUnits >= 500
                    ? 30
                    : selectedUnits >= 400
                      ? 31
                      : selectedUnits >= 300
                        ? 32.5
                        : selectedUnits >= 200
                          ? 34
                          : selectedUnits >= 100
                            ? 35
                            : 40;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Diaries (A5 Size - 100 Pages Ruled Book: 50->175, 100+->150 + GST)
  if (productSlug === "diaries-planners") {
    const rate = selectedUnits >= 100 ? 150 : 175;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Pen Metallic (50->35, 100->32, 200..250->30, 300..400->29, 500->28, 600..900->26, 1000->25 + GST)
  if (productSlug === "pen-printing") {
    const rate =
      selectedUnits >= 1000
        ? 25
        : selectedUnits >= 600
          ? 26
          : selectedUnits >= 500
            ? 28
            : selectedUnits >= 300
              ? 29
              : selectedUnits >= 200
                ? 30
                : selectedUnits >= 100
                  ? 32
                  : 35;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // T-Shirts (Printo custom-t-shirts: ₹499 incl. GST -> ₹422.88 ex-GST @ 1 pc, drops cleanly for bulk)
  if (productSlug === "tshirt-printing") {
    const s = selectedSize.toLowerCase();
    let rate = s.includes("polo") ? 508 : s.includes("dry-fit") ? 450 : 422.88;
    if (selectedUnits >= 50) rate = Math.round(rate * 0.65);
    else if (selectedUnits >= 25) rate = Math.round(rate * 0.72);
    else if (selectedUnits >= 10) rate = Math.round(rate * 0.8);
    else if (selectedUnits >= 5) rate = Math.round(rate * 0.9);
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Caps (Printo premium-cotton-caps: ₹307.65 incl. GST -> ₹260.72 ex-GST @ 1 pc, drops cleanly for bulk)
  if (productSlug === "cap-printing") {
    let rate = 260.72;
    if (selectedUnits >= 100) rate = 155;
    else if (selectedUnits >= 50) rate = 175;
    else if (selectedUnits >= 25) rate = 195;
    else if (selectedUnits >= 10) rate = 215;
    else if (selectedUnits >= 5) rate = 235;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Mouse Pads (Printo custom-mousepads: ₹266.68 incl. GST -> ₹226 ex-GST @ 1 pc)
  if (productSlug === "mouse-pad-print") {
    let rate = selectedUnits >= 100 ? 95 : selectedUnits >= 50 ? 110 : selectedUnits >= 25 ? 125 : selectedUnits >= 5 ? 160 : 226;
    if (selectedSize.toLowerCase().includes("large")) rate += 60;
    if (selectedFinish.toLowerCase().includes("stitched")) rate += 25;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Temporary ₹1 Razorpay payment test item (exact ₹1.00 inclusive of taxes)
  if (productSlug === "test-payment-item") {
    const totalWithGst = 1 * Math.max(1, selectedUnits) * quantity;
    const unitPrice = Math.round((1 / 1.18) * 100) / 100;
    return {
      unitPrice,
      subtotal: totalWithGst,
      gstAmount: 0,
      totalWithGst,
    };
  }

  // Fallback to basePrice * units for any remaining products
  const fallbackUnitPrice = input.basePrice && input.basePrice > 0 ? input.basePrice : 100;
  const subtotal = fallbackUnitPrice * Math.max(1, selectedUnits) * quantity;
  const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
  return {
    unitPrice: fallbackUnitPrice,
    subtotal,
    gstAmount,
    totalWithGst: subtotal + gstAmount,
  };
}

export const SQFT_PRICED_SLUGS = new Set([
  "banners-vinyl-stickers",
  "flex-banners",
  "vinyl-stickers-large",
  "frosted-stickers",
  "one-way-vision-stickers",
  "sunboard-prints",
  "2d-boards",
]);

export function productSupportsBothSides(slug: string): boolean {
  return (
    slug === "visiting-cards" ||
    slug === "rounded-visiting-cards" ||
    slug === "premium-visiting-cards" ||
    slug === "brochures" ||
    slug === "pamphlets"
  );
}

/**
 * Generates an editable pricing matrix from a product's existing default rates
 * (or preserves existing custom `options.pricing`).
 */
export function buildDefaultPricingConfigForProduct(product: Product): ProductPricingConfig {
  const sizes = product.options.sizes?.length ? product.options.sizes : ["Standard"];
  const finishes = product.options.finishes?.length ? product.options.finishes : ["Standard"];
  const quantities = product.options.quantities?.length ? product.options.quantities : [1];
  const hasBothSides = productSupportsBothSides(product.slug);

  if (SQFT_PRICED_SLUGS.has(product.slug)) {
    const areaThresholds = product.slug === "sunboard-prints" ? [1, 6, 50, 100] : [1, 50, 100];
    const rules: ProductPricingRule[] = finishes.map((finish, fIdx) => {
      const tierRates: Record<string, number> = {};
      for (const sqft of areaThresholds) {
        const res = computeBaseConfiguratorPrice({
          productSlug: product.slug,
          selectedSize: "Custom Sq. Ft.",
          selectedFinish: finish,
          selectedUnits: sqft,
          quantity: 1,
          basePrice: product.basePrice,
        });
        tierRates[String(sqft)] = res.unitPrice;
      }
      return {
        id: `sqft-${fIdx}`,
        label: finish,
        size: "*",
        finish,
        side: "all",
        tierRates,
      };
    });
    return { mode: "per_sqft", gstPercent: 18, rules };
  }

  const sides: Array<"all" | "ss" | "ds"> = hasBothSides ? ["ss", "ds"] : ["all"];
  const rules: ProductPricingRule[] = [];

  for (const size of sizes) {
    for (const finish of finishes) {
      for (const side of sides) {
        const tierRates: Record<string, number> = {};
        for (const q of quantities) {
          const res = computeBaseConfiguratorPrice({
            productSlug: product.slug,
            selectedSize: size,
            selectedFinish: finish,
            selectedUnits: q,
            quantity: 1,
            printSide: side === "ds" ? "Double-Sided (D/S)" : "Single-Sided (S/S)",
            basePrice: product.basePrice,
          });
          tierRates[String(q)] = res.unitPrice;
        }
        rules.push({
          id: `${size}::${finish}::${side}`,
          label: `${size}${finishes.length > 1 ? ` · ${finish}` : ""}${
            side === "ss" ? " · S/S" : side === "ds" ? " · D/S" : ""
          }`,
          size,
          finish,
          side,
          tierRates,
        });
      }
    }
  }

  return {
    mode: "per_unit",
    gstPercent: product.slug === "test-payment-item" ? 0 : 18,
    rules,
  };
}
