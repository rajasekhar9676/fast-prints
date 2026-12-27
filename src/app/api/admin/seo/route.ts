import { requireAdminApi } from "@/lib/cms/api-auth";
import {
  buildSeoInventory,
  getSeoSettings,
  normalizeSeoPath,
  saveSeoSettings,
} from "@/lib/cms/seo-store";
import type { SeoPageOverride, SeoSettings } from "@/types/seo";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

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
