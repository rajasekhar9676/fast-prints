import { MASTER_CATEGORIES, STANDALONE_CATEGORY_VIEWS } from "@/data/master-categories";
import { getCategories, getProducts } from "@/lib/cms/queries";
import { readCmsJson, writeCmsJson } from "@/lib/cms/store";
import { prisma } from "@/lib/db";
import { DEFAULT_OG_IMAGE, resolveCategoryHref } from "@/lib/seo";
import type { CustomSeoPage, SeoInventoryItem, SeoPageOverride, SeoSettings } from "@/types/seo";
import { Prisma } from "@prisma/client";
import { cache } from "react";

const SEO_CMS_FILE = "seo.json";
const SEO_DOC_ID = "seo-settings";

export const DEFAULT_LOCAL_KEYWORDS = [
  "Fast Prints Bengaluru",
  "print shop BTM Layout",
  "BTM 2nd Stage printing",
  "digital printing Bangalore",
  "same day printing Bengaluru",
];

export const defaultSeoSettings: SeoSettings = {
  googleVerification: "",
  bingVerification: "",
  defaultOgImage: DEFAULT_OG_IMAGE,
  localAreaKeywords: DEFAULT_LOCAL_KEYWORDS,
  pages: {},
  customPages: [],
};

export function sanitizeSeoSlug(raw: string): string {
  return (raw || "")
    .toLowerCase()
    .trim()
    .replace(/^\/+/, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type CoreSeoDefinition = {
  path: string;
  label: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords: string[];
  defaultFocusKeyword: string;
  defaultImage?: string;
};

export const CORE_SEO_PAGES: CoreSeoDefinition[] = [
  {
    path: "/",
    label: "Home Page",
    defaultTitle:
      "Best Print Shop in BTM Layout, Bangalore | Visiting Cards, Lanyards, Stickers & Banners",
    defaultDescription:
      "Fast Prints is a top-rated digital & offset print shop in BTM 2nd Stage, Bengaluru (opp. Metro Pillar 154). Order 350GSM visiting cards, rounded cards, stickers, roll-up standees, PVC ID cards, 20mm lanyards, invitations, calendars, diaries, personalised gifts & flex banners with same-day pickup or Bangalore delivery.",
    defaultKeywords: [
      "best print shop in BTM Layout",
      "print shop Bangalore",
      "visiting cards printing BTM",
      "same day printing Bengaluru",
      "Fast Prints Bengaluru",
    ],
    defaultFocusKeyword: "print shop in BTM Layout",
    defaultImage: DEFAULT_OG_IMAGE,
  },
  {
    path: "/products",
    label: "All Products Catalogue",
    defaultTitle: "All Printing Products & Merch Catalogue",
    defaultDescription:
      "Browse all digital printing, signage, visiting cards, stickers, roll-up standees, PVC ID cards, 20mm lanyards, holders, invitations, calendars, diaries, t-shirts & corporate gifts in Bengaluru.",
    defaultKeywords: [
      "printing products Bengaluru",
      "digital printing catalogue Bangalore",
      "custom merch BTM Layout",
    ],
    defaultFocusKeyword: "printing products Bengaluru",
  },
  {
    path: "/same-day-delivery",
    label: "Same-Day Express Delivery",
    defaultTitle: "Same Day Printing Bengaluru | Express Pickup & Delivery",
    defaultDescription:
      "Need urgent printing in Bengaluru? Order visiting cards, brochures, banners & stickers with same day delivery or BTM Stage 2 store pickup.",
    defaultKeywords: [
      "same day printing Bengaluru",
      "express printing BTM",
      "urgent print shop Bangalore",
    ],
    defaultFocusKeyword: "same day printing Bengaluru",
  },
  {
    path: "/rate-card",
    label: "Print Rate Card & Price Calculator",
    defaultTitle: "Printing Rate Card & Price Calculator Bengaluru",
    defaultDescription:
      "Compare transparent digital and offset print pricing in Bengaluru across visiting cards, flyers, stickers, bill books, standees, and corporate gifts.",
    defaultKeywords: [
      "printing rate card Bengaluru",
      "visiting card price Bangalore",
      "bulk printing price list",
    ],
    defaultFocusKeyword: "printing rate card Bengaluru",
  },
  {
    path: "/services",
    label: "Commercial Printing Services",
    defaultTitle: "Commercial Printing & Design Services Bengaluru",
    defaultDescription:
      "Explore digital printing, offset printing, large-format flex & vinyl banners, laser engraving, custom lanyards, PVC ID cards, and graphic design services at Fast Prints BTM 2nd Stage.",
    defaultKeywords: [
      "commercial printing Bengaluru",
      "offset printing BTM Layout",
      "large format flex printing Bangalore",
    ],
    defaultFocusKeyword: "commercial printing Bengaluru",
  },
  {
    path: "/corporate",
    label: "Corporate & Bulk Printing",
    defaultTitle: "Corporate & Bulk Printing Solutions Bengaluru",
    defaultDescription:
      "Wholesale & corporate printing in Bengaluru with GST invoices: bulk visiting cards, 20mm employee lanyards, PVC ID cards, custom diaries, calendars, t-shirts & event standees.",
    defaultKeywords: [
      "corporate printing Bengaluru",
      "bulk printing GST invoice Bangalore",
      "employee ID kit printing",
    ],
    defaultFocusKeyword: "corporate printing Bengaluru",
  },
  {
    path: "/about",
    label: "About Fast Prints",
    defaultTitle: "About Fast Prints — Digital & Offset Print Shop in BTM Layout, Bangalore",
    defaultDescription:
      "Fast Prints Bengaluru (BTM 2nd Stage, opp. Metro Pillar 154) is a trusted commercial digital & offset print shop serving BTM Layout, Koramangala, HSR Layout, JP Nagar, Jayanagar & Bangalore since 2018.",
    defaultKeywords: [
      "about Fast Prints Bengaluru",
      "print shop BTM 2nd Stage",
      "printing near Koramangala HSR",
    ],
    defaultFocusKeyword: "Fast Prints Bengaluru",
  },
  {
    path: "/contact",
    label: "Contact & BTM Store Location",
    defaultTitle: "Contact & Store Location — BTM 2nd Stage, Bengaluru",
    defaultDescription:
      "Visit Fast Prints Bengaluru at Landmark 15, 20th Main Rd, opp. Metro Pillar 154, BTM 2nd Stage. Call or WhatsApp +91 63669 12357 for printing & urgent orders.",
    defaultKeywords: [
      "Fast Prints contact number",
      "print shop near Metro Pillar 154 BTM",
      "Fast Prints BTM address",
    ],
    defaultFocusKeyword: "Fast Prints BTM",
  },
  {
    path: "/faq",
    label: "Printing FAQs",
    defaultTitle: "Printing FAQ — BTM Layout & Bangalore Delivery, Timings & Pricing",
    defaultDescription:
      "Answers to common printing questions at Fast Prints Bengaluru: store location in BTM 2nd Stage, Bangalore delivery charges, minimum quantities, lamination options, and GST invoices.",
    defaultKeywords: [
      "printing FAQ Bengaluru",
      "Fast Prints delivery charges",
      "artwork prepress guidelines",
    ],
    defaultFocusKeyword: "printing FAQ Bengaluru",
  },
  {
    path: "/testimonials",
    label: "Customer Reviews",
    defaultTitle: "Customer Reviews & Testimonials",
    defaultDescription:
      "Read what Bengaluru customers say about Fast Prints — visiting cards, signage, ID kits, pamphlets, and same-day print at BTM Layout.",
    defaultKeywords: [
      "Fast Prints reviews",
      "best rated print shop BTM",
      "Fast Prints testimonials Bangalore",
    ],
    defaultFocusKeyword: "Fast Prints reviews",
  },
  {
    path: "/shipping",
    label: "Delivery & Pickup Policy",
    defaultTitle: "Bangalore Delivery & Store Pickup Policy",
    defaultDescription:
      "Fast Prints Bengaluru delivery timings, BTM 2nd Stage store pickup hours (10 AM – 7 PM), same-day dispatch rules, and Bangalore local delivery charges.",
    defaultKeywords: [
      "Bangalore print delivery",
      "same day store pickup BTM",
      "Fast Prints dispatch hours",
    ],
    defaultFocusKeyword: "Bangalore print delivery",
  },
  {
    path: "/privacy",
    label: "Privacy Policy",
    defaultTitle: "Privacy Policy",
    defaultDescription:
      "How Fast Prints Bengaluru collects, uses, and protects your order details and uploaded print artwork.",
    defaultKeywords: ["Fast Prints privacy policy"],
    defaultFocusKeyword: "Fast Prints privacy",
  },
  {
    path: "/terms",
    label: "Terms of Service",
    defaultTitle: "Terms of Service",
    defaultDescription:
      "Terms of service, artwork approval, production timelines, and order policies for Fast Prints Bengaluru.",
    defaultKeywords: ["Fast Prints terms of service"],
    defaultFocusKeyword: "Fast Prints terms",
  },
];

export function normalizeSeoPath(rawPath: string): string {
  const trimmed = (rawPath || "").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, "") || "/";
}

function normalizeCustomPage(raw: unknown): CustomSeoPage | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Partial<CustomSeoPage>;
  const slug = sanitizeSeoSlug(obj.slug || "");
  if (!slug) return null;

  return {
    id: typeof obj.id === "string" && obj.id.trim() ? obj.id.trim() : crypto.randomUUID(),
    slug,
    h1Title: typeof obj.h1Title === "string" ? obj.h1Title.trim() : slug.replace(/-/g, " "),
    intro: typeof obj.intro === "string" ? obj.intro.trim() : "",
    bodyContent: typeof obj.bodyContent === "string" ? obj.bodyContent.trim() : "",
    targetArea: typeof obj.targetArea === "string" ? obj.targetArea.trim() : "Bengaluru",
    highlights: Array.isArray(obj.highlights)
      ? obj.highlights.map((h) => String(h).trim()).filter(Boolean)
      : [],
    linkedProductSlugs: Array.isArray(obj.linkedProductSlugs)
      ? obj.linkedProductSlugs.map((s) => String(s).trim()).filter(Boolean)
      : [],
    linkedCategorySlugs: Array.isArray(obj.linkedCategorySlugs)
      ? obj.linkedCategorySlugs.map((s) => String(s).trim()).filter(Boolean)
      : [],
    metaTitle: typeof obj.metaTitle === "string" ? obj.metaTitle.trim() : "",
    metaDescription: typeof obj.metaDescription === "string" ? obj.metaDescription.trim() : "",
    focusKeyword: typeof obj.focusKeyword === "string" ? obj.focusKeyword.trim() : "",
    keywords: Array.isArray(obj.keywords)
      ? obj.keywords.map((k) => String(k).trim()).filter(Boolean)
      : [],
    ogImage: typeof obj.ogImage === "string" ? obj.ogImage.trim() : "",
    showInFooter: Boolean(obj.showInFooter),
    noIndex: Boolean(obj.noIndex),
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : undefined,
  };
}

function normalizeSeoSettings(raw: unknown): SeoSettings {
  if (!raw || typeof raw !== "object") return { ...defaultSeoSettings, pages: {}, customPages: [] };
  const obj = raw as Partial<SeoSettings>;
  const normalizedPages: Record<string, SeoPageOverride> = {};

  if (obj.pages && typeof obj.pages === "object") {
    for (const [key, entry] of Object.entries(obj.pages)) {
      if (!entry || typeof entry !== "object") continue;
      const path = normalizeSeoPath(entry.path || key);
      normalizedPages[path] = {
        path,
        metaTitle: typeof entry.metaTitle === "string" ? entry.metaTitle : "",
        metaDescription: typeof entry.metaDescription === "string" ? entry.metaDescription : "",
        keywords: Array.isArray(entry.keywords)
          ? entry.keywords.map((k) => String(k).trim()).filter(Boolean)
          : [],
        focusKeyword: typeof entry.focusKeyword === "string" ? entry.focusKeyword : "",
        ogImage: typeof entry.ogImage === "string" ? entry.ogImage : "",
        canonicalPath: typeof entry.canonicalPath === "string" ? entry.canonicalPath : "",
        noIndex: Boolean(entry.noIndex),
        updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : undefined,
      };
    }
  }

  const seenCustom = new Set<string>();
  const normalizedCustomPages: CustomSeoPage[] = [];
  if (Array.isArray(obj.customPages)) {
    for (const item of obj.customPages) {
      const clean = normalizeCustomPage(item);
      if (clean && !seenCustom.has(clean.slug)) {
        seenCustom.add(clean.slug);
        normalizedCustomPages.push(clean);
      }
    }
  }

  return {
    googleVerification: typeof obj.googleVerification === "string" ? obj.googleVerification : "",
    bingVerification: typeof obj.bingVerification === "string" ? obj.bingVerification : "",
    defaultOgImage:
      typeof obj.defaultOgImage === "string" && obj.defaultOgImage.trim()
        ? obj.defaultOgImage
        : DEFAULT_OG_IMAGE,
    localAreaKeywords: Array.isArray(obj.localAreaKeywords)
      ? obj.localAreaKeywords.map((k) => String(k).trim()).filter(Boolean)
      : DEFAULT_LOCAL_KEYWORDS,
    pages: normalizedPages,
    customPages: normalizedCustomPages,
  };
}

function hasDatabaseUrl(): boolean {
  const url =
    process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL;
  if (!url) return false;
  const g = globalThis as unknown as {
    __fastprintsCmsDbState?: { healthy: boolean; lastCheck: number };
  };
  const state = g.__fastprintsCmsDbState;
  if (state && !state.healthy && Date.now() - state.lastCheck < 120_000) {
    return false;
  }
  return true;
}

export async function getCustomSeoPageBySlug(slug: string): Promise<CustomSeoPage | undefined> {
  const clean = sanitizeSeoSlug(slug);
  if (!clean) return undefined;
  const seo = await getSeoSettings();
  return seo.customPages.find((p) => p.slug === clean);
}

export const getSeoSettings = cache(async (): Promise<SeoSettings> => {
  if (hasDatabaseUrl()) {
    try {
      const doc = await prisma.cmsDocument.findUnique({ where: { id: SEO_DOC_ID } });
      if (doc?.content) {
        return normalizeSeoSettings(doc.content);
      }
    } catch {
      // Fallback to local JSON store seamlessly
    }
  }

  const json = await readCmsJson<SeoSettings>(SEO_CMS_FILE);
  return normalizeSeoSettings(json);
});

export async function saveSeoSettings(next: SeoSettings): Promise<SeoSettings> {
  const clean = normalizeSeoSettings(next);
  await writeCmsJson(SEO_CMS_FILE, clean);
  if (hasDatabaseUrl()) {
    try {
      const content = clean as unknown as Prisma.InputJsonValue;
      await prisma.cmsDocument.upsert({
        where: { id: SEO_DOC_ID },
        create: { id: SEO_DOC_ID, content },
        update: { content },
      });
    } catch {
      // Keep local JSON persisted even if DB is offline
    }
  }
  return clean;
}

export function evaluateSeoScore(params: {
  title: string;
  description: string;
  keywords: string[];
  focusKeyword?: string;
  ogImage?: string;
  noIndex?: boolean;
}): { score: number; issues: string[] } {
  if (params.noIndex) {
    return { score: 100, issues: ["Marked noindex (hidden from search engines)"] };
  }

  let score = 0;
  const issues: string[] = [];

  const titleLen = params.title.trim().length;
  if (titleLen >= 35 && titleLen <= 68) {
    score += 30;
  } else if (titleLen >= 20) {
    score += 18;
    issues.push(
      titleLen < 35 ? "Meta title is slightly short (aim 45–65 chars)" : "Meta title is long (>68 chars may truncate on Google)",
    );
  } else {
    issues.push("Add a descriptive SEO meta title (45–65 chars)");
  }

  const descLen = params.description.trim().length;
  if (descLen >= 110 && descLen <= 165) {
    score += 30;
  } else if (descLen >= 60) {
    score += 18;
    issues.push(
      descLen < 110
        ? "Meta description could be richer (aim 120–160 chars)"
        : "Meta description is long (>165 chars may truncate)",
    );
  } else {
    issues.push("Meta description is too short (<60 chars)");
  }

  if (params.keywords.length >= 3) {
    score += 15;
  } else if (params.keywords.length >= 1) {
    score += 8;
    issues.push("Add at least 3 Bengaluru + product keywords");
  } else {
    issues.push("No SEO keywords set");
  }

  const focus = (params.focusKeyword || "").trim().toLowerCase();
  if (focus) {
    const inTitle = params.title.toLowerCase().includes(focus);
    const inDesc = params.description.toLowerCase().includes(focus);
    if (inTitle && inDesc) {
      score += 15;
    } else if (inTitle || inDesc) {
      score += 8;
      issues.push("Include focus keyword in both Title and Meta Description");
    } else {
      issues.push(`Include focus keyword "${params.focusKeyword}" in Title & Description`);
    }
  } else {
    issues.push("Set a target Focus Keyword to outrank competitors");
  }

  if (params.ogImage && params.ogImage.trim()) {
    score += 10;
  } else {
    issues.push("Set an OpenGraph social share image");
  }

  return { score: Math.min(100, score), issues };
}

export async function buildSeoInventory(): Promise<{
  settings: SeoSettings;
  inventory: SeoInventoryItem[];
}> {
  const [settings, products, categories] = await Promise.all([
    getSeoSettings(),
    getProducts(),
    getCategories(),
  ]);

  const inventory: SeoInventoryItem[] = [];
  const seenPaths = new Set<string>();

  // 1. Core Static / Storefront Pages
  for (const core of CORE_SEO_PAGES) {
    const path = normalizeSeoPath(core.path);
    seenPaths.add(path);
    const override = settings.pages[path];
    const metaTitle = override?.metaTitle || core.defaultTitle;
    const metaDescription = override?.metaDescription || core.defaultDescription;
    const keywords = override?.keywords?.length ? override.keywords : core.defaultKeywords;
    const focusKeyword = override?.focusKeyword || core.defaultFocusKeyword;
    const ogImage = override?.ogImage || core.defaultImage || settings.defaultOgImage || DEFAULT_OG_IMAGE;
    const canonicalPath = override?.canonicalPath || path;
    const noIndex = Boolean(override?.noIndex);
    const { score, issues } = evaluateSeoScore({
      title: metaTitle,
      description: metaDescription,
      keywords,
      focusKeyword,
      ogImage,
      noIndex,
    });

    inventory.push({
      path,
      pageType: "core",
      label: core.label,
      hasCustomOverride: Boolean(override),
      metaTitle,
      metaDescription,
      keywords,
      focusKeyword,
      ogImage,
      canonicalPath,
      noIndex,
      defaultTitle: core.defaultTitle,
      defaultDescription: core.defaultDescription,
      defaultKeywords: core.defaultKeywords,
      defaultImage: core.defaultImage || settings.defaultOgImage || DEFAULT_OG_IMAGE,
      score,
      issues,
      updatedAt: override?.updatedAt,
    });
  }

  // 2. Category Pages
  const categoryMap = new Map<string, { name: string; tagline: string; image: string }>();
  for (const c of MASTER_CATEGORIES) {
    categoryMap.set(c.slug, { name: c.name, tagline: c.tagline, image: c.heroImage });
  }
  for (const [slug, view] of Object.entries(STANDALONE_CATEGORY_VIEWS)) {
    categoryMap.set(slug, { name: view.name, tagline: view.tagline, image: view.heroImage });
  }
  for (const c of categories) {
    if (!categoryMap.has(c.id)) {
      categoryMap.set(c.id, { name: c.name, tagline: c.tagline, image: c.image });
    }
  }

  for (const [slug, cat] of categoryMap.entries()) {
    const path = normalizeSeoPath(resolveCategoryHref(slug));
    if (seenPaths.has(path)) continue;
    seenPaths.add(path);

    const defaultTitle = `${cat.name} Printing Bengaluru`;
    const defaultDescription = `${cat.tagline || cat.name} — Order ${cat.name.toLowerCase()} in Bengaluru with high quality print finish and fast turnaround from BTM 2nd Stage.`;
    const defaultKeywords = [
      `${cat.name} printing Bengaluru`,
      `${cat.name} printing Bangalore`,
      `BTM ${cat.name}`,
      `Fast Prints ${cat.name}`,
    ];
    const defaultFocusKeyword = `${cat.name} printing Bengaluru`;
    const override = settings.pages[path];
    const metaTitle = override?.metaTitle || defaultTitle;
    const metaDescription = override?.metaDescription || defaultDescription;
    const keywords = override?.keywords?.length ? override.keywords : defaultKeywords;
    const focusKeyword = override?.focusKeyword || defaultFocusKeyword;
    const ogImage = override?.ogImage || cat.image || DEFAULT_OG_IMAGE;
    const canonicalPath = override?.canonicalPath || path;
    const noIndex = Boolean(override?.noIndex);
    const { score, issues } = evaluateSeoScore({
      title: metaTitle,
      description: metaDescription,
      keywords,
      focusKeyword,
      ogImage,
      noIndex,
    });

    inventory.push({
      path,
      pageType: "category",
      label: `Category: ${cat.name}`,
      hasCustomOverride: Boolean(override),
      metaTitle,
      metaDescription,
      keywords,
      focusKeyword,
      ogImage,
      canonicalPath,
      noIndex,
      defaultTitle,
      defaultDescription,
      defaultKeywords,
      defaultImage: cat.image || DEFAULT_OG_IMAGE,
      score,
      issues,
      updatedAt: override?.updatedAt,
    });
  }

  // 3. Product Pages
  for (const product of products) {
    const path = normalizeSeoPath(`/${product.slug}`);
    if (seenPaths.has(path)) continue;
    seenPaths.add(path);

    const defaultTitle = `${product.name} Printing in Bengaluru | From ₹${product.basePrice}`;
    const defaultDescription = `${product.shortDescription} Order ${product.name} online from Fast Prints BTM 2nd Stage, Bengaluru. Turnaround: ${product.turnaround}.`;
    const defaultKeywords = [
      `${product.name} Bengaluru`,
      `${product.name} Bangalore`,
      `${product.name} BTM Layout`,
      "Fast Prints Bengaluru",
      "custom printing Bangalore",
    ];
    const defaultFocusKeyword = `${product.name} Bengaluru`;
    const override = settings.pages[path];
    const metaTitle = override?.metaTitle || defaultTitle;
    const metaDescription = override?.metaDescription || defaultDescription;
    const keywords = override?.keywords?.length ? override.keywords : defaultKeywords;
    const focusKeyword = override?.focusKeyword || defaultFocusKeyword;
    const ogImage = override?.ogImage || product.image || DEFAULT_OG_IMAGE;
    const canonicalPath = override?.canonicalPath || path;
    const noIndex = Boolean(override?.noIndex);
    const { score, issues } = evaluateSeoScore({
      title: metaTitle,
      description: metaDescription,
      keywords,
      focusKeyword,
      ogImage,
      noIndex,
    });

    inventory.push({
      path,
      pageType: "product",
      label: product.name,
      productId: product.id,
      productSlug: product.slug,
      startingPrice: product.basePrice,
      hasCustomOverride: Boolean(override),
      metaTitle,
      metaDescription,
      keywords,
      focusKeyword,
      ogImage,
      canonicalPath,
      noIndex,
      defaultTitle,
      defaultDescription,
      defaultKeywords,
      defaultImage: product.image || DEFAULT_OG_IMAGE,
      score,
      issues,
      updatedAt: override?.updatedAt,
    });
  }

  // 4. Custom SEO Landing Pages (e.g. /best-printer-shop-in-bangalore)
  for (const cp of settings.customPages) {
    const path = normalizeSeoPath(`/${cp.slug}`);
    const override = settings.pages[path];
    const metaTitle = override?.metaTitle || cp.metaTitle || cp.h1Title;
    const metaDescription = override?.metaDescription || cp.metaDescription || cp.intro;
    const keywords = override?.keywords?.length ? override.keywords : cp.keywords;
    const focusKeyword = override?.focusKeyword || cp.focusKeyword;
    const ogImage = override?.ogImage || cp.ogImage || settings.defaultOgImage || DEFAULT_OG_IMAGE;
    const canonicalPath = override?.canonicalPath || path;
    const noIndex = Boolean(override?.noIndex ?? cp.noIndex);
    const { score, issues } = evaluateSeoScore({
      title: metaTitle,
      description: metaDescription,
      keywords,
      focusKeyword,
      ogImage,
      noIndex,
    });

    inventory.unshift({
      path,
      pageType: "custom",
      label: cp.h1Title || cp.slug,
      customSlug: cp.slug,
      hasCustomOverride: true,
      metaTitle,
      metaDescription,
      keywords,
      focusKeyword,
      ogImage,
      canonicalPath,
      noIndex,
      showInFooter: cp.showInFooter,
      defaultTitle: cp.metaTitle || cp.h1Title,
      defaultDescription: cp.metaDescription || cp.intro,
      defaultKeywords: cp.keywords,
      defaultImage: cp.ogImage || DEFAULT_OG_IMAGE,
      score,
      issues,
      updatedAt: cp.updatedAt || override?.updatedAt,
    });
  }

  return { settings, inventory };
}
