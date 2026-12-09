import { rateCardData, RateItem } from "@/data/rate-card";

export const STANDARD_BANGALORE_DELIVERY = 125;

export const VISITING_CARDS_BANGALORE_DELIVERY: Record<number, number> = {
  100: 50,
  200: 90,
  300: 135,
  400: 170,
  500: 200,
  1000: 250,
  1500: 300,
  2000: 350,
};

export function getVisitingCardsDeliveryCharge(units: number): number {
  if (VISITING_CARDS_BANGALORE_DELIVERY[units] !== undefined) {
    return VISITING_CARDS_BANGALORE_DELIVERY[units];
  }
  if (units >= 2000) return 350;
  if (units >= 1500) return 300;
  if (units >= 1000) return 250;
  if (units >= 500) return 200;
  if (units >= 400) return 170;
  if (units >= 300) return 135;
  if (units >= 200) return 90;
  return 50;
}

export function getStandardDeliveryCharge(productSlug: string, selectedUnits: number): number {
  const isVisitingCard =
    productSlug === "visiting-cards" ||
    productSlug === "rounded-visiting-cards" ||
    productSlug === "premium-visiting-cards";
  if (isVisitingCard) {
    return getVisitingCardsDeliveryCharge(selectedUnits);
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
      input.deliveryMode === "pickup" ? 0 : getVisitingCardsDeliveryCharge(selectedUnits) * Math.max(1, quantity);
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

  // Stickers & Labels (1"x1" to 6"x6" & Barcode / MRP labels)
  if (
    productSlug === "normal-stickers" ||
    productSlug === "barcode-stickers" ||
    productSlug === "mrp-labels" ||
    productSlug === "non-tearable-stickers-pvc" ||
    productSlug === "gold-stickers" ||
    productSlug === "silver-stickers" ||
    productSlug === "transparent-stickers"
  ) {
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
      finishLower.includes("non-tearable") ||
      finishLower.includes("clear");

    let basePerLabel = 1.75;
    if (selectedSize.includes('6"')) basePerLabel = 16;
    else if (selectedSize.includes('5"')) basePerLabel = 12;
    else if (selectedSize.includes('4"')) basePerLabel = 8;
    else if (selectedSize.includes('2" x 3"')) basePerLabel = 4;
    else if (selectedSize.includes('2" x 2"')) basePerLabel = 3;
    else if (selectedSize.includes('1.5"')) basePerLabel = 2.25;
    else if (selectedSize.includes("50 x 30")) basePerLabel = 2.0;
    else basePerLabel = 1.75; // 1"x1", 50x25mm, 40x20mm, 38x25mm

    const materialMultiplier = isMetallic ? 1.7 : isNonTearable ? 1.45 : 1.0;
    const volumeDiscount =
      selectedUnits >= 2000 ? 0.65 : selectedUnits >= 1000 ? 0.75 : selectedUnits >= 500 ? 0.85 : 1.0;

    const rate = Math.round(basePerLabel * materialMultiplier * volumeDiscount * 100) / 100;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // ID Cards (PVC) — separated pricing
  if (productSlug === "id-cards-pvc") {
    const rate = isDoubleSided || selectedFinish.toLowerCase().includes("double") ? 100 : 60;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // ID Card Holders — separated pricing (minimum 10)
  if (productSlug === "id-card-holders") {
    const rate = selectedFinish.toLowerCase().includes("rigid") ? 15 : 10;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Lanyard Tags (20mm / 16mm / 10mm) — 50 pcs minimum
  if (
    productSlug === "lanyards" ||
    productSlug === "id-cards-lanyards" ||
    productSlug === "lanyard-tags"
  ) {
    let rate = 45;
    const width = selectedSize || selectedFinish;
    if (width.includes("20mm")) {
      if (selectedUnits >= 1000) rate = 26;
      else if (selectedUnits >= 500) rate = 30;
      else if (selectedUnits >= 100) rate = 45;
      else rate = 60;
    } else if (width.includes("16mm")) {
      if (selectedUnits >= 1000) rate = 21;
      else if (selectedUnits >= 500) rate = 24;
      else if (selectedUnits >= 100) rate = 35;
      else rate = 50;
    } else if (width.includes("10mm")) {
      if (selectedUnits >= 1000) rate = 18;
      else if (selectedUnits >= 500) rate = 20;
      else if (selectedUnits >= 100) rate = 30;
      else rate = 40;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Button Badges
  if (productSlug === "button-badges" || productSlug === "round-pin-badges") {
    let rate = 12;
    const size = selectedSize || selectedFinish;
    if (size.includes("55mm")) {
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
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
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

  // Banners, Large-Format Vinyl, Frosted Film, One-Way Vision, Sunboard, Sunpack & Signages
  if (
    productSlug === "banners-vinyl-stickers" ||
    productSlug === "flex-banners" ||
    productSlug === "vinyl-stickers-large"
  ) {
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const totalSqFt = areaSqFt * selectedUnits * quantity;
    let ratePerSqFt = 50;
    if (selectedFinish.includes("Normal Flex")) {
      if (totalSqFt >= 100) ratePerSqFt = 20;
      else if (totalSqFt >= 50) ratePerSqFt = 30;
      else ratePerSqFt = 50;
    } else if (selectedFinish.includes("Star Flex")) {
      if (totalSqFt >= 100) ratePerSqFt = 40;
      else if (totalSqFt >= 50) ratePerSqFt = 50;
      else ratePerSqFt = 60;
    } else if (selectedFinish.includes("Vinyl")) {
      if (totalSqFt >= 100) ratePerSqFt = 110;
      else if (totalSqFt >= 50) ratePerSqFt = 120;
      else ratePerSqFt = 130;
    }
    const unitPrice = Math.round(ratePerSqFt * areaSqFt * 100) / 100;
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

  // Sunboard 3mm / 5mm Rigid Boards
  if (productSlug === "sunboard-prints") {
    const areaSqFt = parseSqFtFromSize(selectedSize);
    const totalSqFt = areaSqFt * selectedUnits * quantity;
    const finishLower = selectedFinish.toLowerCase();
    let ratePerSqFt = 85;
    if (finishLower.includes("studs")) ratePerSqFt = 165;
    else if (finishLower.includes("5mm")) ratePerSqFt = 125;
    else ratePerSqFt = 85;

    if (totalSqFt >= 100) ratePerSqFt = Math.round(ratePerSqFt * 0.82);
    else if (totalSqFt >= 50) ratePerSqFt = Math.round(ratePerSqFt * 0.9);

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

  // Easel Stands, Canopy Tents, Engraving, 2D & 3D LED Signage
  if (productSlug === "easel-stands") {
    const f = selectedFinish.toLowerCase();
    const rate = f.includes("combo") ? 1250 : f.includes("metal") ? 850 : 650;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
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

  // Bill Books, Receipt Books, Vouchers, Delivery Challans & Registers
  if (
    productSlug === "single-color-bill-books" ||
    productSlug === "bill-books" ||
    productSlug === "voucher-books" ||
    productSlug === "delivery-challan-books" ||
    productSlug === "register-books"
  ) {
    let rate = 200;
    if (selectedSize.includes("A4")) rate = 350;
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
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Photo Frames
  if (productSlug === "photo-print-with-frame" || productSlug === "photo-frames") {
    let rate = 250;
    const sz = selectedSize.toLowerCase();
    if (sz.includes("4 x 4")) rate = 220;
    else if (sz.includes("4 x 6") || sz.includes("6 x 4")) rate = 250;
    else if (sz.includes("5 x 7")) rate = 300;
    else if (sz.includes("a4") || sz.includes("8 x 12")) rate = 450;
    else if (sz.includes("6 x 8")) rate = 350;
    else if (sz.includes("10 x 8")) rate = 650;
    else if (sz.includes("12 x 18")) rate = 950;
    else if (sz.includes("20 x 30")) rate = 1800;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Mugs & Magic Mugs
  if (productSlug === "ceramic-magic-mugs" || productSlug === "ceramic-mug-print") {
    let rate = 250;
    const f = selectedFinish.toLowerCase();
    const isMagic = f.includes("magic");
    const isTwoTone = f.includes("two-tone") || f.includes("inside");
    if (isMagic) {
      rate = selectedUnits >= 50 ? 260 : selectedUnits >= 10 ? 320 : 380;
    } else if (isTwoTone) {
      rate = selectedUnits >= 50 ? 200 : selectedUnits >= 10 ? 240 : 280;
    } else {
      rate = selectedUnits >= 50 ? 180 : selectedUnits >= 10 ? 210 : 250;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Stamps & Seals (Rubber Stamps & Self-Inking Seals)
  if (productSlug === "seals-stamps" || productSlug === "rubber-stamps" || productSlug === "self-inking-seals") {
    let rate = productSlug === "self-inking-seals" ? 260 : 120;
    const f = selectedFinish.toLowerCase();
    const s = selectedSize.toLowerCase();
    if (s.includes("18x55")) rate = 260;
    else if (s.includes("30x30")) rate = 380;
    else if (s.includes("22x67")) rate = 420;
    else if (s.includes("42x42")) rate = 500;
    else if (s.includes("43x80")) rate = 650;
    else if (f.includes("round") || s.includes("round")) rate = productSlug === "self-inking-seals" ? 380 : 200;
    else if (f.includes("address") || s.includes("address")) rate = 250;
    else if (f.includes("small") || s.includes("small")) rate = 450;
    else if (f.includes("medium") || s.includes("medium")) rate = 650;
    else if (f.includes("large") || s.includes("large")) rate = 750;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Envelopes (9"x4", 9.5"x4.5", 5"x7", A4 / 10"x12") & Presentation Envelopes
  if (productSlug === "envelopes" || productSlug === "presentation-envelopes") {
    let rate = 12;
    const f = selectedFinish.toLowerCase();
    const premiumAdd = f.includes("textured") || f.includes("window") || f.includes("120gsm") ? 2 : 0;
    if (productSlug === "presentation-envelopes") {
      rate = selectedUnits >= 500 ? 10 : selectedUnits >= 200 ? 12 : selectedUnits >= 100 ? 14 : 16;
    } else if (selectedSize.includes("A4") || selectedSize.includes('10" x 12"')) {
      rate = selectedUnits >= 1000 ? 11 : selectedUnits >= 500 ? 14 : selectedUnits >= 250 ? 16 : selectedUnits >= 100 ? 20 : selectedUnits >= 50 ? 22 : 25;
    } else if (selectedSize.includes('5" x 7"')) {
      rate = selectedUnits >= 1000 ? 8.5 : selectedUnits >= 500 ? 10 : selectedUnits >= 250 ? 11.5 : selectedUnits >= 100 ? 14 : 16;
    } else {
      // 9" x 4" & 9.5" x 4.5" Commercial (rate card: 100: 12, 500: 9, 1000: 7.5; Printo 25-50 MOQ: 14-16)
      rate = selectedUnits >= 1000 ? 7.5 : selectedUnits >= 500 ? 9 : selectedUnits >= 250 ? 10 : selectedUnits >= 100 ? 12 : selectedUnits >= 50 ? 14 : 16;
    }
    rate += premiumAdd;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Letterheads (100GSM Bond - rate card: 100: 8.5, 500: 8, 1000: 3.5)
  if (productSlug === "letterheads") {
    const rate = selectedUnits >= 1000 ? 3.5 : selectedUnits >= 500 ? 8 : selectedUnits >= 250 ? 8.25 : 8.5;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Pamphlets / Flyers (A5 / A4 / DL · 100GSM / 130GSM / 170GSM · S/S & D/S)
  if (productSlug === "pamphlets") {
    const isA5 = selectedSize.includes("A5") || selectedSize.includes("DL");
    const isHeavy = selectedFinish.includes("170GSM");
    let rate = isA5 ? 4 : 6;
    if (selectedUnits >= 5000) rate = isA5 ? 1.4 : 2.5;
    else if (selectedUnits >= 2000) rate = isA5 ? 1.75 : 3.2;
    else if (selectedUnits >= 1000) rate = isA5 ? 2.2 : 3.5;
    else if (selectedUnits >= 500) rate = isA5 ? 3.0 : 4.5;
    if (isDoubleSided && selectedUnits < 1000) rate += 0.75;
    if (isHeavy) rate += 0.5;
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Brochures, Magazines & Product Catalogues (4 / 8 / 12+ pages, A5 / A4 / A3)
  if (productSlug === "brochures" || productSlug === "magazines" || productSlug === "product-catalogue") {
    const finishLower = selectedFinish.toLowerCase();
    let rate = 18;
    if (finishLower.includes("32 pages")) rate = 68;
    else if (finishLower.includes("24 pages")) rate = 56;
    else if (finishLower.includes("16 pages")) rate = 44;
    else if (finishLower.includes("12 pages")) rate = 34;
    else if (finishLower.includes("8 pages")) rate = 24;
    else if (finishLower.includes("4 pages")) rate = 14;
    else if (productSlug === "product-catalogue") rate = 65;
    else rate = 12; // Bi-fold / Tri-fold 250GSM

    if (selectedSize.includes("A5")) rate = Math.round(rate * 0.8);
    else if (selectedSize.includes("A3")) rate = Math.round(rate * 1.25);

    if (selectedUnits >= 4000) rate = Math.max(5, Math.round(rate * 0.65 * 10) / 10);
    else if (selectedUnits >= 2000) rate = Math.max(6, Math.round(rate * 0.75 * 10) / 10);
    else if (selectedUnits >= 1000) rate = Math.max(7, Math.round(rate * 0.85 * 10) / 10);
    else if (selectedUnits >= 500) rate = Math.max(8, Math.round(rate * 0.92 * 10) / 10);

    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: Math.round((subtotal + gstAmount) * 100) / 100 };
  }

  // Certificates, Tent Cards & Danglers (per unit tiers, not lot basePrice)
  if (productSlug === "certificates" || productSlug === "tent-cards" || productSlug === "danglers") {
    let rate = productSlug === "certificates" ? 30 : productSlug === "tent-cards" ? 28 : 22;
    if (selectedUnits >= 200) rate = Math.round(rate * 0.65);
    else if (selectedUnits >= 100) rate = Math.round(rate * 0.75);
    else if (selectedUnits >= 50) rate = Math.round(rate * 0.85);
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Roll-Up Standees & Luxury Roll-Up Standees
  if (productSlug === "rollup-standees" || productSlug === "luxury-rollup-standees") {
    let rate = productSlug === "luxury-rollup-standees" ? 1850 : 1250;
    if (productSlug === "rollup-standees" && selectedSize.includes("5 x 2")) {
      rate = 1100;
    } else if (productSlug === "luxury-rollup-standees" && selectedSize.includes("6.5 x 3.2")) {
      rate = 2250;
    }
    if (selectedFinish.toLowerCase().includes("pet")) {
      rate += 200;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Invitations
  if (productSlug === "invitations") {
    let rate = 8;
    if (selectedUnits >= 500) rate = 5;
    else if (selectedUnits >= 200) rate = 6;
    else if (selectedUnits >= 100) rate = 7;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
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

  // Diaries & Planners
  if (productSlug === "diaries-planners") {
    const base = input.basePrice && input.basePrice > 0 ? input.basePrice : 280;
    let rate = base;
    if (selectedUnits >= 100) rate = Math.round(base * 0.85);
    else if (selectedUnits >= 50) rate = Math.round(base * 0.9);
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // T-Shirts & Dry-Fit / Polo Apparel
  if (productSlug === "tshirt-printing") {
    const s = selectedSize.toLowerCase();
    let rate = s.includes("polo") ? 350 : s.includes("dry-fit") ? 280 : 250;
    if (selectedUnits >= 50) rate = Math.round(rate * 0.85);
    else if (selectedUnits >= 25) rate = Math.round(rate * 0.92);
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Mouse Pads (1+ MOQ aligned with Printo ₹266 incl. GST / ₹225 ex-GST -> ₹95–₹150 bulk)
  if (productSlug === "mouse-pad-print") {
    let rate = selectedUnits >= 100 ? 95 : selectedUnits >= 50 ? 110 : selectedUnits >= 25 ? 125 : selectedUnits >= 5 ? 150 : 225;
    if (selectedSize.toLowerCase().includes("large")) rate += 60;
    if (selectedFinish.toLowerCase().includes("stitched")) rate += 25;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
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
