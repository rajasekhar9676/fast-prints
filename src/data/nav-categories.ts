export type NavCategory = {
  label: string;
  href: string;
  highlight?: boolean;
};

export const navCategories: NavCategory[] = [
  { label: "All Products", href: "/products" },
  { label: "Same Day Delivery", href: "/same-day-delivery", highlight: true },
  { label: "Stationery & Business", href: "/category/stationery" },
  { label: "Customised Gifts", href: "/category/customised-gifts" },
  { label: "Parcel & Packaging", href: "/category/parcel-packaging" },
  { label: "Marketing & Events", href: "/category/marketing-events" },
  { label: "Banners & Signages", href: "/category/banners-signages" },
  { label: "Corporate & Bulk", href: "/corporate" },
];

