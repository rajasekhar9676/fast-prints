import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/cms/queries";
import { getSeoSettings, normalizeSeoPath } from "@/lib/cms/seo-store";
import { MASTER_CATEGORIES, STANDALONE_CATEGORY_VIEWS } from "@/data/master-categories";
import { absoluteUrl, resolveCategoryHref } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, seo] = await Promise.all([
    getProducts(),
    getCategories(),
    getSeoSettings(),
  ]);

  const isIndexed = (rawPath: string) => !seo.pages[normalizeSeoPath(rawPath)]?.noIndex;

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: absoluteUrl("/products"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/same-day-delivery"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/rate-card"), lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: absoluteUrl("/services"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/corporate"), lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: absoluteUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/faq"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/shipping"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/testimonials"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];

  const categorySlugs = new Set<string>();
  for (const m of MASTER_CATEGORIES) {
    categorySlugs.add(m.slug);
  }
  for (const slug of Object.keys(STANDALONE_CATEGORY_VIEWS)) {
    categorySlugs.add(slug);
  }
  for (const c of categories) {
    categorySlugs.add(c.id);
  }

  const categoryRoutes: MetadataRoute.Sitemap = Array.from(categorySlugs).map((slug) => ({
    url: absoluteUrl(resolveCategoryHref(slug)),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: absoluteUrl(`/${product.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: product.popular ? 0.9 : 0.8,
  }));

  const customSeoRoutes: MetadataRoute.Sitemap = (seo.customPages || []).map((cp) => ({
    url: absoluteUrl(`/${cp.slug}`),
    lastModified: cp.updatedAt ? new Date(cp.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...customSeoRoutes].filter(
    (entry) => {
      const pathname = entry.url.replace(/^https?:\/\/[^/]+/, "") || "/";
      return isIndexed(pathname);
    },
  );
}
