import { MASTER_CATEGORIES, STANDALONE_CATEGORY_VIEWS } from "@/data/master-categories";
import { requireAdminApi } from "@/lib/cms/api-auth";
import { getCategories, getProducts } from "@/lib/cms/queries";
import {
  buildSeoInventory,
  getSeoSettings,
  normalizeSeoPath,
  sanitizeSeoSlug,
  saveSeoSettings,
} from "@/lib/cms/seo-store";
import type { CustomSeoPage, SeoPageOverride, SeoSettings } from "@/types/seo";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const RESERVED_SLUGS = new Set([
  "about",
  "account",
  "admin",
  "api",
  "cart",
  "category",
  "checkout",
  "contact",
  "corporate",
  "faq",
  "login",
  "maintenance",
  "privacy",
  "products",
  "rate-card",
  "same-day-delivery",
  "search",
  "services",
  "shipping",
  "signup",
  "terms",
  "testimonials",
  "uploads",
  "sitemap.xml",
  "robots.txt",
]);

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const result = await buildSeoInventory();
  return NextResponse.json(result);
}

type PutBody = {
  googleVerification?: string;
  bingVerification?: string;
  defaultOgImage?: string;
  localAreaKeywords?: string[];
  page?: SeoPageOverride;
  deletePath?: string;
  customPage?: Partial<CustomSeoPage> & { previousSlug?: string };
  deleteCustomSlug?: string;
};

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = (await request.json()) as PutBody;
    const current = await getSeoSettings();

    const nextSettings: SeoSettings = {
      ...current,
      googleVerification:
        body.googleVerification !== undefined
          ? body.googleVerification.trim()
          : current.googleVerification,
      bingVerification:
        body.bingVerification !== undefined
          ? body.bingVerification.trim()
          : current.bingVerification,
      defaultOgImage:
        body.defaultOgImage !== undefined ? body.defaultOgImage.trim() : current.defaultOgImage,
      localAreaKeywords: Array.isArray(body.localAreaKeywords)
        ? body.localAreaKeywords.map((k) => String(k).trim()).filter(Boolean)
        : current.localAreaKeywords,
      pages: { ...current.pages },
      customPages: [...(current.customPages || [])],
    };

    const pathsToRevalidate = new Set<string>(["/", "/sitemap.xml", "/admin/seo"]);

    if (body.deletePath) {
      const cleanPath = normalizeSeoPath(body.deletePath);
      delete nextSettings.pages[cleanPath];
      pathsToRevalidate.add(cleanPath);
    }

    if (body.page && body.page.path) {
      const cleanPath = normalizeSeoPath(body.page.path);
      nextSettings.pages[cleanPath] = {
        path: cleanPath,
        metaTitle: (body.page.metaTitle ?? "").trim(),
        metaDescription: (body.page.metaDescription ?? "").trim(),
        keywords: Array.isArray(body.page.keywords)
          ? body.page.keywords.map((k) => String(k).trim()).filter(Boolean)
          : [],
        focusKeyword: (body.page.focusKeyword ?? "").trim(),
        ogImage: (body.page.ogImage ?? "").trim(),
        canonicalPath: (body.page.canonicalPath ?? "").trim(),
        noIndex: Boolean(body.page.noIndex),
        updatedAt: new Date().toISOString(),
      };
      pathsToRevalidate.add(cleanPath);
      if (cleanPath !== "/" && !cleanPath.startsWith("/category/")) {
        pathsToRevalidate.add(`/products${cleanPath}`);
      }

      // Keep customPage meta fields synced if editing via Edit SEO modal
      const customSlug = cleanPath.replace(/^\//, "");
      const customIdx = nextSettings.customPages.findIndex((p) => p.slug === customSlug);
      if (customIdx !== -1) {
        nextSettings.customPages[customIdx] = {
          ...nextSettings.customPages[customIdx],
          metaTitle: nextSettings.pages[cleanPath].metaTitle,
          metaDescription: nextSettings.pages[cleanPath].metaDescription,
          focusKeyword: nextSettings.pages[cleanPath].focusKeyword || "",
          keywords: nextSettings.pages[cleanPath].keywords,
          ogImage: nextSettings.pages[cleanPath].ogImage,
          noIndex: nextSettings.pages[cleanPath].noIndex,
          updatedAt: new Date().toISOString(),
        };
      }
    }

    if (body.deleteCustomSlug) {
      const cleanDel = sanitizeSeoSlug(body.deleteCustomSlug);
      nextSettings.customPages = nextSettings.customPages.filter((p) => p.slug !== cleanDel);
      delete nextSettings.pages[`/${cleanDel}`];
      pathsToRevalidate.add(`/${cleanDel}`);
    }

    if (body.customPage) {
      const raw = body.customPage;
      const slug = sanitizeSeoSlug(raw.slug || raw.h1Title || "");
      if (!slug) {
        return NextResponse.json(
          { error: "Please enter a valid Custom URL Slug (e.g. best-printer-shop-in-bangalore)." },
          { status: 400 },
        );
      }
      if (RESERVED_SLUGS.has(slug)) {
        return NextResponse.json(
          { error: `The URL "/${slug}" is reserved by the website. Use a different slug.` },
          { status: 409 },
        );
      }

      const [products, categories] = await Promise.all([getProducts(), getCategories()]);
      if (products.some((p) => p.slug === slug)) {
        return NextResponse.json(
          { error: `URL "/${slug}" already belongs to a product page.` },
          { status: 409 },
        );
      }
      const isCat =
        MASTER_CATEGORIES.some((m) => m.slug === slug) ||
        Boolean(STANDALONE_CATEGORY_VIEWS[slug]) ||
        categories.some((c) => c.id === slug);
      if (isCat && slug !== "visiting-cards") {
        return NextResponse.json(
          { error: `URL "/${slug}" already belongs to a category page.` },
          { status: 409 },
        );
      }

      const prevSlug = raw.previousSlug ? sanitizeSeoSlug(raw.previousSlug) : undefined;
      const duplicate = nextSettings.customPages.find(
        (p) => p.slug === slug && p.slug !== prevSlug && p.id !== raw.id,
      );
      if (duplicate) {
        return NextResponse.json(
          { error: `Custom SEO URL "/${slug}" already exists.` },
          { status: 409 },
        );
      }

      const h1Title = (raw.h1Title || "").trim() || slug.replace(/-/g, " ");
      const intro =
        (raw.intro || "").trim() ||
        `Trusted digital and offset printing at Fast Prints, BTM 2nd Stage, Bengaluru.`;
      const newPage: CustomSeoPage = {
        id: raw.id && raw.id.trim() ? raw.id.trim() : crypto.randomUUID(),
        slug,
        h1Title,
        intro,
        bodyContent: (raw.bodyContent || "").trim(),
        targetArea: (raw.targetArea || "").trim() || "Bengaluru",
        highlights: Array.isArray(raw.highlights)
          ? raw.highlights.map((h) => String(h).trim()).filter(Boolean)
          : [],
        linkedProductSlugs: Array.isArray(raw.linkedProductSlugs)
          ? raw.linkedProductSlugs.map((s) => String(s).trim()).filter(Boolean)
          : [],
        linkedCategorySlugs: Array.isArray(raw.linkedCategorySlugs)
          ? raw.linkedCategorySlugs.map((s) => String(s).trim()).filter(Boolean)
          : [],
        metaTitle: (raw.metaTitle || "").trim() || h1Title,
        metaDescription: (raw.metaDescription || "").trim() || intro,
        focusKeyword: (raw.focusKeyword || "").trim() || h1Title,
        keywords: Array.isArray(raw.keywords)
          ? raw.keywords.map((k) => String(k).trim()).filter(Boolean)
          : [],
        ogImage: (raw.ogImage || "").trim(),
        showInFooter: raw.showInFooter !== undefined ? Boolean(raw.showInFooter) : true,
        noIndex: Boolean(raw.noIndex),
        updatedAt: new Date().toISOString(),
      };

      const targetMatch = prevSlug || slug;
      const existingIdx = nextSettings.customPages.findIndex(
        (p) => p.slug === targetMatch || p.id === newPage.id,
      );
      if (existingIdx !== -1) {
        nextSettings.customPages[existingIdx] = newPage;
      } else {
        nextSettings.customPages.unshift(newPage);
      }

      if (prevSlug && prevSlug !== slug) {
        delete nextSettings.pages[`/${prevSlug}`];
        pathsToRevalidate.add(`/${prevSlug}`);
      }
      nextSettings.pages[`/${slug}`] = {
        path: `/${slug}`,
        metaTitle: newPage.metaTitle,
        metaDescription: newPage.metaDescription,
        focusKeyword: newPage.focusKeyword,
        keywords: newPage.keywords,
        ogImage: newPage.ogImage || "",
        canonicalPath: `/${slug}`,
        noIndex: Boolean(newPage.noIndex),
        updatedAt: newPage.updatedAt,
      };
      pathsToRevalidate.add(`/${slug}`);
    }

    await saveSeoSettings(nextSettings);

    for (const p of pathsToRevalidate) {
      revalidatePath(p);
    }
    revalidatePath("/", "layout");

    const updated = await buildSeoInventory();
    return NextResponse.json(updated);
  } catch (err) {
    console.error("[PUT /api/admin/seo] Error:", err);
    return NextResponse.json({ error: "Failed to save SEO metadata." }, { status: 500 });
  }
}
