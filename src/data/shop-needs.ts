import { shopNeedImages } from "@/data/store-images";

export type ShopNeed = {
  id: string;
  title: string;
  href: string;
  image: string;
};

export const shopByNeeds: ShopNeed[] = [
  {
    id: "education",
    title: "Education & Campus",
    href: "/office-stationery",
    image: shopNeedImages.education,
  },
  {
    id: "startup",
    title: "Startup Branding",
    href: "/visiting-cards",
    image: shopNeedImages.startup,
  },
  {
    id: "events",
    title: "Events & Promotions",
    href: "/banners-standees",
    image: shopNeedImages.events,
  },
  {
    id: "retail",
    title: "Retail & Packaging",
    href: "/stickers-labels",
    image: shopNeedImages.retail,
  },
  {
    id: "cafe",
    title: "Cafe & Restaurant",
    href: "/flyers-brochures",
    image: shopNeedImages.cafe,
  },
  {
    id: "boutique",
    title: "Boutique & Fashion",
    href: "/stickers-labels",
    image: shopNeedImages.boutique,
  },
  {
    id: "wedding",
    title: "Weddings",
    href: "/invitations",
    image: shopNeedImages.wedding,
  },
  {
    id: "corporate",
    title: "Corporate ID Kits",
    href: "/id-cards-pvc",
    image: shopNeedImages.corporate,
  },
];
