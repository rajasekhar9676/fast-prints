export type NavCategory = {
  label: string;
  href: string;
  highlight?: boolean;
};

export const navCategories: NavCategory[] = [
  { label: "Same Day Delivery", href: "/same-day-delivery", highlight: true },
  { label: "Calendars & Diaries", href: "/category/calendars-diaries", highlight: true },
  { label: "Visiting Cards", href: "/category/visiting-cards" },
  { label: "Office, Bills & Stamps", href: "/category/office-stationery" },
  { label: "Flyers & Brochures", href: "/category/flyers-brochures" },
  { label: "Stickers & Labels", href: "/category/stickers-labels" },
  { label: "Banners & Signs", href: "/category/banners-signages" },
  { label: "Personalised Gifts", href: "/category/personalised-gifts" },
  { label: "All Products", href: "/products" },
];

