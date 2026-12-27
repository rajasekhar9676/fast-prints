export type SeoPageType = "core" | "category" | "product" | "custom";

export type SeoPageOverride = {
  path: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  focusKeyword?: string;
  ogImage?: string;
  canonicalPath?: string;
  noIndex?: boolean;
  updatedAt?: string;
};

export type CustomSeoPage = {
  id: string;
  slug: string; // e.g. "best-printer-shop-in-bangalore"
  h1Title: string;
  intro: string;
  bodyContent: string;
  targetArea: string;
  highlights: string[];
  linkedProductSlugs: string[];
  linkedCategorySlugs: string[];
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  keywords: string[];
  ogImage?: string;
  showInFooter: boolean;
  noIndex?: boolean;
  updatedAt?: string;
};

export type SeoSettings = {
  googleVerification?: string;
  bingVerification?: string;
  defaultOgImage?: string;
  localAreaKeywords?: string[];
  pages: Record<string, SeoPageOverride>;
  customPages: CustomSeoPage[];
};

export type SeoInventoryItem = {
  path: string;
  pageType: SeoPageType;
  label: string;
  productId?: string;
  productSlug?: string;
  customSlug?: string;
  startingPrice?: number;
  hasCustomOverride: boolean;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  focusKeyword: string;
  ogImage: string;
  canonicalPath: string;
  noIndex: boolean;
  showInFooter?: boolean;
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords: string[];
  defaultImage: string;
  score: number;
  issues: string[];
  updatedAt?: string;
};
