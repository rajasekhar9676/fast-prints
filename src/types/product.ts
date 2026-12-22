export type ProductCategoryId =
  | "digital-prints"
  | "banners-signages"
  | "gifts-merchandise"
  | "business-essentials"
  | "marketing-materials"
  | "large-format"
  | "packaging"
  | "apparel"
  | "photo-gifts"
  | "stationery"
  | "events"
  | (string & {});

export type ProductCategory = {
  id: ProductCategoryId;
  name: string;
  tagline: string;
  image: string;
  iconColor: string;
};

export type ProductPricingRule = {
  id: string;
  label?: string;
  /** Matches selectedSize (empty or "*" matches any size) */
  size?: string;
  /** Matches selectedFinish (empty or "*" matches any finish) */
  finish?: string;
  /** "all" | "ss" | "ds" */
  side?: "all" | "ss" | "ds";
  /** Map of quantity (or min sq.ft for per_sqft) -> per-unit / per-sqft base rate (excl. GST) */
  tierRates: Record<string, number>;
};

export type ProductPricingConfig = {
  mode: "per_unit" | "per_sqft";
  gstPercent?: number;
  rules: ProductPricingRule[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  basePrice: number;
  turnaround: string;
  image: string;
  gallery?: string[];
  category: ProductCategoryId;
  popular?: boolean;
  bestseller?: boolean;
  newLaunch?: boolean;
  badge?: string;
  rating?: number;
  reviewCount?: number;
  highlights?: string[];
  options: {
    sizes: string[];
    finishes: string[];
    quantities: number[];
    pages?: string[];
    pagesLabel?: string;
    bindings?: string[];
    bindingsLabel?: string;
    pricing?: ProductPricingConfig;
  };
};

export type Service = {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
};
