export type NavCategory = {
  label: string;
  href: string;
  highlight?: boolean;
};

export const navCategories: NavCategory[] = [
  { label: "Same Day Delivery", href: "/same-day-delivery", highlight: true },
  { label: "Calendars & Diaries", href: "/calendars-diaries", highlight: true },
  { label: "Visiting Cards", href: "/category/visiting-cards" },
  { label: "Office Stationery", href: "/office-stationery" },
  { label: "Flyers & Brochures", href: "/flyers-brochures" },
  { label: "Stickers & Labels", href: "/stickers-labels" },
  { label: "Banners & Signs", href: "/banners-signages" },
  { label: "Personalised Gifts", href: "/personalised-gifts" },
  { label: "All Products", href: "/products" },
];

