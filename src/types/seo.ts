export type SeoPageType = "core" | "category" | "product";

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

export type SeoSettings = {
  googleVerification?: string;
  bingVerification?: string;
  defaultOgImage?: string;
  localAreaKeywords?: string[];
  pages: Record<string, SeoPageOverride>;
};

export type SeoInventoryItem = {
  path: string;
  pageType: SeoPageType;
  label: string;
  productId?: string;
  productSlug?: string;
  startingPrice?: number;
  hasCustomOverride: boolean;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  focusKeyword: string;
  ogImage: string;
  canonicalPath: string;
  noIndex: boolean;
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords: string[];
  defaultImage: string;
  score: number;
  issues: string[];
  updatedAt?: string;
};
