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
  compareAtUnitPrice?: number;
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
        if (selectedUnits >= 1000) rate = isDoubleSided ? 4.5 : 3.5;
        else if (selectedUnits >= 500) rate = isDoubleSided ? 4.75 : 3.75;
        else rate = isDoubleSided ? 5.0 : 4.0;

        if (selectedUnits >= 200 && selectedUnits <= 500) {
          compareAtUnitPrice = isDoubleSided ? 5.5 : 4.5;
        }
      } else {
        // Texture boards: Needle, Linen White, Linen Cream, Linenweave / Canvas
        if (selectedUnits >= 1000) rate = isDoubleSided ? 3.5 : 2.5;
        else if (selectedUnits >= 500) rate = isDoubleSided ? 3.75 : 3.0;
        else rate = isDoubleSided ? 4.0 : 3.5;

        if (selectedUnits >= 200 && selectedUnits <= 500) {
          compareAtUnitPrice = isDoubleSided ? 4.5 : 4.0;
        }
      }
    } else if (productSlug === "rounded-visiting-cards") {
      const lamAddon = isLaminated ? 0.5 : 0;
      if (selectedUnits >= 1000) {
        rate = (isDoubleSided ? 3.5 : 2.5) + lamAddon;
      } else if (selectedUnits >= 500) {
        rate = (isDoubleSided ? 4.0 : 3.25) + lamAddon;
      } else {
        rate = (isDoubleSided ? 4.5 : 3.75) + lamAddon;
      }
    } else {
      // Standard / 350GSM visiting cards
      if (isLaminated) {
        if (selectedUnits >= 1000) rate = isDoubleSided ? 3.25 : 2.5;
        else if (selectedUnits >= 500) rate = isDoubleSided ? 4.0 : 3.5;
        else rate = isDoubleSided ? 4.5 : 4.0;
      } else {
        if (selectedUnits >= 1000) rate = isDoubleSided ? 2.75 : 2.0;
        else if (selectedUnits >= 500) rate = isDoubleSided ? 3.5 : 3.0;
        else rate = isDoubleSided ? 4.0 : 3.5;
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
      finishLower.includes("non-tearable");

    let basePerLabel = 2.0;
    if (selectedSize.includes('6"')) basePerLabel = 16;
    else if (selectedSize.includes('5"')) basePerLabel = 12;
    else if (selectedSize.includes('4"')) basePerLabel = 8;
    else if (selectedSize.includes('2" x 3"')) basePerLabel = 4;
    else if (selectedSize.includes('2" x 2"')) basePerLabel = 3;
    else if (selectedSize.includes('1.5"')) basePerLabel = 2.25;
    else basePerLabel = 1.75; // 1"x1", 50x25mm, 40x20mm, 38x25mm

    const materialMultiplier = isMetallic ? 1.55 : isNonTearable ? 1.35 : 1.0;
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

  // Stamps & Seals (Rubber Stamps & Self-Inking Seals)
  if (productSlug === "seals-stamps" || productSlug === "rubber-stamps" || productSlug === "self-inking-seals") {
    let rate = productSlug === "self-inking-seals" ? 280 : 120;
    const f = selectedFinish.toLowerCase();
    const s = selectedSize.toLowerCase();
    if (f.includes("round") || s.includes("round")) rate = productSlug === "self-inking-seals" ? 450 : 200;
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
    if (productSlug === "presentation-envelopes") {
      rate = selectedUnits >= 500 ? 10 : selectedUnits >= 200 ? 12 : selectedUnits >= 100 ? 14 : 16;
    } else if (selectedSize.includes("A4") || selectedSize.includes('10" x 12"')) {
      rate = selectedUnits >= 1000 ? 11 : selectedUnits >= 500 ? 14 : selectedUnits >= 250 ? 16 : 20;
    } else if (selectedSize.includes('5" x 7"')) {
      rate = selectedUnits >= 1000 ? 8.5 : selectedUnits >= 500 ? 10 : selectedUnits >= 250 ? 11.5 : 14;
    } else {
      // 9" x 4" & 9.5" x 4.5" Commercial (rate card: 100: 12, 500: 9, 1000: 7.5)
      rate = selectedUnits >= 1000 ? 7.5 : selectedUnits >= 500 ? 9 : selectedUnits >= 250 ? 10 : 12;
    }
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
