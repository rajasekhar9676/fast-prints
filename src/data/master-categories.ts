import type { Product } from "@/types/product";

export type MasterSubcategory = {
  id: string;
  name: string;
  description: string;
  href: string;
};

export type MasterMenuGroup = {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  productSlugs: string[];
};

export type MasterCategoryId =
  | "calendars-diaries"
  | "visiting-cards"
  | "office-stationery"
  | "flyers-brochures"
  | "stickers-labels"
  | "banners-signages"
  | "personalised-gifts";

export type MasterCategory = {
  id: MasterCategoryId;
  name: string;
  shortName: string;
  slug: string;
  tagline: string;
  description: string;
  badge: string;
  highlightBadge?: string;
  iconName:
    | "Calendar"
    | "CreditCard"
    | "Printer"
    | "FileText"
    | "Tag"
    | "Megaphone"
    | "Gift";
  heroImage: string;
  accentBadgeColor: string;
  gradient: string;
  subcategories: MasterSubcategory[];
  menuGroups: MasterMenuGroup[];
  matchingCategories: string[];
  productSlugs: string[];
};

/**
 * Top navigation & department hubs (related items merged cleanly so the bar stays compact):
 * 1. Calendars & Diaries (Sale of the Month — #1 priority)
 * 2. Visiting Cards
 * 3. Office, Bills & Stamps (Office Stationery + Bill Books & Registers + Stamps)
 * 4. Flyers & Brochures
 * 5. Stickers & Labels
 * 6. Banners & Signs (Banners & Standees + Boards & Signs)
 * 7. Personalised Gifts
 */
export const MASTER_CATEGORIES: MasterCategory[] = [
  {
    id: "calendars-diaries",
    name: "Calendars & Diaries",
    shortName: "Calendars & Diaries",
    slug: "calendars-diaries",
    tagline: "Sale of the Month · Custom 2027 Desk Calendars, Wall Calendars & Executive Corporate Diaries.",
    description:
      "Seasonal Sale of the Month at Fast Prints Bengaluru. Order custom branded desktop tent calendars, spiral hanging wall calendars, embossed PU leather executive diaries, and matching corporate pens with bulk GST pricing.",
    badge: "Sale of the Month · Seasonal Offer",
    highlightBadge: "Sale",
    iconName: "Calendar",
    heroImage: "/images/banners/hero-calendars-hd.jpg",
    accentBadgeColor: "bg-amber-500/20 text-amber-950 ring-amber-500/40",
    gradient: "from-amber-600 via-orange-600 to-stone-900",
    subcategories: [
      {
        id: "table-calendars",
        name: "Tabletop Desk Calendars",
        description: "Wiro-Bound Custom Branded Desk Tent Calendars",
        href: "/products/table-calendars",
      },
      {
        id: "wall-calendars",
        name: "Wall Calendars",
        description: "6-Sheet & 12-Sheet Custom Hanging Wall Calendars",
        href: "/products/wall-calendars",
      },
      {
        id: "diaries-planners",
        name: "Executive Diaries & Planners",
        description: "Embossed PU Leatherette Hardbound Corporate Diaries",
        href: "/products/diaries-planners",
      },
      {
        id: "corporate-pens",
        name: "Branded Corporate Pens",
        description: "Laser Engraved & Logo Printed Metal/Plastic Pens",
        href: "/products/pen-printing",
      },
    ],
    menuGroups: [
      {
        id: "calendars-group",
        title: "2027 Calendars (Sale of the Month)",
        href: "/products/table-calendars",
        productSlugs: ["table-calendars", "wall-calendars"],
      },
      {
        id: "diaries-group",
        title: "Executive Diaries & Combo Pens",
        href: "/products/diaries-planners",
        productSlugs: ["diaries-planners", "pen-printing"],
      },
    ],
    matchingCategories: ["calendars-diaries"],
    productSlugs: ["table-calendars", "wall-calendars", "diaries-planners", "pen-printing"],
  },
  {
    id: "visiting-cards",
    name: "Visiting Cards",
    shortName: "Visiting Cards",
    slug: "visiting-cards",
    tagline: "300GSM Visiting Cards, Optional Lamination, Rounded Corners & Textured Cardstocks.",
    description:
      "Shop Bangalore's bestselling 300GSM visiting cards from BTM 2nd Stage. Choose Non-Laminated or Matt/Gloss Laminated cards, Standard or Rounded Corners, plus Italian Linen, Pearl & Metallic texture cardstocks with Bangalore delivery.",
    badge: "Bestseller · Bangalore Delivery",
    iconName: "CreditCard",
    heroImage: "/images/products/visiting-cards-studio-pro.jpg",
    accentBadgeColor: "bg-brand-500/15 text-ink-950 ring-brand-500/30",
    gradient: "from-amber-600 via-yellow-600 to-stone-900",
    subcategories: [
      {
        id: "standard-visiting-cards",
        name: "300GSM Visiting Cards",
        description: "Single or Double Sided · Optional Lamination · Square or Rounded",
        href: "/products/visiting-cards",
      },
      {
        id: "texture-cards",
        name: "Texture Board Visiting Stock",
        description: "Linen, Needle, Kriss-Cross & Pearl Metallic Boards",
        href: "/products/texture-board-prints",
      },
      {
        id: "sheet-cards",
        name: "13x19 Thick Card Sheets",
        description: "Heavy 300–350GSM Digital Production Sheets",
        href: "/products/13x19-sheet-prints",
      },
    ],
    menuGroups: [
      {
        id: "visiting-cards-variants",
        title: "Visiting Cards & Cardstocks",
        href: "/products/visiting-cards",
        productSlugs: ["visiting-cards", "texture-board-prints", "13x19-sheet-prints"],
      },
    ],
    matchingCategories: ["visiting-cards", "business-cards", "business-essentials"],
    productSlugs: ["visiting-cards", "texture-board-prints", "13x19-sheet-prints"],
  },
  {
    id: "office-stationery",
    name: "Office, Bills & Stamps",
    shortName: "Office & Bills",
    slug: "office-stationery",
    tagline: "Office Stationery, Bill Books & Registers, ID Cards, Lanyards, Envelopes & Custom Stamps.",
    description:
      "All daily business stationery under one roof: 100GSM letterheads, commercial envelopes, PVC ID cards, 20mm lanyards, carbonless 1+1 and 1+2 bill books, voucher & challan books, hardbound registers, and self-inking rubber stamps.",
    badge: "Office · Bills · Stamps",
    iconName: "Printer",
    heroImage: "/images/products/letterhead-stationery-desk-pro.jpg",
    accentBadgeColor: "bg-blue-500/15 text-blue-800 ring-blue-500/30",
    gradient: "from-blue-600 via-indigo-600 to-slate-900",
    subcategories: [
      {
        id: "office-stationery-sub",
        name: "Office Stationery & IDs",
        description: "Letterheads, Envelopes, PVC ID Cards, 20mm Lanyards & Certificates",
        href: "/category/office-stationery",
      },
      {
        id: "bill-books-registers",
        name: "Bill Books & Registers",
        description: "Carbonless Bill Books, Vouchers, Delivery Challans & Registers",
        href: "/category/bill-books-registers",
      },
      {
        id: "stamps-seals",
        name: "Stamps & Seals",
        description: "Self-Inking Round Seals & Wooden Rubber Address Stamps",
        href: "/category/stamps",
      },
    ],
    menuGroups: [
      {
        id: "office-stationery-group",
        title: "02 · Office Stationery & IDs",
        href: "/category/office-stationery",
        productSlugs: [
          "letterheads",
          "envelopes",
          "presentation-envelopes",
          "id-cards-pvc",
          "lanyard-tags",
          "id-card-holders",
          "yoyo-badge-clips",
          "certificates",
          "13x19-sheet-prints",
          "lamination-13x19",
        ],
      },
      {
        id: "bill-books-group",
        title: "07 · Bill Books & Registers",
        href: "/category/bill-books-registers",
        productSlugs: [
          "bill-books",
          "voucher-books",
          "delivery-challan-books",
          "register-books",
        ],
      },
      {
        id: "stamps-group",
        title: "10 · Stamps & Seals",
        href: "/category/stamps",
        productSlugs: ["rubber-stamps", "self-inking-seals"],
      },
    ],
    matchingCategories: [
      "office-stationery",
      "stationery",
      "digital-prints",
      "bill-books-registers",
      "stamps",
    ],
    productSlugs: [
      "letterheads",
      "envelopes",
      "presentation-envelopes",
      "id-cards-pvc",
      "lanyard-tags",
      "id-card-holders",
      "yoyo-badge-clips",
      "certificates",
      "13x19-sheet-prints",
      "lamination-13x19",
      "bill-books",
      "voucher-books",
      "delivery-challan-books",
      "register-books",
      "rubber-stamps",
      "self-inking-seals",
    ],
  },
  {
    id: "flyers-brochures",
    name: "Flyers & Brochures",
    shortName: "Flyers & Brochures",
    slug: "flyers-brochures",
    tagline: "Pamphlets, Tri-Fold Brochures, Catalogues, Posters, Tent Cards, Danglers & Invitations.",
    description:
      "High-speed promotional printing in BTM 2nd Stage: 90–170GSM pamphlets & flyers, tri-fold brochures, stitched product catalogues, magazines, wall posters, table tent cards, retail danglers & event invitations.",
    badge: "Same-Day Marketing Print",
    iconName: "FileText",
    heroImage: "/images/products/brochures-trifold-explore.jpg",
    accentBadgeColor: "bg-purple-500/15 text-purple-800 ring-purple-500/30",
    gradient: "from-purple-600 via-violet-700 to-slate-900",
    subcategories: [
      {
        id: "flyers-pamphlets",
        name: "Pamphlets & Flyers",
        description: "A5 & A4 Single/Double Sided Marketing Flyers",
        href: "/products/pamphlets",
      },
      {
        id: "brochures-catalogues",
        name: "Brochures & Catalogues",
        description: "Bi-Fold/Tri-Fold Brochures, Catalogues & Magazines",
        href: "/products/brochures",
      },
      {
        id: "posters-pos",
        name: "Posters, Tent Cards & Danglers",
        description: "A3 Posters, Wall Posters, Table Tents & Danglers",
        href: "/products/posters",
      },
      {
        id: "invitations",
        name: "Invitations & Greeting Cards",
        description: "Wedding, Housewarming & Corporate Event Invites",
        href: "/products/invitations",
      },
    ],
    menuGroups: [
      {
        id: "flyers-catalogues-group",
        title: "Flyers, Brochures & Books",
        href: "/products/pamphlets",
        productSlugs: ["pamphlets", "brochures", "product-catalogue", "magazines"],
      },
      {
        id: "posters-invites-group",
        title: "Posters, Retail & Invitations",
        href: "/products/posters",
        productSlugs: ["posters", "wall-posters", "tent-cards", "danglers", "invitations"],
      },
    ],
    matchingCategories: ["flyers-brochures", "marketing-events", "marketing-materials", "events"],
    productSlugs: [
      "pamphlets",
      "brochures",
      "product-catalogue",
      "magazines",
      "posters",
      "wall-posters",
      "tent-cards",
      "danglers",
      "invitations",
    ],
  },
  {
    id: "stickers-labels",
    name: "Stickers & Labels",
    shortName: "Stickers & Labels",
    slug: "stickers-labels",
    tagline: "Die-Cut Stickers, Waterproof PVC, Transparent, Gold/Silver Foil, Barcode & MRP Labels.",
    description:
      "Custom shape die-cut stickers and retail packaging labels in Bengaluru. Paper stickers, waterproof non-tearable PVC, clear transparent stickers, metallic gold & silver labels, barcode SKU stickers, and MRP price labels.",
    badge: "Die-Cut · Parcel & SKU Labels",
    iconName: "Tag",
    heroImage: "/images/products/stickers-good-vibes-diecut.jpg",
    accentBadgeColor: "bg-emerald-500/15 text-emerald-800 ring-emerald-500/30",
    gradient: "from-emerald-600 via-teal-700 to-slate-900",
    subcategories: [
      {
        id: "custom-stickers",
        name: "Custom & Die-Cut Stickers",
        description: "Paper Stickers, Transparent & Waterproof PVC Stickers",
        href: "/products/normal-stickers",
      },
      {
        id: "foil-stickers",
        name: "Gold & Silver Metallic Stickers",
        description: "Premium Brand Seals for Packaging & Gift Boxes",
        href: "/products/gold-stickers",
      },
      {
        id: "barcode-mrp",
        name: "Barcode & MRP Labels",
        description: "E-Commerce Parcel Barcodes, SKU & Price Labels",
        href: "/products/barcode-stickers",
      },
    ],
    menuGroups: [
      {
        id: "diecut-pvc-stickers",
        title: "Custom & Foil Stickers",
        href: "/products/normal-stickers",
        productSlugs: [
          "normal-stickers",
          "non-tearable-stickers-pvc",
          "transparent-stickers",
          "gold-stickers",
          "silver-stickers",
        ],
      },
      {
        id: "retail-parcel-labels",
        title: "Barcode, MRP & Vinyl Labels",
        href: "/products/barcode-stickers",
        productSlugs: ["barcode-stickers", "mrp-labels", "vinyl-stickers-large"],
      },
    ],
    matchingCategories: ["stickers-labels", "parcel-packaging", "packaging", "labels-packaging", "stickers"],
    productSlugs: [
      "normal-stickers",
      "non-tearable-stickers-pvc",
      "transparent-stickers",
      "gold-stickers",
      "silver-stickers",
      "barcode-stickers",
      "mrp-labels",
      "vinyl-stickers-large",
    ],
  },
  {
    id: "banners-signages",
    name: "Banners & Signs",
    shortName: "Banners & Signs",
    slug: "banners-signages",
    tagline: "Banners & Standees plus Sunboards, Acrylic Stands, Glass Films & 2D/3D LED Boards.",
    description:
      "Large-format outdoor and retail branding in Bengaluru: Flex banners, roll-up standees, canopy tents & promo tables, paired with 3mm/5mm sunboards, acrylic office nameboards, frosted glass films, laser engraving & 2D/3D LED signs.",
    badge: "Banners · Standees · Boards",
    iconName: "Megaphone",
    heroImage: "/images/products/banner-flex-billboard-pro.jpg",
    accentBadgeColor: "bg-orange-500/15 text-orange-900 ring-orange-500/30",
    gradient: "from-amber-600 via-orange-600 to-stone-900",
    subcategories: [
      {
        id: "banners-standees-sub",
        name: "05 · Banners & Standees",
        description: "Flex Banners, Roll-Up Standees, Canopies, Promo Tables & Easels",
        href: "/category/banners-standees",
      },
      {
        id: "boards-signs-sub",
        name: "06 · Boards & Signs",
        description: "Sunboards, Acrylic Nameplates, LED Boards, Window Films & Engraving",
        href: "/category/boards-signs",
      },
    ],
    menuGroups: [
      {
        id: "banners-standees-group",
        title: "05 · Banners & Standees",
        href: "/category/banners-standees",
        productSlugs: [
          "flex-banners",
          "rollup-standees",
          "luxury-rollup-standees",
          "canopy-tents",
          "promo-table-stands",
          "easel-stands",
          "vinyl-stickers-large",
        ],
      },
      {
        id: "boards-signs-group",
        title: "06 · Boards & Signs",
        href: "/category/boards-signs",
        productSlugs: [
          "sunboard-prints",
          "sunpack-prints",
          "acrylic-office-name-boards",
          "acrylic-stands",
          "3d-led-boards",
          "2d-boards",
          "frosted-stickers",
          "one-way-vision-stickers",
          "engraving-services",
        ],
      },
    ],
    matchingCategories: [
      "banners-signages",
      "banners-standees",
      "boards-signs",
      "large-format",
      "signage",
      "banners-signage",
    ],
    productSlugs: [
      "flex-banners",
      "rollup-standees",
      "luxury-rollup-standees",
      "canopy-tents",
      "promo-table-stands",
      "easel-stands",
      "vinyl-stickers-large",
      "sunboard-prints",
      "sunpack-prints",
      "acrylic-office-name-boards",
      "acrylic-stands",
      "3d-led-boards",
      "2d-boards",
      "frosted-stickers",
      "one-way-vision-stickers",
      "engraving-services",
    ],
  },
  {
    id: "personalised-gifts",
    name: "Personalised Gifts",
    shortName: "Personalised Gifts",
    slug: "personalised-gifts",
    tagline: "Photo Frames, Ceramic & Magic Mugs, T-Shirts, Caps, Pillows, Keychains & Mousepads.",
    description:
      "Customised photo & corporate gifts printed in Bengaluru: Framed photo prints, 11oz white ceramic & heat magic mugs, custom T-shirts & embroidered caps, sublimation cushions, satin keychains, mousepads, pens & pin badges.",
    badge: "Customised · Photo & Apparel",
    iconName: "Gift",
    heroImage: "/images/products/ceramic-mugs-pro.jpg",
    accentBadgeColor: "bg-rose-500/15 text-rose-800 ring-rose-500/30",
    gradient: "from-rose-600 via-pink-600 to-zinc-900",
    subcategories: [
      {
        id: "photo-mugs",
        name: "Photo Frames, Mugs & Pillows",
        description: "Framed Photo Prints, Magic Mugs, Cushions & Satin Keychains",
        href: "/products/photo-frames",
      },
      {
        id: "custom-apparel",
        name: "Custom T-Shirts & Caps",
        description: "Round-Neck & Polo Corporate T-Shirts and Promo Caps",
        href: "/products/tshirt-printing",
      },
      {
        id: "desk-gifts-badges",
        name: "Mousepads, Pens & Badges",
        description: "Printed Mousepads, Branded Pens, Button & Name Badges",
        href: "/products/mouse-pad-print",
      },
    ],
    menuGroups: [
      {
        id: "photo-drinkware-group",
        title: "Photo Frames, Mugs & Pillows",
        href: "/products/photo-frames",
        productSlugs: [
          "photo-frames",
          "ceramic-mug-print",
          "pillow-print",
          "satin-keychains",
        ],
      },
      {
        id: "apparel-merch-group",
        title: "T-Shirts, Caps & Desk Merch",
        href: "/products/tshirt-printing",
        productSlugs: [
          "tshirt-printing",
          "cap-printing",
          "mouse-pad-print",
          "pen-printing",
          "round-pin-badges",
          "name-badges",
        ],
      },
    ],
    matchingCategories: [
      "personalised-gifts",
      "customised-gifts",
      "gifts-merchandise",
      "photo-gifts",
      "apparel",
      "gifts",
      "merchandise",
    ],
    productSlugs: [
      "photo-frames",
      "ceramic-mug-print",
      "pillow-print",
      "satin-keychains",
      "tshirt-printing",
      "cap-printing",
      "mouse-pad-print",
      "pen-printing",
      "round-pin-badges",
      "name-badges",
    ],
  },
];

export type StandaloneSubCategorySection = {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  heroImage: string;
  parentMasterId: MasterCategoryId;
  productSlugs: string[];
};

/**
 * Granular category pages so every one of the 10 numbered categories has its own clean landing route
 * even when related items share a single compact dropdown in the top bar.
 */
export const STANDALONE_CATEGORY_VIEWS: Record<string, StandaloneSubCategorySection> = {
  "office-stationery-only": {
    id: "office-stationery-only",
    name: "Office Stationery",
    tagline: "100GSM Letterheads, Commercial Envelopes, PVC ID Cards, 20mm Lanyards, Certificates & 13x19 Sheets.",
    badge: "02 · Office Essentials",
    heroImage: "/images/products/letterhead-stationery-desk-pro.jpg",
    parentMasterId: "office-stationery",
    productSlugs: [
      "letterheads",
      "envelopes",
      "presentation-envelopes",
      "id-cards-pvc",
      "lanyard-tags",
      "id-card-holders",
      "yoyo-badge-clips",
      "certificates",
      "13x19-sheet-prints",
      "lamination-13x19",
    ],
  },
  "bill-books-registers": {
    id: "bill-books-registers",
    name: "Bill Books & Registers",
    tagline: "Carbonless 1+1 & 1+2 Bill Books, A5 Voucher Books, Delivery Challan Books & Hardbound Registers.",
    badge: "07 · Accounting & Dispatch",
    heroImage: "/images/products/bill-books-invoice-pro.jpg",
    parentMasterId: "office-stationery",
    productSlugs: [
      "bill-books",
      "voucher-books",
      "delivery-challan-books",
      "register-books",
    ],
  },
  "stamps": {
    id: "stamps",
    name: "Stamps & Seals",
    tagline: "Instant Self-Inking Round Company Seals & Traditional Wooden Rubber Address Stamps.",
    badge: "10 · Custom Stamps",
    heroImage: "/images/products/self-ink-stamp-box.jpg",
    parentMasterId: "office-stationery",
    productSlugs: ["rubber-stamps", "self-inking-seals"],
  },
  "banners-standees": {
    id: "banners-standees",
    name: "Banners & Standees",
    tagline: "Star Flex Banners, 6x3ft Roll-Up Standees, Luxury Pull-Up Stands, Canopy Tents & Promo Tables.",
    badge: "05 · Outdoor & Events",
    heroImage: "/images/products/rollup-standees-twin-pro.jpg",
    parentMasterId: "banners-signages",
    productSlugs: [
      "flex-banners",
      "rollup-standees",
      "luxury-rollup-standees",
      "canopy-tents",
      "promo-table-stands",
      "easel-stands",
      "vinyl-stickers-large",
    ],
  },
  "boards-signs": {
    id: "boards-signs",
    name: "Boards & Signs",
    tagline: "3mm/5mm Sunboards, Sunpack, Acrylic Office Name Boards, Acrylic Stands, 2D/3D LED Boards & Glass Films.",
    badge: "06 · Signage & Displays",
    heroImage: "/images/products/acrylic-led-signage-studio.jpg",
    parentMasterId: "banners-signages",
    productSlugs: [
      "sunboard-prints",
      "sunpack-prints",
      "acrylic-office-name-boards",
      "acrylic-stands",
      "3d-led-boards",
      "2d-boards",
      "frosted-stickers",
      "one-way-vision-stickers",
      "engraving-services",
    ],
  },
};

export function getMasterCategories(): MasterCategory[] {
  return MASTER_CATEGORIES;
}

export function getMasterCategory(idOrSlug: string): MasterCategory | undefined {
  const norm = idOrSlug.toLowerCase().trim();
  return MASTER_CATEGORIES.find(
    (c) =>
      c.id === norm ||
      c.slug === norm ||
      c.matchingCategories.includes(norm)
  );
}

export function isProductInMasterCategory(product: Product, masterIdOrSlug: string): boolean {
  const master = getMasterCategory(masterIdOrSlug);
  if (!master) return false;
  return (
    master.productSlugs.includes(product.slug) ||
    master.matchingCategories.includes(product.category)
  );
}

export function getProductsForMasterCategory(
  products: Product[],
  masterIdOrSlug: string
): Product[] {
  const master = getMasterCategory(masterIdOrSlug);
  if (!master) return [];
  return products.filter((p) => isProductInMasterCategory(p, master.id));
}
