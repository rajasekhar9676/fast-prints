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
  | "visiting-cards"
  | "stationery"
  | "customised-gifts"
  | "apparel"
  | "parcel-packaging"
  | "marketing-events"
  | "banners-signages";

export type MasterCategory = {
  id: MasterCategoryId;
  name: string;
  shortName: string;
  slug: string;
  tagline: string;
  description: string;
  badge: string;
  iconName: "CreditCard" | "Printer" | "Gift" | "Shirt" | "Package" | "FileText" | "Megaphone";
  heroImage: string;
  accentBadgeColor: string;
  gradient: string;
  subcategories: MasterSubcategory[];
  menuGroups: MasterMenuGroup[];
  matchingCategories: string[];
  productSlugs: string[];
};

export const MASTER_CATEGORIES: MasterCategory[] = [
  {
    id: "visiting-cards",
    name: "Visiting Cards",
    shortName: "Visiting Cards",
    slug: "visiting-cards",
    tagline: "300GSM Visiting Cards, Optional Lamination, Rounded Corners, Texture Boards & PVC IDs.",
    description:
      "Shop Bangalore's bestselling visiting cards from BTM 2nd Stage. Choose 300GSM plain or matt/gloss laminated cards, standard square or rounded die-cut corners, Italian texture cardstocks, and matching PVC ID cards with fast local delivery.",
    badge: "Bestseller · Bangalore Delivery",
    iconName: "CreditCard",
    heroImage: "/images/products/visiting-cards-studio-pro.jpg",
    accentBadgeColor: "bg-amber-500/15 text-amber-900 ring-amber-500/30",
    gradient: "from-amber-600 via-yellow-600 to-stone-900",
    subcategories: [
      {
        id: "standard-visiting-cards",
        name: "300GSM Visiting Cards",
        description: "Single or Double Sided · No Lamination or Matt/Gloss",
        href: "/products/visiting-cards",
      },
      {
        id: "rounded-visiting-cards",
        name: "Rounded Corner Visiting Cards",
        description: "Die-Cut Rounded Corners · 300GSM Heavy Stock",
        href: "/products/visiting-cards",
      },
      {
        id: "texture-cards",
        name: "Textured & Metallic Cardstock",
        description: "Linen, Needle, Kriss-Cross & Pearl Metallic Boards",
        href: "/products/texture-board-prints",
      },
      {
        id: "corporate-id-cards",
        name: "PVC ID Cards & Name Badges",
        description: "Fused Plastic Employee IDs & Magnetic Name Tags",
        href: "/products/id-cards-pvc",
      },
    ],
    menuGroups: [
      {
        id: "business-visiting-cards",
        title: "Visiting Cards (300GSM & Finishes)",
        href: "/products/visiting-cards",
        productSlugs: ["visiting-cards", "texture-board-prints", "13x19-sheet-prints"],
      },
      {
        id: "id-and-badges",
        title: "ID Cards & Name Badges",
        href: "/products/id-cards-pvc",
        productSlugs: ["id-cards-pvc", "name-badges", "lanyard-tags", "id-card-holders"],
      },
    ],
    matchingCategories: ["visiting-cards", "business-cards", "business-essentials"],
    productSlugs: [
      "visiting-cards",
      "texture-board-prints",
      "13x19-sheet-prints",
      "id-cards-pvc",
      "name-badges",
      "lanyard-tags",
      "id-card-holders",
    ],
  },
  {
    id: "stationery",
    name: "Stationery & Office",
    shortName: "Stationery",
    slug: "stationery",
    tagline: "Letterheads, Bill Books, Stamps & Seals, Lanyards, Certificates & 13x19 Sheets.",
    description:
      "Complete office and commercial stationery printing in Bengaluru. 100GSM bond letterheads, carbonless 1+1 and 1+2 bill books, voucher & challan books, rubber stamps, self-inking seals, ID lanyards, certificates & digital print sheets.",
    badge: "Office Essentials · Same-Day",
    iconName: "Printer",
    heroImage: "/images/products/letterhead-stationery-desk-pro.jpg",
    accentBadgeColor: "bg-blue-500/15 text-blue-800 ring-blue-500/30",
    gradient: "from-blue-600 via-indigo-600 to-slate-900",
    subcategories: [
      {
        id: "bill-books",
        name: "Bill & Challan Books",
        description: "A5/A4 1+1 & 1+2 Carbonless Invoice, Voucher & Register Books",
        href: "/products/bill-books",
      },
      {
        id: "letterheads-cert",
        name: "Letterheads & Certificates",
        description: "A4 100GSM Bond Letterheads & 300GSM Gold Certificates",
        href: "/products/letterheads",
      },
      {
        id: "stamps-seals",
        name: "Stamps & Seals",
        description: "Self-Inking Round Seals & Wooden Rubber Address Stamps",
        href: "/products/self-inking-seals",
      },
      {
        id: "id-cards-lanyards",
        name: "ID Cards & 20mm Lanyards",
        description: "PVC Color Cards, 20mm Multicolor Ribbon Tags & Yoyo Clips",
        href: "/products/lanyard-tags",
      },
      {
        id: "13x19-sheets",
        name: "13 x 19 Digital Sheets & Lamination",
        description: "130–350GSM Sheets, Texture Boards & Matte/Gloss Lamination",
        href: "/products/13x19-sheet-prints",
      },
    ],
    menuGroups: [
      {
        id: "office-bills",
        title: "Bills, Letterheads & Books",
        href: "/products/bill-books",
        productSlugs: [
          "letterheads",
          "bill-books",
          "voucher-books",
          "delivery-challan-books",
          "register-books",
          "certificates",
        ],
      },
      {
        id: "stamps-digital",
        title: "Stamps & 13x19 Digital",
        href: "/products/self-inking-seals",
        productSlugs: [
          "rubber-stamps",
          "self-inking-seals",
          "13x19-sheet-prints",
          "texture-board-prints",
          "lamination-13x19",
        ],
      },
      {
        id: "ids-lanyards",
        title: "ID Cards, Lanyards & Clips",
        href: "/products/lanyard-tags",
        productSlugs: [
          "id-cards-pvc",
          "lanyard-tags",
          "id-card-holders",
          "yoyo-badge-clips",
          "name-badges",
        ],
      },
    ],
    matchingCategories: ["stationery", "digital-prints"],
    productSlugs: [
      "letterheads",
      "bill-books",
      "voucher-books",
      "delivery-challan-books",
      "register-books",
      "certificates",
      "rubber-stamps",
      "self-inking-seals",
      "13x19-sheet-prints",
      "texture-board-prints",
      "lamination-13x19",
      "id-cards-pvc",
      "lanyard-tags",
      "id-card-holders",
      "yoyo-badge-clips",
      "name-badges",
    ],
  },
  {
    id: "customised-gifts",
    name: "Customised Gifts",
    shortName: "Customised Gifts",
    slug: "customised-gifts",
    tagline: "Photo frames, ceramic & magic mugs, cushions, diaries, calendars & desk gifts.",
    description:
      "Personalized corporate gifting and custom keepsakes in Bengaluru. Framed photo prints, 11oz ceramic & magic mugs, printed cushions, satin keychains, executive diaries, 2027 desk & wall calendars, pens & custom mousepads.",
    badge: "Personalized · Corporate Gifting",
    iconName: "Gift",
    heroImage: "/images/products/ceramic-mugs-pro.jpg",
    accentBadgeColor: "bg-rose-500/15 text-rose-800 ring-rose-500/30",
    gradient: "from-rose-600 via-pink-600 to-zinc-900",
    subcategories: [
      {
        id: "photo-frames",
        name: "Photo Prints & Frames",
        description: "4x4, 6x4, A4 & 12x18 Framed Prints & Photo Keepsakes",
        href: "/products/photo-frames",
      },
      {
        id: "ceramic-magic-mugs",
        name: "Ceramic & Magic Mugs",
        description: "Custom Printed Coffee Mugs & Heat-Sensitive Magic Mugs",
        href: "/products/ceramic-mug-print",
      },
      {
        id: "keychains-pillows",
        name: "Cushions, Keychains & Mousepads",
        description: "Sublimation Pillows, Satin Keychains & Desk Mouse Pads",
        href: "/products/pillow-print",
      },
      {
        id: "corporate-gift-kits",
        name: "Diaries, Pens & Calendars",
        description: "Employee Onboarding Diaries, Pens & Desk Calendars",
        href: "/products/diaries-planners",
      },
    ],
    menuGroups: [
      {
        id: "photo-drinkware",
        title: "Photo Frames & Drinkware",
        href: "/products/photo-frames",
        productSlugs: [
          "photo-frames",
          "ceramic-mug-print",
          "pillow-print",
          "satin-keychains",
        ],
      },
      {
        id: "corporate-desk-gifts",
        title: "Diaries, Calendars & Desk Gifts",
        href: "/products/diaries-planners",
        productSlugs: [
          "diaries-planners",
          "table-calendars",
          "wall-calendars",
          "pen-printing",
          "mouse-pad-print",
          "round-pin-badges",
        ],
      },
    ],
    matchingCategories: ["customised-gifts", "gifts-merchandise", "photo-gifts", "gifts", "merchandise"],
    productSlugs: [
      "photo-frames",
      "ceramic-mug-print",
      "pillow-print",
      "satin-keychains",
      "diaries-planners",
      "table-calendars",
      "wall-calendars",
      "pen-printing",
      "mouse-pad-print",
      "round-pin-badges",
    ],
  },
  {
    id: "apparel",
    name: "Apparel & T-Shirts",
    shortName: "Apparel",
    slug: "apparel",
    tagline: "Custom round-neck & polo T-shirts, corporate caps, lanyards & event badges.",
    description:
      "Branded apparel and wearable team merchandise in Bengaluru. DTF & screen-printed corporate T-shirts, polo uniforms, embroidered caps, event pin badges, and custom lanyards for startups, colleges, and events.",
    badge: "Custom Wearables · Bulk Ready",
    iconName: "Shirt",
    heroImage: "/images/products/tshirt-printing-pro.jpg",
    accentBadgeColor: "bg-sky-500/15 text-sky-800 ring-sky-500/30",
    gradient: "from-sky-600 via-blue-700 to-slate-900",
    subcategories: [
      {
        id: "custom-tshirts",
        name: "Custom T-Shirt Printing",
        description: "Cotton Round Neck & Polo Corporate T-Shirts",
        href: "/products/tshirt-printing",
      },
      {
        id: "custom-caps",
        name: "Custom Cap Printing",
        description: "Branded Promo Caps & Corporate Team Caps",
        href: "/products/cap-printing",
      },
      {
        id: "wearable-badges",
        name: "Team Badges & Event Lanyards",
        description: "Magnetic Name Badges, Pin Badges & 20mm Lanyards",
        href: "/products/round-pin-badges",
      },
    ],
    menuGroups: [
      {
        id: "tshirts-caps",
        title: "Custom T-Shirts & Caps",
        href: "/products/tshirt-printing",
        productSlugs: ["tshirt-printing", "cap-printing"],
      },
      {
        id: "wearable-accessories",
        title: "Team Badges & Lanyards",
        href: "/products/name-badges",
        productSlugs: ["name-badges", "round-pin-badges", "lanyard-tags"],
      },
    ],
    matchingCategories: ["apparel"],
    productSlugs: ["tshirt-printing", "cap-printing", "name-badges", "round-pin-badges", "lanyard-tags"],
  },
  {
    id: "parcel-packaging",
    name: "Parcel & Packaging",
    shortName: "Parcel & Labels",
    slug: "parcel-packaging",
    tagline: "Parcel labels, die-cut stickers, barcode & MRP stickers, envelopes & dispatch packs.",
    description:
      "Branded packaging labels, e-commerce parcel stickers, waterproof PVC non-tearable stickers, metallic gold/silver seals, barcode & MRP product labels, self-seal envelopes, presentation folders & delivery challan books.",
    badge: "Parcel · Labels & Branding",
    iconName: "Package",
    heroImage: "/images/products/stickers-good-vibes-diecut.jpg",
    accentBadgeColor: "bg-emerald-500/15 text-emerald-800 ring-emerald-500/30",
    gradient: "from-emerald-600 via-teal-700 to-slate-900",
    subcategories: [
      {
        id: "diecut-stickers",
        name: "Custom Die-Cut Stickers",
        description: "Paper Stickers, Transparent & Waterproof PVC Stickers",
        href: "/products/normal-stickers",
      },
      {
        id: "metallic-seals",
        name: "Gold & Silver Foil Stickers",
        description: "Luxury Metallic Product & Gift Box Seals",
        href: "/products/gold-stickers",
      },
      {
        id: "barcode-mrp",
        name: "Barcode & MRP Labels",
        description: "Retail SKU Barcodes, Pricing & Batch Packaging Stickers",
        href: "/products/barcode-stickers",
      },
      {
        id: "mailing-envelopes",
        name: "Envelopes & Document Packs",
        description: "9.5x4.5 Commercial Envelopes & Presentation Folders",
        href: "/products/envelopes",
      },
      {
        id: "parcel-challans",
        name: "Delivery Challans & Dispatch",
        description: "Carbonless Courier & Warehouse Delivery Challan Books",
        href: "/products/delivery-challan-books",
      },
    ],
    menuGroups: [
      {
        id: "product-stickers",
        title: "Product & Box Stickers",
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
        id: "parcel-mrp-labels",
        title: "Parcel, Barcode & MRP Labels",
        href: "/products/barcode-stickers",
        productSlugs: ["barcode-stickers", "mrp-labels", "delivery-challan-books"],
      },
      {
        id: "envelopes-folders",
        title: "Mailing Envelopes & Packs",
        href: "/products/envelopes",
        productSlugs: ["envelopes", "presentation-envelopes"],
      },
    ],
    matchingCategories: ["parcel-packaging", "packaging", "labels-packaging", "stickers-labels", "stickers"],
    productSlugs: [
      "normal-stickers",
      "non-tearable-stickers-pvc",
      "transparent-stickers",
      "gold-stickers",
      "silver-stickers",
      "barcode-stickers",
      "mrp-labels",
      "delivery-challan-books",
      "envelopes",
      "presentation-envelopes",
    ],
  },
  {
    id: "marketing-events",
    name: "Marketing & Events",
    shortName: "Marketing",
    slug: "marketing-events",
    tagline: "Flyers, pamphlets, tri-fold brochures, catalogues, posters, tent cards & invitations.",
    description:
      "High-impact promotional & event printing in BTM Layout. A5/A4 flyers & pamphlets, tri-fold brochures, product catalogues, magazines, wall posters, table tent cards, danglers & wedding/corporate invitations.",
    badge: "Promotions · Events & Print",
    iconName: "FileText",
    heroImage: "/images/products/brochures-trifold-explore.jpg",
    accentBadgeColor: "bg-purple-500/15 text-purple-800 ring-purple-500/30",
    gradient: "from-purple-600 via-violet-700 to-slate-900",
    subcategories: [
      {
        id: "flyers-brochures",
        name: "Pamphlets & Brochures",
        description: "90–170GSM Art Paper Flyers & Tri-Fold Brochures",
        href: "/products/pamphlets",
      },
      {
        id: "catalogues-books",
        name: "Catalogues & Magazines",
        description: "Saddle-Stitched Product Catalogues & Company Profiles",
        href: "/products/product-catalogue",
      },
      {
        id: "posters-pos",
        name: "Posters, Tent Cards & Danglers",
        description: "A3/13x19 Posters, Table Tents & Retail Ceiling Danglers",
        href: "/products/posters",
      },
      {
        id: "invitations-cards",
        name: "Wedding & Event Invitations",
        description: "Textured Board Invites, Greeting Cards & RSVP Envelopes",
        href: "/products/invitations",
      },
    ],
    menuGroups: [
      {
        id: "flyers-catalogues",
        title: "Flyers, Brochures & Books",
        href: "/products/pamphlets",
        productSlugs: ["pamphlets", "brochures", "product-catalogue", "magazines"],
      },
      {
        id: "posters-retail",
        title: "Posters & In-Store Promo",
        href: "/products/posters",
        productSlugs: ["posters", "wall-posters", "tent-cards", "danglers"],
      },
      {
        id: "events-invites",
        title: "Invitations & Event Passes",
        href: "/products/invitations",
        productSlugs: ["invitations", "round-pin-badges", "lanyard-tags", "id-cards-pvc"],
      },
    ],
    matchingCategories: ["marketing-events", "marketing-materials", "events"],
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
      "round-pin-badges",
      "lanyard-tags",
      "id-cards-pvc",
    ],
  },
  {
    id: "banners-signages",
    name: "Banners & Signages",
    shortName: "Banners & Signs",
    slug: "banners-signages",
    tagline: "Flex banners, roll-up standees, sunboards, acrylic stands & 2D/3D LED boards.",
    description:
      "Large format outdoor and indoor branding displays. Weather-resistant star flex banners, exhibition roll-up standees, UV printed sunboards, acrylic office nameplates, promo canopies & illuminated 2D/3D LED signage.",
    badge: "Large Format · Retail & Expo",
    iconName: "Megaphone",
    heroImage: "/images/products/banner-flex-billboard-pro.jpg",
    accentBadgeColor: "bg-amber-500/15 text-amber-900 ring-amber-500/30",
    gradient: "from-amber-600 via-orange-600 to-stone-900",
    subcategories: [
      {
        id: "rollup-standees",
        name: "Roll-Up Standees & Easels",
        description: "6x3ft & 5x2ft Aluminum Pull-Up Displays & Easel Stands",
        href: "/products/rollup-standees",
      },
      {
        id: "flex-banners",
        name: "Flex Banners & Vinyl",
        description: "Normal Flex, Star Flex & Laminated Vinyl (Per Sq. Ft.)",
        href: "/products/flex-banners",
      },
      {
        id: "sunboard-acrylic",
        name: "Sunboards & Acrylic Stands",
        description: "3mm/5mm Foam Board, Sunpack & QR/Menu Acrylic Stands",
        href: "/products/sunboard-prints",
      },
      {
        id: "led-glow-boards",
        name: "2D/3D LED Boards & Nameplates",
        description: "Channel Letters, Backlit Acrylic & Engraved Office Signs",
        href: "/products/3d-led-boards",
      },
      {
        id: "canopy-promo-tables",
        name: "Canopy Tents & Promo Tables",
        description: "6x6ft / 4x4ft Event Canopies & Portable Demo Counters",
        href: "/products/canopy-tents",
      },
    ],
    menuGroups: [
      {
        id: "standees-expos",
        title: "Standees & Event Displays",
        href: "/products/rollup-standees",
        productSlugs: [
          "rollup-standees",
          "luxury-rollup-standees",
          "canopy-tents",
          "promo-table-stands",
          "easel-stands",
        ],
      },
      {
        id: "flex-vinyl-glass",
        title: "Flex Banners & Glass Films",
        href: "/products/flex-banners",
        productSlugs: [
          "flex-banners",
          "vinyl-stickers-large",
          "frosted-stickers",
          "one-way-vision-stickers",
        ],
      },
      {
        id: "boards-acrylic-led",
        title: "Sunboards, Acrylic & LED",
        href: "/products/sunboard-prints",
        productSlugs: [
          "sunboard-prints",
          "sunpack-prints",
          "acrylic-office-name-boards",
          "acrylic-stands",
          "3d-led-boards",
          "2d-boards",
          "engraving-services",
        ],
      },
    ],
    matchingCategories: ["banners-signages", "large-format", "signage", "banners-signage"],
    productSlugs: [
      "rollup-standees",
      "luxury-rollup-standees",
      "canopy-tents",
      "promo-table-stands",
      "easel-stands",
      "flex-banners",
      "vinyl-stickers-large",
      "frosted-stickers",
      "one-way-vision-stickers",
      "sunboard-prints",
      "sunpack-prints",
      "acrylic-office-name-boards",
      "acrylic-stands",
      "3d-led-boards",
      "2d-boards",
      "engraving-services",
    ],
  },
];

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
