import { rateCardData, RateItem } from "@/data/rate-card";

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
  subtotal: number;
  gstAmount: number;
  totalWithGst: number;
  deliveryCharge: number;
  grandTotal: number;
  matchedRate?: RateItem;
} {
  const raw = computeBaseConfiguratorPrice(input);
  const deliveryCharge = raw.deliveryCharge ?? 0;
  return {
    ...raw,
    deliveryCharge,
    grandTotal: raw.grandTotal ?? raw.totalWithGst + deliveryCharge,
  };
}

function computeBaseConfiguratorPrice(input: ConfiguratorInput): {
  unitPrice: number;
  subtotal: number;
  gstAmount: number;
  totalWithGst: number;
  deliveryCharge?: number;
  grandTotal?: number;
  matchedRate?: RateItem;
} {
  const { productSlug, selectedSize, selectedFinish, selectedUnits, quantity } = input;
  const totalQty = selectedUnits * Math.max(1, quantity);
  const isDoubleSided =
    input.printSide === "Double-Sided (D/S)" ||
    selectedFinish.includes("D/S") ||
    selectedFinish.includes("Double") ||
    selectedSize.includes("Duplex");

  // Visiting Cards specific logic (Standard, Rounded, Premium + Lamination + Bangalore delivery charge)
  if (
    productSlug === "visiting-cards" ||
    productSlug === "rounded-visiting-cards" ||
    productSlug === "premium-visiting-cards"
  ) {
    const finishLower = selectedFinish.toLowerCase();
    const isLaminated =
      productSlug === "premium-visiting-cards" ||
      (finishLower.includes("lamination") && !finishLower.includes("no lamination") && !finishLower.includes("non-laminated"));
    const premiumAddon =
      productSlug === "premium-visiting-cards" ? 1.5 : productSlug === "rounded-visiting-cards" ? 0.2 : 0;

    let rate = 1.5;
    if (isLaminated && selectedUnits >= 1000) {
      rate = (isDoubleSided ? 2.0 : 1.5) + premiumAddon;
    } else if (selectedUnits >= 1000) {
      rate = (isDoubleSided ? 1.25 : 1.0) + premiumAddon;
    } else if (selectedUnits >= 600) {
      rate = (isDoubleSided ? 1.9 : 1.4) + (isLaminated ? 0.5 : 0) + premiumAddon;
    } else if (selectedUnits >= 200) {
      rate = (isDoubleSided ? 2.0 : 1.5) + (isLaminated ? 0.5 : 0) + premiumAddon;
    } else {
      rate = (isDoubleSided ? 3.0 : 2.0) + (isLaminated ? 0.5 : 0) + premiumAddon;
    }
    const subtotal = Math.round(rate * selectedUnits * quantity * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    const totalWithGst = Math.round((subtotal + gstAmount) * 100) / 100;
    const deliveryCharge =
      input.deliveryMode === "pickup" ? 0 : getVisitingCardsDeliveryCharge(selectedUnits) * Math.max(1, quantity);
    return {
      unitPrice: rate,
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

  // 13x19 Sticker Sheets
  if (
    productSlug === "13x19-sticker-sheets" ||
    productSlug === "normal-stickers" ||
    productSlug === "barcode-stickers" ||
    productSlug === "mrp-labels" ||
    productSlug === "non-tearable-stickers-pvc" ||
    productSlug === "gold-stickers" ||
    productSlug === "silver-stickers" ||
    productSlug === "transparent-stickers"
  ) {
    let rate = 30;
    const isNonTearableSticker = selectedFinish.toLowerCase().includes("non-tearable");
    const isRoundCut = selectedFinish.toLowerCase().includes("round");
    const isHalfCut = selectedFinish.toLowerCase().includes("half cut");

    if (isRoundCut) {
      rate = 50;
    } else if (isHalfCut) {
      rate = 20;
    } else if (isNonTearableSticker) {
      if (selectedUnits >= 21) rate = 30;
      else if (selectedUnits >= 2) rate = 40;
      else rate = 50;
    } else {
      // Normal sticker
      if (selectedUnits >= 21) rate = 20;
      else if (selectedUnits >= 2) rate = 30;
      else rate = 50;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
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

  // Banners & Vinyl Stickers
  if (
    productSlug === "banners-vinyl-stickers" ||
    productSlug === "flex-banners" ||
    productSlug === "vinyl-stickers-large"
  ) {
    let rate = 30;
    if (selectedFinish.includes("Normal Flex")) {
      if (selectedUnits >= 100) rate = 20;
      else if (selectedUnits >= 50) rate = 30;
      else rate = 50;
    } else if (selectedFinish.includes("Star Flex")) {
      if (selectedUnits >= 100) rate = 40;
      else if (selectedUnits >= 50) rate = 50;
      else rate = 60;
    } else if (selectedFinish.includes("Vinyl")) {
      if (selectedUnits >= 100) rate = 110;
      else if (selectedUnits >= 50) rate = 120;
      else rate = 130;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Single Color Bill Books
  if (
    productSlug === "single-color-bill-books" ||
    productSlug === "bill-books" ||
    productSlug === "voucher-books" ||
    productSlug === "delivery-challans" ||
    productSlug === "register-books"
  ) {
    let rate = 200;
    if (selectedSize.includes("A4")) rate = 350;
    else if (selectedSize.includes("A5")) rate = 200;
    else if (selectedSize.includes("1/5th")) rate = 300;
    else if (selectedSize.includes("1/6th")) rate = 280;
    else if (selectedSize.includes("1/16th")) rate = 120;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Photo Frames
  if (productSlug === "photo-print-with-frame" || productSlug === "photo-frames") {
    let rate = 250;
    if (selectedSize.includes("4 X 6")) rate = 250;
    else if (selectedSize.includes("5 X 7")) rate = 300;
    else if (selectedSize.includes("6 X 8")) rate = 350;
    else if (selectedSize.includes("10 X 8")) rate = 650;
    else if (selectedSize.includes("12 X 18")) rate = 1200;
    else if (selectedSize.includes("20 X 30")) rate = 2000;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Mugs & Magic Mugs
  if (productSlug === "ceramic-magic-mugs" || productSlug === "ceramic-mug-print") {
    let rate = 300;
    const isMagic = selectedFinish.toLowerCase().includes("magic");
    if (isMagic) {
      rate = selectedUnits >= 10 ? 350 : 550;
    } else {
      rate = selectedUnits >= 50 ? 200 : 300;
    }
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Seals & Stamps
  if (productSlug === "seals-stamps") {
    let rate = 200;
    if (selectedFinish.includes("Round")) rate = 200;
    else if (selectedFinish.includes("Address")) rate = 250;
    else if (selectedFinish.includes("Small")) rate = 450;
    else if (selectedFinish.includes("Medium")) rate = 650;
    else if (selectedFinish.includes("Large")) rate = 750;
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // Roll-Up Standees & Luxury Roll-Up Standees
  if (productSlug === "rollup-standees" || productSlug === "luxury-rollup-standees") {
    let rate = productSlug === "luxury-rollup-standees" ? 1850 : 1250;
    if (productSlug === "rollup-standees" && selectedSize.includes("5 x 2")) {
      rate = 1100;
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

  // Calendars & Diaries
  if (productSlug === "table-calendars" || productSlug === "wall-calendars" || productSlug === "diaries-planners") {
    const base = input.basePrice && input.basePrice > 0 ? input.basePrice : 150;
    let rate = base;
    if (selectedUnits >= 100) rate = Math.round(base * 0.85);
    else if (selectedUnits >= 50) rate = Math.round(base * 0.9);
    const subtotal = rate * selectedUnits * quantity;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    return { unitPrice: rate, subtotal, gstAmount, totalWithGst: subtotal + gstAmount };
  }

  // T-Shirts
  if (productSlug === "tshirt-printing") {
    let rate = selectedSize.toLowerCase().includes("polo") ? 350 : 250;
    if (selectedUnits >= 50) rate = Math.round(rate * 0.85);
    else if (selectedUnits >= 25) rate = Math.round(rate * 0.92);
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
