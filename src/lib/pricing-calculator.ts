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
 * Smoothly interpolates a unit rate across [quantity, rate] anchor pairs
 * while keeping total order value strictly increasing and unit rate non-increasing.
 */
function interpolateTierRate(
  anchors: Array<[number, number]>,
  value: number,
  multiplier = 1,
): number {
  const sorted = [...anchors].sort((a, b) => a[0] - b[0]);
  if (sorted.length === 0) return 0;
  if (value <= sorted[0][0]) return Math.round(sorted[0][1] * multiplier * 100) / 100;
  const last = sorted[sorted.length - 1];
  if (value >= last[0]) return Math.round(last[1] * multiplier * 100) / 100;

  for (let i = 0; i < sorted.length - 1; i++) {
    const [q1, r1Raw] = sorted[i];
    const [q2, r2Raw] = sorted[i + 1];
    if (value >= q1 && value <= q2) {
      if (value === q1) return Math.round(r1Raw * multiplier * 100) / 100;
      if (value === q2) return Math.round(r2Raw * multiplier * 100) / 100;
      const r1 = r1Raw * multiplier;
      const r2 = r2Raw * multiplier;
      const t1 = q1 * r1;
      const t2 = q2 * r2;
      if (t2 > t1 && r2 <= r1) {
        const t = t1 + ((t2 - t1) * (value - q1)) / (q2 - q1);
        return Math.round((t / value) * 100) / 100;
      }
      const r = r1 + ((r2 - r1) * (value - q1)) / (q2 - q1);
      return Math.round(r * 100) / 100;
    }
  }
  return Math.round(last[1] * multiplier * 100) / 100;
}

/**
 * Step-tier rate lookup: keeps the lower slab's unit price flat across intermediate
 * quantities (e.g. 50–90 hold the 50 rate) until the next slab threshold (100, 500, 1000).
 */
function stepTierRate(
  anchors: Array<[number, number]>,
  value: number,
  multiplier = 1,
): number {
  const sorted = [...anchors].sort((a, b) => a[0] - b[0]);
  if (sorted.length === 0) return 0;
  let chosen = sorted[0][1];
  for (const [qty, rate] of sorted) {
    if (value >= qty) chosen = rate;
    else break;
  }
  return Math.round(chosen * multiplier * 100) / 100;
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
  selectedPages?: string;
  selectedBinding?: string;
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
      const isSpecialMetallic =
        finishLower.includes("gold") ||
        finishLower.includes("silver") ||
        finishLower.includes("toile") ||
        finishLower.includes("ice white");
      const isRoundedSize = selectedSize.toLowerCase().includes("round");
      if (isSpecialMetallic) {
        rate = interpolateTierRate(
          isRoundedSize
            ? isDoubleSided
              ? [[100, 7.5], [200, 7.2], [500, 6.9], [1000, 6.7]]
              : [[100, 6.5], [200, 6.2], [500, 5.9], [1000, 5.6]]
            : isDoubleSided
              ? [[100, 7.5], [200, 7.4], [500, 7.0], [1000, 6.8]]
              : [[100, 6.3], [200, 6.2], [500, 5.9], [1000, 5.7]],
          selectedUnits,
        );
      } else {
        rate = interpolateTierRate(
          isRoundedSize
            ? isDoubleSided
              ? [[100, 6.7], [200, 6.4], [500, 6.2], [1000, 5.9]]
              : [[100, 5.6], [200, 5.4], [500, 5.2], [1000, 4.9]]
            : isDoubleSided
              ? [[100, 5.7], [200, 5.6], [500, 4.9], [1000, 4.7]]
              : [[100, 4.6], [200, 4.4], [500, 3.9], [750, 3.9], [1000, 3.5]],
          selectedUnits,
        );
      }
    } else if (productSlug === "rounded-visiting-cards") {
      const lamAddon = isLaminated ? 0.5 : 0;
      rate = interpolateTierRate(
        isDoubleSided
          ? [[100, 3.5 + lamAddon], [200, 3.1 + lamAddon], [500, 2.6 + lamAddon], [1000, 2.6 + lamAddon]]
          : [[100, 3.2 + lamAddon], [200, 2.6 + lamAddon], [500, 2.1 + lamAddon], [750, 2.1 + lamAddon], [1000, 2.0 + lamAddon]],
        selectedUnits,
      );
    } else {
      // Standard Business Visiting Cards (exact PDF inclusive tiers: 100 S/S ₹236 -> ₹2.00 ex-GST, 100 D/S ₹307 -> ₹2.60 ex-GST)
      const lamAddon = isLaminated ? 0.6 : 0;
      rate = interpolateTierRate(
        isDoubleSided
          ? [[100, 2.6 + lamAddon], [200, 2.5 + lamAddon], [500, 2.4 + lamAddon], [1000, 2.3 + lamAddon]]
          : [[100, 2.0 + lamAddon], [200, 1.9 + lamAddon], [500, 1.7 + lamAddon], [750, 1.7 + lamAddon], [1000, 1.5 + lamAddon]],
        selectedUnits,
      );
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
    // Barcode / QR Code Labels (Printo water-proof-labels: MOQ 50 @ ₹5.05 incl. GST -> ₹4.28 ex-GST)
    if (productSlug === "barcode-stickers") {
      let mult = 1;
      if (selectedSize.includes('2" x 3"')) mult *= 1.6;
      else if (selectedSize.includes('2" x 2"')) mult *= 1.3;
      const fin = selectedFinish.toLowerCase();
      if (fin.includes("waterproof") || fin.includes("poly") || fin.includes("n.t.")) {
        mult *= 1.25;
      }
      const rate = interpolateTierRate(
        [[50, 4.28], [100, 3.5], [200, 2.75], [500, 2.0], [1000, 1.5]],
        selectedUnits,
        mult,
      );
      const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
      const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
      return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
    }

    // MRP / Price Labels (Printo product-packaging-labels: MOQ 50 @ ₹6.31 incl. GST -> ₹5.35 ex-GST)
    if (productSlug === "mrp-labels") {
      let mult = 1;
      if (selectedSize.includes('4"')) mult *= 2.0;
      else if (selectedSize.includes('2" x 3"')) mult *= 1.5;
      else if (selectedSize.includes('2" x 2"')) mult *= 1.25;
      const fin = selectedFinish.toLowerCase();
      if (fin.includes("waterproof") || fin.includes("pvc") || fin.includes("n.t.")) {
        mult *= 1.3;
      }
      const rate = interpolateTierRate(
        [[50, 5.35], [100, 4.0], [200, 3.1], [500, 2.2], [1000, 1.6]],
        selectedUnits,
        mult,
      );
      const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
      const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
      return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
    }

    // Normal Paper & Waterproof Opaque White Vinyl (₹17.70/pc -> ₹15 ex-GST)
    // Clear Transparent Vinyl (₹15.34/pc -> ₹13 ex-GST) | Gold/Silver Foil (₹18.50/pc -> ₹15.68 ex-GST)
    const finishLower = selectedFinish.toLowerCase();
    const isMetallic =
      productSlug === "gold-stickers" ||
      productSlug === "silver-stickers" ||
      finishLower.includes("gold") ||
      finishLower.includes("silver");
    const isTransparent =
      productSlug === "transparent-stickers" ||
      finishLower.includes("clear");

    const starterRate = isMetallic ? 15.68 : isTransparent ? 13.0 : 15.0; // Printo 30-pc starter rates
    let sizeMultiplier = 1.0;
    if (selectedSize.includes('6"')) sizeMultiplier = 2.8;
    else if (selectedSize.includes('5"')) sizeMultiplier = 2.3;
    else if (selectedSize.includes('4"')) sizeMultiplier = 1.85;
    else if (selectedSize.includes('2" x 3"')) sizeMultiplier = 1.35;
    else if (selectedSize.includes('2" x 2"')) sizeMultiplier = 1.15;
    else if (selectedSize.includes('1.5"')) sizeMultiplier = 1.05;

    const rate = interpolateTierRate(
      [[30, 1.0], [50, 0.8], [100, 0.62], [200, 0.48], [500, 0.36], [1000, 0.28], [2000, 0.22]],
      selectedUnits,
      starterRate * sizeMultiplier,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // ID Cards (CR80 85 x 55mm D/S: 1->₹178, 10/15->₹140.42/pc, 20/25/30->₹121.54/pc, 60/100->₹114.46/pc incl. GST)
  if (productSlug === "id-cards-pvc") {
    const rate = stepTierRate(
      [[1, 151], [10, 119], [20, 103], [60, 97], [200, 84], [500, 74], [1000, 65]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // ID Card Holders (Clear Acrylic MOQ 5 -> ₹20 ex-GST | Gold/Silver Metal MOQ 5 -> ₹50 ex-GST)
  if (productSlug === "id-card-holders") {
    const f = selectedFinish.toLowerCase();
    const isMetal = f.includes("metal") || f.includes("gold") || f.includes("silver");
    const rate = interpolateTierRate(
      isMetal
        ? [[5, 52], [10, 50], [25, 45], [50, 40], [100, 38], [200, 35], [500, 32], [1000, 28]]
        : [[5, 20], [10, 20], [25, 18], [50, 15], [100, 12.5], [200, 11.5], [500, 10], [1000, 8.5]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Custom Lanyards (Standard Satin MOQ 25 -> ₹2,310 | Premium Satin MOQ 25 -> ₹2,468 | Multicolour MOQ 5 -> ₹407)
  if (
    productSlug === "lanyards" ||
    productSlug === "id-cards-lanyards" ||
    productSlug === "lanyard-tags"
  ) {
    const finLower = selectedFinish.toLowerCase();
    const isMulti = finLower.includes("multicolour") || finLower.includes("vibrant");
    const isPrem = finLower.includes("premium") || finLower.includes("oval");
    const widthAdj = selectedSize.toLowerCase().includes("16mm") ? 0.94 : 1.0;
    const rate = stepTierRate(
      isMulti
        ? [[5, 69], [10, 67], [20, 64], [30, 61], [50, 58], [100, 56]]
        : isPrem
          ? [[25, 83.64], [50, 75.64], [100, 62.29]]
          : [[25, 78.31], [50, 73.86], [100, 52.50]],
      selectedUnits,
      widthAdj,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Button Badges (Printo round-button-badges: MOQ 5 @ ₹73.16 incl. GST -> ₹62 ex-GST, smooth bulk taper to 1,000)
  if (productSlug === "button-badges" || productSlug === "round-pin-badges") {
    const size = selectedSize || selectedFinish;
    const anchors: Array<[number, number]> = size.includes("70mm")
      ? [[5, 72], [10, 44], [25, 28], [50, 20], [100, 18], [500, 15], [1000, 14]]
      : size.includes("55mm") || size.includes("58mm")
        ? [[5, 68], [10, 40], [25, 24], [50, 16], [100, 13], [500, 10.5], [1000, 9]]
        : [[5, 62], [10, 36], [25, 22], [50, 15], [100, 12], [500, 9.5], [1000, 8]];
    const rate = interpolateTierRate(anchors, selectedUnits);
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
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

  // Banners & Large-Format Vinyl (Printo custom-printed-banners ₹637.35 -> ₹540.12 ex-GST starter, smooth sq.ft scaling)
  if (
    productSlug === "banners-vinyl-stickers" ||
    productSlug === "flex-banners" ||
    productSlug === "vinyl-stickers-large"
  ) {
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const totalSqFt = areaSqFt * selectedUnits * quantity;
    if (productSlug === "vinyl-stickers-large") {
      const noLam = selectedFinish.toLowerCase().includes("no lamination");
      const baseAnchors: Array<[number, number]> = noLam
        ? [[1, 115], [25, 115], [50, 105], [100, 95], [500, 82], [1000, 74]]
        : [[1, 130], [25, 130], [50, 120], [100, 110], [500, 95], [1000, 85]];
      const unitPrice = interpolateTierRate(baseAnchors, totalSqFt, areaSqFt);
      const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
      const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
      return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
    }
    const isStar = selectedFinish.includes("Star Flex");
    const isFabric = selectedFinish.toLowerCase().includes("fabric");
    const effectiveSqFt = selectedSize.includes("Custom") ? 6 : areaSqFt;
    const effectiveTotalSqFt = effectiveSqFt * selectedUnits * quantity;
    const anchors: Array<[number, number]> = isStar
      ? [[6, 175.33], [50, 140], [100, 115], [500, 98], [1000, 88]]
      : isFabric
        ? [[6, 105], [50, 85], [100, 68], [500, 58], [1000, 50]]
        : [[6, 90.02], [50, 70], [100, 55], [500, 48], [1000, 42]];
    const eyeletAddon = (input.selectedBinding || "").toLowerCase().includes("every 2") ? 50 : 0;
    const unitPrice = Math.round((interpolateTierRate(anchors, effectiveTotalSqFt, effectiveSqFt) + eyeletAddon) * 100) / 100;
    const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Frosted Vinyl Decals (Printo frosted-decals: 6x4 in = ₹129 ex-GST -> ₹152.22 incl. GST, scales to 48x36 in & per sq.ft)
  if (productSlug === "frosted-stickers") {
    const sizeLower = selectedSize.toLowerCase();
    const finishLower = selectedFinish.toLowerCase();
    let starter = 55;
    if (sizeLower.includes("6 x 4")) starter = 129;
    else if (sizeLower.includes("6 x 6")) starter = 145;
    else if (sizeLower.includes("8 x 6")) starter = 165;
    else if (sizeLower.includes("8 x 8")) starter = 185;
    else if (sizeLower.includes("10 x 8")) starter = 195;
    else if (sizeLower.includes("12 x 12")) starter = 240;
    else if (sizeLower.includes("18 x 12")) starter = 320;
    else if (sizeLower.includes("24 x 18")) starter = 450;
    else if (sizeLower.includes("36 x 24")) starter = 720;
    else if (sizeLower.includes("48 x 36")) starter = 1140;
    else starter = 55; // per sq.ft custom

    let finMult = 1.0;
    if (finishLower.includes("printed")) finMult = 1.75;
    else if (finishLower.includes("plotter")) finMult = 1.35;
    else if (finishLower.includes("clear") || finishLower.includes("photomatt") || finishLower.includes("white back")) finMult = 1.05;

    const unitPrice = interpolateTierRate(
      [[1, 1.0], [10, 0.92], [25, 0.86], [50, 0.78], [100, 0.70], [500, 0.62], [1000, 0.56]],
      selectedUnits,
      starter * finMult,
    );
    const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Sunboard 5mm Display Signs (Matched to Printo 5mm sunboard-signs live pricing: 4x6 in ₹213 -> ₹251.34 | 12x18 in ₹441 -> ₹520.38 | 2x3 ft ₹900 -> ₹1,062 incl. GST)
  if (productSlug === "sunboard-prints") {
    const sLower = selectedSize.toLowerCase();
    const bindLower = (input.selectedBinding || "").toLowerCase();

    const sunboard5mmTiers: Array<[string, Array<[number, number]>, number, number]> = [
      ["4 x 6 in", [[1, 213], [4, 213], [5, 184], [49, 184], [50, 158], [99, 158], [100, 141], [500, 128], [1000, 118]], 92, 192],
      ["6 x 8 in", [[1, 232], [4, 232], [5, 202], [49, 202], [50, 179], [99, 179], [100, 160], [500, 145], [1000, 134]], 92, 220],
      ["4 x 12 in", [[1, 251], [4, 251], [5, 216], [49, 216], [50, 190], [99, 190], [100, 173], [500, 156], [1000, 144]], 92, 220],
      ["6 x 12 in", [[1, 270], [4, 270], [5, 228], [49, 228], [50, 202], [99, 202], [100, 185], [500, 168], [1000, 154]], 92, 260],
      ["8 x 8 in", [[1, 294], [4, 294], [5, 259], [49, 259], [50, 233], [99, 233], [100, 216], [500, 195], [1000, 180]], 91, 350],
      ["6 x 18 in", [[1, 398], [4, 398], [5, 363], [49, 363], [50, 338], [99, 338], [100, 319], [500, 288], [1000, 265]], 91, 380],
      ["12 x 12", [[1, 385], [4, 385], [5, 350], [49, 350], [50, 326], [99, 326], [100, 307], [500, 278], [1000, 255]], 91, 390],
      ["12 x 18", [[1, 441], [4, 441], [5, 405], [49, 405], [50, 381], [99, 381], [100, 363], [500, 330], [1000, 302]], 91, 399],
      ["15 x 20", [[1, 496], [4, 496], [5, 461], [49, 461], [50, 436], [99, 436], [100, 417], [500, 380], [1000, 348]], 91, 407],
      ["18 x 24", [[1, 526], [4, 526], [5, 491], [49, 491], [50, 467], [99, 467], [100, 448], [500, 405], [1000, 372]], 91, 440],
      ["20 x 30", [[1, 557], [4, 557], [5, 522], [49, 522], [50, 498], [99, 498], [100, 479], [500, 435], [1000, 398]], 91, 472],
      ["24 x 36", [[1, 900], [4, 900], [5, 840], [49, 800], [50, 760], [100, 700], [500, 620], [1000, 560]], 110, 480],
    ];

    const matched = sunboard5mmTiers.find(([key]) => sLower.includes(key));
    const isChain = bindLower.includes("chain");
    const isStuds = bindLower.includes("stud");

    let unitPrice: number;
    if (matched) {
      const [, tiers, chainFee, studsFee] = matched;
      const mountAddon = isStuds ? studsFee : isChain ? chainFee : 0;
      unitPrice = Math.round((interpolateTierRate(tiers, selectedUnits) + mountAddon) * 100) / 100;
    } else {
      const areaSqFt = parseSqFtFromSize(selectedSize);
      const totalSqFt = areaSqFt * selectedUnits * quantity;
      const mountAddon = isStuds ? 480 : isChain ? 120 : 0;
      const anchors: Array<[number, number]> =
        areaSqFt >= 6
          ? [[6, 150], [50, 128], [100, 112], [500, 98], [1000, 88]]
          : [[1, 225], [6, 150], [50, 128], [100, 112], [500, 98], [1000, 88]];
      unitPrice = Math.round((interpolateTierRate(anchors, totalSqFt, areaSqFt) + mountAddon) * 100) / 100;
    }

    const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Easel Stands (5ft Wooden Tripod Only ₹1,100 | 5ft Tripod + 5mm Sunboard: 2x3 ft ₹2,000 | 4x3 ft ₹2,900 + GST)
  if (productSlug === "easel-stands") {
    const f = selectedFinish.toLowerCase();
    const is4x3 = selectedSize.toLowerCase().includes("4 x 3");
    const withSunboard = f.includes("sunboard");
    const baseStarter = withSunboard ? (is4x3 ? 2900 : 2000) : 1100;
    const rate = interpolateTierRate(
      [[1, 1.0], [5, 0.96], [10, 0.92], [50, 0.86], [100, 0.82], [500, 0.76], [1000, 0.72]],
      selectedUnits,
      baseStarter,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  if (productSlug === "canopy-tents") {
    const isLarge = selectedSize.includes("6 x 6");
    const f = selectedFinish.toLowerCase();
    let starter = isLarge ? 4500 : 3500;
    if (f.includes("4-sided") || f.includes("full")) starter = isLarge ? 8500 : 6500;
    else if (f.includes("back wall")) starter = isLarge ? 6200 : 4800;
    const rate = interpolateTierRate(
      [[1, 1.0], [5, 0.96], [10, 0.92], [50, 0.86], [100, 0.82], [500, 0.76], [1000, 0.72]],
      selectedUnits,
      starter,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  if (productSlug === "2d-boards" || productSlug === "3d-led-boards") {
    if (productSlug === "3d-led-boards") {
      const f = selectedFinish.toLowerCase();
      const areaSqFt = parseSqFtFromSize(selectedSize);
      const ratePerSqFt =
        f.includes("stainless") || f.includes("halo")
          ? 1950
          : f.includes("neon")
            ? 1650
            : 1500;
      const mountAddon = (input.selectedBinding || "").toLowerCase().includes("stud") ? 350 : 0;
      const rate =
        interpolateTierRate(
          [[1, 1.0], [10, 0.95], [50, 0.90], [100, 0.85], [500, 0.80], [1000, 0.75]],
          selectedUnits,
          ratePerSqFt * areaSqFt,
        ) + mountAddon;
      const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
      const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
      return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
    }
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const starterPerSqFt = selectedFinish.toLowerCase().includes("acrylic") ? 650 : 450;
    const ratePerSqFt = interpolateTierRate(
      [[1, 1.0], [10, 0.95], [50, 0.90], [100, 0.85], [500, 0.80], [1000, 0.75]],
      areaSqFt * selectedUnits * quantity,
      starterPerSqFt,
    );
    const unitPrice = Math.round(ratePerSqFt * areaSqFt * 100) / 100;
    const subtotal = Math.round(unitPrice * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Classic Oval Yoyo Badge Reel (exact PDF tiers: 10->₹897, 20->₹1,746, 30/40->₹81.42/pc, 50->₹3,953, 100->₹7,552)
  if (productSlug === "yoyo-badge-clips") {
    const rate = stepTierRate(
      [[10, 76], [20, 74], [30, 69], [50, 67], [100, 64], [200, 60], [500, 55], [1000, 50]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Delivery Challan Books, Bill Books & Voucher Books (smooth monotonic scaling up to 1,000)
  if (
    productSlug === "single-color-bill-books" ||
    productSlug === "bill-books" ||
    productSlug === "voucher-books" ||
    productSlug === "delivery-challan-books"
  ) {
    let rate = 200;
    if (productSlug === "voucher-books") {
      rate = interpolateTierRate(
        [[10, 150], [20, 120], [30, 115], [50, 110], [100, 100], [200, 95], [500, 90], [1000, 85]],
        selectedUnits,
      );
    } else if (
      productSlug === "bill-books" ||
      productSlug === "delivery-challan-books" ||
      productSlug === "single-color-bill-books"
    ) {
      if (selectedSize.includes("A5")) {
        rate = interpolateTierRate(
          [[1, 449], [2, 425], [5, 410], [10, 399], [50, 375], [100, 350], [500, 325], [1000, 300]],
          selectedUnits,
        );
      } else {
        rate = interpolateTierRate(
          [[1, 499], [2, 449], [5, 425], [10, 399], [50, 385], [100, 365], [500, 340], [1000, 315]],
          selectedUnits,
        );
      }
    } else {
      let starter = 200;
      if (selectedSize.includes("A4")) starter = 350;
      else if (selectedSize.includes("1/4")) starter = 260;
      else if (selectedSize.includes("1/8")) starter = 160;
      else if (selectedSize.includes("1/5th")) starter = 300;
      else if (selectedSize.includes("1/6th")) starter = 280;
      else if (selectedSize.includes("1/16th")) starter = 120;

      if (selectedFinish.includes("1+2")) starter += 60;
      else if (selectedFinish.toLowerCase().includes("single")) starter = Math.max(120, starter - 30);

      rate = interpolateTierRate(
        [[1, 1.0], [10, 0.92], [50, 0.86], [100, 0.80], [500, 0.74], [1000, 0.68]],
        selectedUnits,
        starter,
      );
    }

    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Photo Frames (Separate Single Pages Matched to Printo: 4x4/4x6 ₹408 -> ₹346 | 5x7 ₹440 | 6x8 ₹604 -> ₹512 | A4 ₹713 -> ₹604 | 12x18 ₹1,437 -> ₹1,218)
  if (
    productSlug === "photo-print-with-frame" ||
    productSlug === "photo-frames" ||
    productSlug === "photo-frame-4x6" ||
    productSlug === "photo-frame-5x7" ||
    productSlug === "photo-frame-6x8" ||
    productSlug === "photo-frame-a4" ||
    productSlug === "photo-frame-12x18"
  ) {
    let starter = 346;
    const sz = selectedSize.toLowerCase();
    const fn = selectedFinish.toLowerCase();
    if (productSlug === "photo-frame-12x18" || sz.includes("12 x 18")) starter = 1218;
    else if (productSlug === "photo-frame-a4" || sz.includes("a4") || sz.includes("8.3 x 11.7")) starter = 604;
    else if (productSlug === "photo-frame-6x8" || sz.includes("6 x 8")) starter = 512;
    else if (productSlug === "photo-frame-5x7" || sz.includes("5 x 7")) starter = 440;
    else if (productSlug === "photo-frame-4x6" || sz.includes("4 x 6") || sz.includes("6 x 4")) starter = 346;
    else if (sz.includes("20 x 30")) starter = 1900;
    else if (sz.includes("10 x 8")) starter = 690;
    else starter = 346;

    if (fn.includes("goldline") || fn.includes("victorian")) starter += 150;

    const rate = interpolateTierRate(
      [[1, 1.0], [10, 0.95], [50, 0.88], [100, 0.82], [500, 0.75], [1000, 0.70]],
      selectedUnits,
      starter,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Mugs (Printo custom-photo-mugs: Standard 11oz ₹315 -> ₹266.95 | Inside Colour ₹299 | Magic ₹395 | Mini 6oz ₹282 | Beer 16oz ₹556)
  if (productSlug === "ceramic-magic-mugs" || productSlug === "ceramic-mug-print") {
    const s = selectedSize.toLowerCase();
    const f = selectedFinish.toLowerCase();
    const isBeer = s.includes("beer") || f.includes("glass");
    const isMini = s.includes("mini");
    const isMagic = s.includes("magic") || f.includes("magic");
    const isTwoTone = s.includes("two-tone") || s.includes("inside") || f.includes("two-tone") || f.includes("inside");
    const anchors: Array<[number, number]> = isBeer
      ? [[1, 556], [10, 480], [50, 420], [100, 385], [500, 345], [1000, 315]]
      : isMagic
        ? [[1, 395], [10, 320], [50, 260], [100, 240], [500, 215], [1000, 195]]
        : isTwoTone
          ? [[1, 299], [10, 240], [50, 200], [100, 185], [500, 170], [1000, 155]]
          : isMini
            ? [[1, 282], [10, 235], [50, 195], [100, 180], [500, 165], [1000, 150]]
            : [[1, 266.95], [10, 220], [50, 180], [100, 165], [500, 150], [1000, 135]];
    const rate = interpolateTierRate(anchors, selectedUnits);
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Keychains (Separate Pages Matched to Printo: Metal ₹316.24 -> ₹268 | Acrylic Shapes ₹228.92 -> ₹194 | Alphabet ₹457.84 -> ₹388)
  if (productSlug === "metal-keychains" || productSlug === "acrylic-keychains" || productSlug === "alphabet-keychains") {
    const s = selectedSize.toLowerCase();
    const f = selectedFinish.toLowerCase();
    let starter = 194;
    if (productSlug === "metal-keychains") {
      starter = s.includes("vintage") ? 465 : s.includes("pulse") || s.includes("glimmer") ? 330 : 268;
      if (f.includes("both")) starter += 40;
    } else if (productSlug === "alphabet-keychains") {
      starter = s.includes("name cutout") ? 454 : 388;
      if (f.includes("gold") || f.includes("clear")) starter += 40;
    } else {
      starter = 194;
      if (f.includes("3mm")) starter += 40;
    }
    const rate = interpolateTierRate(
      [[1, 1.0], [10, 0.90], [25, 0.82], [50, 0.74], [100, 0.66], [500, 0.58], [1000, 0.52]],
      selectedUnits,
      starter,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Stamps & Seals matched to Printo catalog (Pre-Ink from ₹394.12 -> ₹334 ex-GST | Self-Ink from ₹415.36 -> ₹352 ex-GST)
  if (productSlug === "seals-stamps" || productSlug === "rubber-stamps" || productSlug === "self-inking-seals") {
    let starter = productSlug === "self-inking-seals" ? 352 : 334;
    const f = selectedFinish.toLowerCase();
    const s = selectedSize.toLowerCase();
    const norm = s.replace(/\s+/g, "");

    if (productSlug === "self-inking-seals") {
      // Automatic Self-Inking Seals (Round 28mm×28mm, Address 20mm×60mm, For Seal 20mm×60mm)
      if (norm.includes("28mm") || s.includes("round") || norm.includes("30mm") || norm.includes("30x30")) {
        starter = 622; // ₹734 incl. GST (Round Seal 28mm × 28mm)
      } else if (
        norm.includes("20mm×60mm") ||
        norm.includes("20mmx60mm") ||
        s.includes("address") ||
        s.includes("for seal")
      ) {
        starter = 500; // ₹590 incl. GST (Address / For Seal 20mm × 60mm)
      } else {
        starter = 500;
      }
    } else {
      // Pre-Ink Rubber Stamps (exact Printo sizes & prices)
      if (norm.includes("43x80")) starter = 600; // ₹708 incl. GST (Large 43x80mm)
      else if (norm.includes("43x67")) starter = 550; // ₹649 incl. GST (Large 43x67mm)
      else if (norm.includes("33x63")) starter = 501; // ₹591.18 incl. GST (Printo Large Pre-ink)
      else if (norm.includes("42x42")) starter = 450; // ₹531 incl. GST (Circle 42x42mm)
      else if (norm.includes("22x78")) starter = 460; // ₹542.80 incl. GST (Medium 22x78mm)
      else if (norm.includes("22x67")) starter = 420; // ₹495.60 incl. GST (Medium 22x67mm)
      else if (norm.includes("22x55") || norm.includes("20x50")) starter = 362; // ₹427.16 incl. GST (Printo Medium Pre-ink)
      else if (norm.includes("18x67")) starter = 350; // ₹413 incl. GST (Small 18x67mm)
      else if (norm.includes("18x55") || norm.includes("18x43") || norm.includes("30x30")) starter = 334; // ₹394.12 incl. GST (Printo Small & Circle 30x30mm)
      else if (s.includes("large")) starter = 501;
      else if (s.includes("medium")) starter = 362;
      else if (f.includes("medium")) starter = 362;
      else if (f.includes("large")) starter = 501;
      else starter = 334;
    }

    const rate = interpolateTierRate(
      [[1, 1.0], [10, 0.94], [50, 0.88], [100, 0.84], [500, 0.78], [1000, 0.74]],
      selectedUnits,
      starter,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Envelopes (100 GSM Sunshine Paper S/S Digital) & Presentation Envelopes
  if (productSlug === "envelopes" || productSlug === "presentation-envelopes") {
    let rate = 24;
    if (productSlug === "presentation-envelopes") {
      rate = stepTierRate(
        [[100, 15], [200, 12.5], [500, 10.5]],
        selectedUnits,
      );
    } else if (selectedSize.startsWith("A4")) {
      rate = interpolateTierRate(
        [[25, 35], [50, 30], [100, 25], [250, 23], [500, 22], [1000, 20]],
        selectedUnits,
      );
    } else if (selectedSize.startsWith("A6")) {
      // Exact PDF A6 tier: 25->₹561, 50/75->₹18.88, 100/200->₹14.16, 250/300/400->₹12.98, 500+->₹11.80
      rate = stepTierRate(
        [[25, 19], [50, 16], [100, 12], [250, 11], [500, 10]],
        selectedUnits,
      );
    } else {
      // Exact PDF 9.5x4.5 & A5 tier: 25->₹708, 50/75->₹24.78, 100/200->₹23.60, 250/300/400->₹22.42, 500+->₹20.06
      rate = stepTierRate(
        [[25, 24], [50, 21], [100, 20], [250, 19], [500, 17]],
        selectedUnits,
      );
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Letterheads (100GSM Executive Bond, S/S Digital: 10->₹236, 25->₹443, 50->₹767, 100->₹1,298, 300->₹3,540, 500->₹4,720, 1000->₹9,440)
  if (productSlug === "letterheads") {
    const rate = stepTierRate(
      [[10, 20], [25, 15], [50, 13], [100, 11], [300, 10], [500, 8]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Pamphlets & DL Flyers (Flat Single-Sheet Handouts: DL 130GSM exact PDF tiers, plus A5 / A4)
  if (productSlug === "pamphlets") {
    const isDL = selectedSize.toLowerCase().includes("dl");
    const isA4 = selectedSize.includes("A4");
    const finishLower = selectedFinish.toLowerCase();
    const isTriFold = finishLower.includes("tri-fold") || finishLower.includes("trifold");
    const is170 = finishLower.includes("170gsm");
    const is100 = finishLower.includes("100gsm");

    let rate = 7.65;
    if (isDL) {
      rate = interpolateTierRate(
        isDoubleSided
          ? [[25, 9.53], [50, 8.54], [100, 8.36], [150, 8.36], [200, 8.36], [500, 7.47], [750, 7.47], [1000, 7.30]]
          : [[25, 7.65], [50, 6.68], [100, 5.69], [150, 5.69], [200, 5.69], [300, 5.52], [500, 5.34], [750, 5.34], [1000, 5.16]],
        selectedUnits,
      );
      if (is170) rate += 1.5;
      if (isTriFold) rate += 2;
    } else {
      const anchors: Array<[number, number]> = isA4
        ? isDoubleSided
          ? [
              [25, 34], [50, 30], [100, 25], [200, 23.5], [300, 22.5], [400, 21], [500, 20],
              [600, 19.5], [700, 19], [800, 18.5], [900, 18.25], [1000, 18],
            ]
          : [
              [25, 24], [50, 20], [100, 18], [200, 16.5], [300, 15], [400, 13.5], [500, 12],
              [600, 11.5], [700, 11], [800, 10.5], [900, 10.25], [1000, 10],
            ]
        : isDoubleSided
          ? [
              [25, 24], [50, 20], [100, 18], [200, 17.5], [300, 17], [400, 16.5], [500, 16],
              [600, 15.5], [700, 15], [800, 14.5], [900, 14.25], [1000, 14],
            ]
          : [
              [25, 14], [50, 12], [100, 10], [200, 9.5], [300, 9.25], [400, 9], [500, 8.5],
              [600, 8.25], [700, 8], [800, 7.8], [900, 7.6], [1000, 7.5],
            ];
      rate = interpolateTierRate(anchors, selectedUnits);
      if (is170) rate += 2;
      else if (is100) rate = Math.max(5.5, rate - 1);
      if (isTriFold) rate += 2;
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Folded Brochures (Half Fold, Tri-Fold, Z-Fold on A4 / A5 / DL)
  // Magazines & Multi-Page Catalogues (4–64 Pages · Staple Pin, Wiro, Perfect Binding · 170GSM/300GSM)
  if (productSlug === "brochures" || productSlug === "magazines" || productSlug === "product-catalogue") {
    const finishLower = selectedFinish.toLowerCase();
    const bindingLower = (input.selectedBinding || "").toLowerCase();
    const pagesLower = (input.selectedPages || "").toLowerCase();
    const sizeLower = selectedSize.toLowerCase();
    let rate = 18;

    if (productSlug === "brochures") {
      // Folded brochures (Half Fold, Tri-Fold, Z-Fold — NOT stitched booklets)
      const isA5 = sizeLower.includes("a5");
      const isDL = sizeLower.includes("dl");
      const baseAnchors: Array<[number, number]> = isDL
        ? [[5, 38], [10, 35], [25, 25], [50, 20], [100, 16], [500, 12.5], [1000, 11]]
        : isA5
          ? [[5, 42], [10, 39.15], [25, 28], [50, 22], [100, 18], [500, 14], [1000, 12.5]]
          : [[5, 65], [10, 60], [25, 40], [50, 30], [100, 25], [200, 23], [300, 21], [400, 20], [500, 18], [1000, 16.5]];
      const sideMult = input.printSide === "Single-Sided (S/S)" ? 0.85 : 1.0;
      let foldAddon = 0;
      if (bindingLower.includes("tri") || bindingLower.includes("z-fold")) foldAddon = 3;
      let matAddon = 0;
      if (finishLower.includes("300gsm")) matAddon += 8;
      else if (finishLower.includes("220gsm")) matAddon += 4;
      if (finishLower.includes("matte lamination") || finishLower.includes("glossy lamination")) matAddon += 6;
      rate = interpolateTierRate(baseAnchors, selectedUnits, sideMult) + foldAddon + matAddon;
    } else if (productSlug === "product-catalogue") {
      // Printo product-catalog: 4 pages = ₹104 incl. GST (₹88.14 ex-GST) | 8 pages = ₹135 incl. GST (₹114.40 ex-GST)
      const sizeMult = sizeLower.includes("a4") ? 1.2 : sizeLower.includes("8 x 8") ? 1.15 : 1.0;
      let pageMult = 1.0;
      if (pagesLower.includes("64")) pageMult = 5.2;
      else if (pagesLower.includes("32")) pageMult = 2.95;
      else if (pagesLower.includes("24")) pageMult = 2.35;
      else if (pagesLower.includes("16")) pageMult = 1.7;
      else if (pagesLower.includes("12")) pageMult = 1.35;
      else if (pagesLower.includes("8")) pageMult = 1.0;
      else if (pagesLower.includes("4")) pageMult = 88.14 / 114.4;

      let matMult = 1.0;
      if (finishLower.includes("300gsm coated paper")) matMult = 1.3;
      else if (finishLower.includes("300gsm coated cover") || finishLower.includes("thick cover")) matMult = 1.15;

      const lamAddon =
        finishLower.includes("matte lamination") || finishLower.includes("glossy lamination") ? 10 : 0;
      const bindSource = `${bindingLower} ${finishLower}`;
      const bindAddon = bindSource.includes("perfect") ? 50 : bindSource.includes("wiro") ? 35 : 0;

      rate =
        interpolateTierRate(
          [[5, 114.4], [10, 88], [25, 68], [50, 62], [100, 56], [500, 50], [1000, 45]],
          selectedUnits,
          sizeMult * pageMult * matMult,
        ) +
        lamAddon +
        bindAddon;
    } else {
      // Magazines & Booklets matched to Printo Booklets (8 pages 170GSM Staple Pin = ₹135 incl. GST -> ₹114.40 ex-GST @ 5 books)
      const sizeMult = sizeLower.includes("a4") ? 1.2 : sizeLower.includes("8 x 8") ? 1.15 : 1.0;
      let pageMult = 1.0;
      if (pagesLower.includes("48") || finishLower.includes("48")) pageMult = 3.9;
      else if (pagesLower.includes("32") || finishLower.includes("32")) pageMult = 2.6;
      else if (pagesLower.includes("24") || finishLower.includes("24")) pageMult = 2.15;
      else if (pagesLower.includes("16") || finishLower.includes("16")) pageMult = 1.65;
      else if (pagesLower.includes("12") || finishLower.includes("12")) pageMult = 1.32;

      const matMult = finishLower.includes("300gsm") ? 1.15 : 1.0;
      const lamAddon =
        finishLower.includes("matte lamination") || finishLower.includes("glossy lamination") ? 10 : 0;
      const bindSource = `${bindingLower} ${finishLower}`;
      const bindAddon = bindSource.includes("wiro") ? 45 : bindSource.includes("perfect") ? 35 : 0;

      rate =
        interpolateTierRate(
          [[5, 114.4], [10, 88], [25, 68], [50, 56], [100, 48], [500, 38], [1000, 32]],
          selectedUnits,
          sizeMult * pageMult * matMult,
        ) +
        lamAddon +
        bindAddon;
    }

    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Certificates, Tent Cards, Danglers & Posters (Matched to Printo catalog)
  if (productSlug === "certificates" || productSlug === "tent-cards" || productSlug === "danglers" || productSlug === "posters") {
    let rate = 31;
    const s = selectedSize.toLowerCase();
    const f = selectedFinish.toLowerCase();

    if (productSlug === "certificates") {
      rate = interpolateTierRate(
        [[2, 50], [5, 42], [10, 35], [25, 30], [50, 25], [100, 20], [200, 17], [250, 15], [500, 14.5], [1000, 14]],
        selectedUnits,
      );
    } else if (productSlug === "posters") {
      // Printo Posters: A4 170GSM = ₹44 ex-GST (₹51.92 incl. GST) | A3 = ₹65 | 12x18 = ₹80 | 18x24 = ₹150
      const basePoster = s.includes("18 x 24")
        ? 150
        : s.includes("12 x 18")
          ? 80
          : s.includes("a3")
            ? 65
            : 44;
      let finishAddon = 0;
      if (f.includes("sunboard") || f.includes("5mm")) finishAddon = s.includes("a4") ? 450 : 591;
      else if (f.includes("non-tearable")) finishAddon = s.includes("a4") ? 240 : 334;
      else if (f.includes("photo")) finishAddon = s.includes("a4") ? 125 : 185;
      else if (f.includes("300gsm") || f.includes("lamination")) finishAddon = 15;
      rate = interpolateTierRate(
        [[1, 1.0], [5, 0.90], [10, 0.82], [25, 0.72], [50, 0.60], [200, 0.52], [500, 0.45], [1000, 0.40]],
        selectedUnits,
        basePoster + finishAddon,
      );
    } else if (productSlug === "tent-cards") {
      // Printo Table Top Tent Cards: A5 ₹31 ex-GST (₹36.58 incl. GST) | A6 ₹24 | A4 ₹48 | Lamination +₹6
      const baseTent = s.includes("a4") ? 48 : s.includes("a6") ? 24 : 31;
      const hasLam = f.includes("lamination") && !f.includes("no lamination");
      const starter = baseTent + (hasLam ? 6 : 0);
      rate = interpolateTierRate(
        [[10, 1.0], [20, 0.90], [50, 0.77], [100, 0.68], [200, 0.58], [500, 0.48], [1000, 0.42]],
        selectedUnits,
        starter,
      );
    } else {
      // Danglers (Printo: Rectangle A5 ₹22 S/S -> ₹25.96 | Square 8.25" ₹32 | Circle 8" ₹38 | Double-Sided +₹6/pc | Bulk 500 = ₹19 S/S -> ₹22.42)
      const baseDangler = s.includes("custom")
        ? 44
        : s.includes("circle") || s.includes("round")
          ? 38
          : s.includes("square")
            ? 32
            : 22;
      const sideAddon = isDoubleSided ? 6 : 0;
      const hasLam = f.includes("lamination") && !f.includes("no lamination");
      const starter = baseDangler + sideAddon + (hasLam ? 4 : 0);
      rate = interpolateTierRate(
        [[5, 1.0], [10, 0.96], [25, 0.93], [50, 0.91], [100, 0.89], [200, 0.88], [500, 0.86], [1000, 0.82]],
        selectedUnits,
        starter,
      );
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Roll-Up Standees (Printo roll-up-standees: ₹1,980.04 incl. GST -> ₹1,678 ex-GST)
  if (productSlug === "rollup-standees" || productSlug === "luxury-rollup-standees") {
    let starter = productSlug === "luxury-rollup-standees" ? 2150 : 1678;
    if (productSlug === "rollup-standees" && selectedSize.includes("5 x 2")) {
      starter = 1450;
    } else if (productSlug === "luxury-rollup-standees" && selectedSize.includes("6.5 x 3.2")) {
      starter = 2550;
    }
    if (selectedFinish.toLowerCase().includes("pet")) {
      starter += 200;
    }
    const rate = interpolateTierRate(
      [[1, 1.0], [10, 0.94], [50, 0.88], [100, 0.84], [500, 0.78], [1000, 0.74]],
      selectedUnits,
      starter,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Invitations (Printo: A5 Flat ₹36.58 -> ₹31 | A6 ₹27.14 -> ₹23 | DL ₹29.50 -> ₹25 | Rounded ₹42.48 -> ₹36 | Bracket ₹44.84 -> ₹38 | Folded ₹53.10 -> ₹45 | Scallop ₹55.46 -> ₹47 | Foil ₹89.68 -> ₹76)
  if (productSlug === "invitations") {
    const s = selectedSize.toLowerCase();
    const f = selectedFinish.toLowerCase();
    const shape = (input.selectedBinding || "").toLowerCase();
    const env = (input.selectedPages || "").toLowerCase();

    let starter = s.includes("a6") ? 23 : s.includes("dl") ? 25 : s.includes("square") ? 34 : 31;
    if (s.includes("folded") || shape.includes("folded")) {
      starter = Math.max(starter + 14, 45);
    } else if (shape.includes("scallop")) {
      starter += 16;
    } else if (shape.includes("bracket")) {
      starter += 7;
    } else if (shape.includes("rounded")) {
      starter += 5;
    }

    if (f.includes("foil") || f.includes("spot uv")) starter += 45;
    else if (f.includes("metallic") || f.includes("shimmer") || f.includes("pearl")) starter += 12;
    else if (f.includes("textured") || f.includes("linen")) starter += 8;

    if (env.includes("printed")) starter += 12;

    const rate = interpolateTierRate(
      [[10, 1.0], [20, 1.0], [25, 0.85], [50, 0.55], [100, 0.36], [200, 0.27], [500, 0.21], [1000, 0.18]],
      selectedUnits,
      starter,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Table Top Calendar 3" x 6" (Separate product: 1->99, 10->75, 25->60, 50->49, 100->39, 500->30, 1000->27)
  if (productSlug === "table-top-calendar-3x6") {
    const rate = interpolateTierRate(
      [[1, 99], [10, 75], [25, 60], [50, 49], [100, 39], [200, 36], [300, 34], [400, 32], [500, 30], [600, 28.5], [1000, 27]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // A5 Desk Calendars (Standard 300GSM ₹325->₹299->₹275->₹249 | Gold Premium Needle Texture ₹399->₹375->₹349->₹325)
  if (productSlug === "table-calendars") {
    const sizeLower = selectedSize.toLowerCase();
    const finishLower = selectedFinish.toLowerCase();
    const isGoldPremium = sizeLower.includes("gold") || finishLower.includes("gold") || finishLower.includes("needle");
    const isBulk12 = sizeLower.includes("12 page");
    const rate = stepTierRate(
      isBulk12
        ? [[1, 338.14], [5, 295.76], [10, 250], [50, 165], [100, 155], [500, 135], [1000, 125]]
        : isGoldPremium
          ? [[1, 338.14], [5, 317.80], [10, 295.76], [25, 275.42], [100, 250], [500, 220], [1000, 200]]
          : [[1, 275.42], [5, 253.39], [10, 233.05], [25, 211.02], [100, 195], [500, 175], [1000, 155]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Personalised A3 Wiro Wall Calendar (300GSM ₹499..₹399 | Needle Texture ₹549..₹449)
  if (productSlug === "a3-wall-calendar") {
    const isNeedle = selectedFinish.toLowerCase().includes("needle");
    const rate = stepTierRate(
      isNeedle
        ? [[1, 465.25], [5, 444.92], [10, 422.88], [25, 402.54], [50, 380.51], [200, 360], [500, 340], [1000, 320]]
        : [[1, 422.88], [5, 402.54], [10, 380.51], [25, 360.17], [50, 338.14], [200, 320], [500, 300], [1000, 280]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Wall Calendars (MOQ 50; step-tier slab rate stays constant until next circle: 50->99, 100->499, 500->999, 1000+):
  if (productSlug === "wall-calendars") {
    const sizeLower = selectedSize.toLowerCase();
    let anchors: Array<[number, number]>;
    if (sizeLower.includes("12 page") || sizeLower.includes("12-page")) {
      anchors = [[50, 145], [100, 128], [500, 100], [1000, 90]];
    } else if (sizeLower.includes("6 page") || sizeLower.includes("6-page")) {
      anchors = [[50, 88], [100, 76], [500, 60], [1000, 50]];
    } else if (sizeLower.includes("28")) {
      anchors = [[50, 49], [100, 45], [500, 40], [1000, 35]];
    } else {
      anchors = [[50, 40], [100, 35], [500, 30], [1000, 23]];
    }
    const rate = stepTierRate(anchors, selectedUnits);
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Diaries (Corporate Softcover Wiro: 1->₹476, 5->₹2,301, 10/15->₹454.30/pc | Bulk Hardbound 100p: 50->₹175, 100->₹150 + GST)
  if (productSlug === "diaries-planners") {
    const isHardbound = selectedSize.toLowerCase().includes("hardbound");
    const rate = isHardbound
      ? interpolateTierRate([[50, 175], [100, 150], [500, 138], [1000, 128]], selectedUnits)
      : stepTierRate([[1, 403], [5, 390], [10, 385], [50, 365], [100, 345], [500, 320], [1000, 300]], selectedUnits);
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Pen Metallic (50->35, 100->32, 200->30, 300->29, 500->28, 600->26, 1000->25 + GST)
  if (productSlug === "pen-printing") {
    const rate = interpolateTierRate(
      [[50, 35], [100, 32], [200, 30], [300, 29], [500, 28], [600, 26], [1000, 25]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // T-Shirts (Printo custom-t-shirts: ₹499 incl. GST -> ₹422.88 ex-GST @ 1 pc, drops cleanly to 1,000)
  if (productSlug === "tshirt-printing") {
    const s = selectedSize.toLowerCase();
    const starter = s.includes("polo") ? 508 : s.includes("dry-fit") ? 450 : 422.88;
    const rate = interpolateTierRate(
      [[1, 1.0], [5, 0.9], [10, 0.8], [25, 0.72], [50, 0.65], [200, 0.60], [500, 0.55], [1000, 0.50]],
      selectedUnits,
      starter,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Caps (Printo premium-cotton-caps: ₹307.65 incl. GST -> ₹260.72 ex-GST @ 1 pc, drops cleanly to 1,000)
  if (productSlug === "cap-printing") {
    const rate = interpolateTierRate(
      [[1, 260.72], [5, 235], [10, 215], [25, 195], [50, 175], [100, 155], [500, 140], [1000, 128]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Mouse Pads (Printo custom-mousepads: ₹266.68 incl. GST -> ₹226 ex-GST @ 1 pc)
  if (productSlug === "mouse-pad-print") {
    let addon = 0;
    if (selectedSize.toLowerCase().includes("large")) addon += 60;
    if (selectedFinish.toLowerCase().includes("stitched")) addon += 25;
    const rate =
      interpolateTierRate(
        [[1, 226], [5, 160], [25, 125], [50, 110], [100, 95], [500, 85], [1000, 75]],
        selectedUnits,
      ) + addon;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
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

  // Smooth volume scaling for remaining products (satin-keychains, name-badges, pillow-print, wall-posters, etc.)
  if (productSlug === "satin-keychains") {
    const rate = interpolateTierRate(
      [[10, 45], [20, 40], [50, 36], [100, 32], [200, 28], [500, 25], [1000, 22]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  if (productSlug === "name-badges") {
    const rate = interpolateTierRate(
      [[5, 120], [10, 110], [20, 105], [50, 95], [100, 85], [200, 75], [500, 65], [1000, 55]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  if (productSlug === "pillow-print") {
    const rate = interpolateTierRate(
      [[1, 350], [10, 320], [20, 295], [50, 270], [100, 240], [500, 210], [1000, 195]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  if (productSlug === "wall-posters") {
    const rate = interpolateTierRate(
      [[2, 120], [10, 98], [20, 85], [50, 72], [100, 60], [200, 50], [500, 42], [1000, 35]],
      selectedUnits,
    );
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Fallback to basePrice * units with gentle volume scaling for any remaining products (e.g. promo-table-stands)
  const fallbackUnitPrice = input.basePrice && input.basePrice > 0 ? input.basePrice : 100;
  const scaledFallbackRate = interpolateTierRate(
    [[1, 1.0], [5, 0.96], [10, 0.92], [50, 0.86], [100, 0.82], [500, 0.76], [1000, 0.72]],
    selectedUnits,
    fallbackUnitPrice,
  );
  const subtotal = Math.round(scaledFallbackRate * Math.max(1, selectedUnits) * quantity * 100) / 100;
  const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
  return {
    unitPrice: scaledFallbackRate,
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
  "sunboard-prints",
  "2d-boards",
]);

export function productSupportsBothSides(slug: string): boolean {
  return (
    slug === "visiting-cards" ||
    slug === "rounded-visiting-cards" ||
    slug === "premium-visiting-cards" ||
    slug === "brochures" ||
    slug === "pamphlets" ||
    slug === "danglers"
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

  // Probe whether this slug has built-in catalog pricing vs generic basePrice fallback
  const probeAt1 = computeBaseConfiguratorPrice({
    productSlug: product.slug,
    selectedSize: sizes[0] || "Standard",
    selectedFinish: finishes[0] || "Standard",
    selectedUnits: 1,
    quantity: 1,
    basePrice: 12345,
  });
  const probeAt100 = computeBaseConfiguratorPrice({
    productSlug: product.slug,
    selectedSize: sizes[0] || "Standard",
    selectedFinish: finishes[0] || "Standard",
    selectedUnits: 100,
    quantity: 1,
    basePrice: 12345,
  });
  const usesGenericFallback =
    probeAt1.unitPrice === 12345 && probeAt100.unitPrice === Math.round(12345 * 0.82 * 100) / 100;

  for (const size of sizes) {
    for (const finish of finishes) {
      for (const side of sides) {
        const tierRates: Record<string, number> = {};
        for (const q of quantities) {
          if (usesGenericFallback) {
            tierRates[String(q)] = Number.isFinite(product.basePrice) && product.basePrice >= 0 ? product.basePrice : 0;
          } else {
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
