import { rateCardData, RateItem } from "@/data/rate-card";

export const STANDARD_BANGALORE_DELIVERY = 125;

export function getStandardDeliveryCharge(_productSlug?: string, _selectedUnits?: number): number {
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
  const deliveryCharge =
    raw.deliveryCharge !== undefined
      ? raw.deliveryCharge
      : input.deliveryMode === "bangalore"
        ? getStandardDeliveryCharge(input.productSlug, input.selectedUnits) * Math.max(1, input.quantity)
        : 0;
  return {
    ...raw,
    deliveryCharge,
    grandTotal: Math.round((raw.totalWithGst + deliveryCharge) * 100) / 100,
  };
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

  // ID Cards (Printo teslin-id-cards: Matte & Glossy finish; CR80 85 x 55 mm; 1 pc ₹156.94 incl. GST -> bulk ₹47.20 incl. GST)
  if (productSlug === "id-cards-pvc") {
    const f = selectedFinish.toLowerCase();
    const isDouble = isDoubleSided || f.includes("double") || f.includes("d/s");
    let rate = isDouble ? 148 : 133;
    if (selectedUnits >= 100) rate = isDouble ? 48 : 40;
    else if (selectedUnits >= 50) rate = isDouble ? 65 : 55;
    else if (selectedUnits >= 25) rate = isDouble ? 85 : 70;
    else if (selectedUnits >= 10) rate = isDouble ? 105 : 90;
    else if (selectedUnits >= 5) rate = isDouble ? 125 : 108;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // ID Card Holders (Printo variants, MOQ 5): Flexi ₹54, Clear Acrylic ₹81.42, Opaque Frame ₹96, Metallic ₹151, Leatherette ₹164 incl. GST
  if (productSlug === "id-card-holders") {
    const f = selectedFinish.toLowerCase();
    let rate = 45.76; // Basic Clear Flexi (₹54 incl. GST)
    if (f.includes("leatherette")) {
      rate = selectedUnits >= 100 ? 105 : selectedUnits >= 25 ? 120 : 138.98;
    } else if (f.includes("metallic")) {
      rate = selectedUnits >= 100 ? 95 : selectedUnits >= 25 ? 110 : 127.97;
    } else if (f.includes("opaque")) {
      rate = selectedUnits >= 100 ? 58 : selectedUnits >= 25 ? 68 : 81.36;
    } else if (f.includes("acrylic") || f.includes("rigid")) {
      rate = selectedUnits >= 100 ? 48 : selectedUnits >= 25 ? 58 : 69.0;
    } else {
      rate = selectedUnits >= 100 ? 32 : selectedUnits >= 25 ? 38 : 45.76;
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Lanyards (Printo satin 20mm full-color & 12mm cotton lanyards, MOQ 10)
  if (
    productSlug === "lanyards" ||
    productSlug === "id-cards-lanyards" ||
    productSlug === "lanyard-tags"
  ) {
    const sizeText = (selectedSize || selectedFinish).toLowerCase();
    let rate = 85;
    if (sizeText.includes("12mm") || sizeText.includes("cotton")) {
      if (selectedUnits >= 1000) rate = 18;
      else if (selectedUnits >= 500) rate = 20;
      else if (selectedUnits >= 250) rate = 22;
      else if (selectedUnits >= 100) rate = 25;
      else if (selectedUnits >= 50) rate = 28; // ₹33.04 incl. GST matching Printo Cotton Lanyard
      else if (selectedUnits >= 25) rate = 34;
      else rate = 42;
    } else if (sizeText.includes("16mm")) {
      if (selectedUnits >= 1000) rate = 21;
      else if (selectedUnits >= 500) rate = 24;
      else if (selectedUnits >= 250) rate = 28;
      else if (selectedUnits >= 100) rate = 35;
      else if (selectedUnits >= 50) rate = 45;
      else if (selectedUnits >= 25) rate = 58;
      else rate = 72;
    } else {
      // 20mm Satin Multicolor Full-Length Print (Printo 10 pcs ~₹100.30 incl. GST)
      if (selectedUnits >= 1000) rate = 26;
      else if (selectedUnits >= 500) rate = 30;
      else if (selectedUnits >= 250) rate = 36;
      else if (selectedUnits >= 100) rate = 45;
      else if (selectedUnits >= 50) rate = 55;
      else if (selectedUnits >= 25) rate = 68;
      else rate = 85;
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
    // Printo Flex / Custom Banner scale: 6 sqft (3x2ft) starts at ₹540.13 (₹637.35 incl. GST), Star/Non-Tearable ₹1,052 (₹1,241.36 incl. GST)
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

  // Sunboard 3mm / 5mm Rigid Boards (Printo sunboard-signs starter ₹219.48 incl. GST -> ₹186 ex-GST)
  if (productSlug === "sunboard-prints") {
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const totalSqFt = areaSqFt * selectedUnits * quantity;
    const finishLower = selectedFinish.toLowerCase();
    let ratePerSqFt = 186; // Starter 1 sq.ft / 1-unit Printo ₹186 -> ₹219.48 incl. GST
    if (finishLower.includes("studs")) ratePerSqFt = 260;
    else if (finishLower.includes("5mm")) ratePerSqFt = 225;
    else ratePerSqFt = 186;

    if (totalSqFt >= 100) ratePerSqFt = Math.round(ratePerSqFt * 0.72);
    else if (totalSqFt >= 50) ratePerSqFt = Math.round(ratePerSqFt * 0.82);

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

  // Easel Stands (starts at ₹1,000 incl. GST per piece)
  if (productSlug === "easel-stands") {
    const f = selectedFinish.toLowerCase();
    const rate = f.includes("combo") ? 1398.31 : f.includes("metal") ? 1016.95 : 847.46;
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

  // Bill Books (Printo bill-book-invoice: 1 book ₹405.92 incl. GST -> ₹344 ex-GST; drops cleanly at 10+ bulk lots)
  if (
    productSlug === "single-color-bill-books" ||
    productSlug === "bill-books" ||
    productSlug === "voucher-books" ||
    productSlug === "delivery-challan-books" ||
    productSlug === "register-books"
  ) {
    let rate = 200;
    if (productSlug === "bill-books" && selectedUnits < 10) {
      rate = selectedSize.includes("A4") ? 420 : selectedSize.includes("1/8") ? 290 : 344;
    } else if (selectedSize.includes("A4")) rate = 350;
    else if (selectedSize.includes("1/4")) rate = 260;
    else if (selectedSize.includes("A5")) rate = 200;
    else if (selectedSize.includes("1/8")) rate = 160;
    else if (selectedSize.includes("1/5th")) rate = 300;
    else if (selectedSize.includes("1/6th")) rate = 280;
    else if (selectedSize.includes("1/16th")) rate = 120;

    if (selectedFinish.includes("1+2")) rate += 60;
    else if (selectedFinish.toLowerCase().includes("single")) rate = Math.max(120, rate - 30);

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

  // Envelopes (90 GSM Smooth Paper: MOQ 20 @ ₹28.32 incl. GST -> ₹24 ex-GST; A6, #10, 5x7, A5, A4 sizes)
  if (productSlug === "envelopes" || productSlug === "presentation-envelopes") {
    let rate = 24;
    const f = selectedFinish.toLowerCase();
    const premiumAdd = f.includes("textured") || f.includes("window") || f.includes("120 gsm") || f.includes("120gsm") ? 2 : 0;
    if (productSlug === "presentation-envelopes") {
      rate = selectedUnits >= 500 ? 10 : selectedUnits >= 200 ? 12 : selectedUnits >= 100 ? 14 : 16;
    } else if (selectedSize.includes("A4") || selectedSize.includes('10" x 12"') || selectedSize.includes("9 x 12")) {
      rate = selectedUnits >= 1000 ? 11 : selectedUnits >= 500 ? 14 : selectedUnits >= 250 ? 16 : selectedUnits >= 100 ? 22 : selectedUnits >= 50 ? 28 : 34;
    } else if (selectedSize.includes("A5") || selectedSize.includes("5.8 x 8.3")) {
      rate = selectedUnits >= 1000 ? 9.5 : selectedUnits >= 500 ? 11.5 : selectedUnits >= 250 ? 13.5 : selectedUnits >= 100 ? 18 : selectedUnits >= 50 ? 22 : 26;
    } else if (selectedSize.includes('5" x 7"')) {
      rate = selectedUnits >= 1000 ? 8.5 : selectedUnits >= 500 ? 10 : selectedUnits >= 250 ? 11.5 : selectedUnits >= 100 ? 16 : selectedUnits >= 50 ? 20 : 24;
    } else {
      // #10 / 9"x4" & A6: MOQ 20 at ₹24 ex-GST = ₹28.32 incl. GST
      rate = selectedUnits >= 1000 ? 7.5 : selectedUnits >= 500 ? 9 : selectedUnits >= 250 ? 11 : selectedUnits >= 100 ? 14 : selectedUnits >= 50 ? 19 : 24;
    }
    rate += premiumAdd;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Letterheads (Printo a4-letterheads: 10 pcs @ ₹23.60 incl. GST -> ₹20 ex-GST = ₹236; bulk 100: ₹8.5, 500: ₹8, 1000: ₹3.5)
  if (productSlug === "letterheads") {
    const rate =
      selectedUnits >= 1000
        ? 3.5
        : selectedUnits >= 500
          ? 8
          : selectedUnits >= 250
            ? 8.25
            : selectedUnits >= 100
              ? 8.5
              : selectedUnits >= 50
                ? 12
                : selectedUnits >= 25
                  ? 15
                  : 20;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Pamphlets / Flyers (Printo flyers-and-leaflets: 25 pcs @ ₹9.03 incl. GST -> ₹7.65 ex-GST = ₹225.75; drops to ₹1.4–₹3.5 for bulk)
  if (productSlug === "pamphlets") {
    const isA5 = selectedSize.includes("A5") || selectedSize.includes("DL");
    const isHeavy = selectedFinish.includes("170GSM");
    let rate = 7.65;
    if (selectedUnits >= 5000) rate = isA5 ? 1.4 : 2.5;
    else if (selectedUnits >= 2000) rate = isA5 ? 1.75 : 3.2;
    else if (selectedUnits >= 1000) rate = isA5 ? 2.2 : 3.5;
    else if (selectedUnits >= 500) rate = isA5 ? 3.0 : 4.5;
    else if (selectedUnits >= 250) rate = isA5 ? 3.8 : 5.5;
    else if (selectedUnits >= 100) rate = isA5 ? 4.8 : 6.5;
    else if (selectedUnits >= 50) rate = isA5 ? 6.0 : 7.5;
    else rate = isA5 ? 7.65 : 9.0;
    if (isDoubleSided && selectedUnits < 1000 && selectedUnits >= 50) rate += 0.75;
    if (isHeavy) rate += 0.5;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Brochures, Magazines & Product Catalogues (Printo tri-fold-brochure 5 pcs @ ₹75.60 incl. GST -> ₹64.07 ex-GST; product-catalog 5 pcs @ ₹135 -> ₹114.40 ex-GST)
  if (productSlug === "brochures" || productSlug === "magazines" || productSlug === "product-catalogue") {
    const finishLower = selectedFinish.toLowerCase();
    let rate = 18;
    if (productSlug === "brochures" && selectedUnits < 100 && !finishLower.includes("pages")) {
      rate = selectedUnits >= 50 ? 22 : selectedUnits >= 25 ? 32 : selectedUnits >= 10 ? 48 : 64.07;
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

  // Certificates (2 pcs ₹120.36 -> ₹51/pc), Tent Cards (10 pcs ₹365.80 -> ₹31/pc), Danglers (5 pcs ₹182.90 -> ₹31/pc), Posters (2 pcs ₹103.84 -> ₹44/pc)
  if (productSlug === "certificates" || productSlug === "tent-cards" || productSlug === "danglers" || productSlug === "posters") {
    let rate = 31;
    if (productSlug === "certificates") {
      rate = selectedUnits >= 200 ? 20 : selectedUnits >= 100 ? 23 : selectedUnits >= 50 ? 26 : selectedUnits >= 10 ? 30 : selectedUnits >= 5 ? 40 : 51;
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

  // Table Calendars (A5 6-Page / 12-Page + 300GSM / Texture Board)
  if (productSlug === "table-calendars") {
    const finishLower = selectedFinish.toLowerCase();
    const isTexture = finishLower.includes("texture");
    const is12Page = selectedSize.includes("12-Page") || finishLower.includes("12-page");

    let rate = 350; // 300GSM ₹300 + ₹50 stand
    if (isTexture && is12Page) {
      rate = 700; // ₹500 + ₹200
    } else if (isTexture) {
      rate = 500; // Texture board 6-page
    } else if (is12Page) {
      rate = 500; // 300GSM 12-page + stand
    }

    if (selectedUnits >= 100) rate = Math.round(rate * 0.85);
    else if (selectedUnits >= 50) rate = Math.round(rate * 0.9);
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Wall Calendars (12x18 1-leaf ₹99, 18x24 1-leaf ₹149, 3x6 / Multi-leaf ₹199)
  if (productSlug === "wall-calendars") {
    const finishLower = selectedFinish.toLowerCase();
    const isTexture = finishLower.includes("texture");
    let rate = 99;
    if (selectedSize.includes('3" x 6"') || selectedSize.includes("Multi-Leaf") || selectedSize.includes("6 Sheets")) {
      rate = 199;
    } else if (selectedSize.includes('18" x 24"')) {
      rate = 149;
    } else {
      rate = 99;
    }
    if (isTexture) rate += 25;

    if (selectedUnits >= 100) rate = Math.round(rate * 0.85);
    else if (selectedUnits >= 50) rate = Math.round(rate * 0.9);
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Diaries & Planners (Printo corporate-hard-cover-wire-o-diaries: 1 pc ₹525.01 -> ₹444.92 ex-GST, drops for bulk)
  if (productSlug === "diaries-planners") {
    let rate = 444.92;
    if (selectedUnits >= 100) rate = 240;
    else if (selectedUnits >= 50) rate = 265;
    else if (selectedUnits >= 25) rate = 290;
    else if (selectedUnits >= 10) rate = 330;
    else if (selectedUnits >= 5) rate = 385;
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
