import {
  CategoryDetailView,
  generateCategoryMetadata,
  resolveCategoryMeta,
} from "@/components/category-detail-page";
import {
  ProductDetailView,
  generateProductMetadata,
} from "@/components/product-detail-page";
import { SeoLandingView } from "@/components/seo-landing-view";
import { getCategories, getProductBySlug, getProducts, getSettings } from "@/lib/cms/queries";
import { getCustomSeoPageBySlug } from "@/lib/cms/seo-store";
import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type RootSlugPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: RootSlugPageProps): Promise<Metadata> {
  const { slug } = await params;

  const product = await getProductBySlug(slug);
  if (product) {
    return generateProductMetadata(slug);
  }

  const { standalone, master, category } = await resolveCategoryMeta(slug);
  if (standalone || master || category) {
    return generateCategoryMetadata(slug);
  }

  const customSeo = await getCustomSeoPageBySlug(slug);
  if (customSeo) {
    return resolvePageMetadata({
      path: `/${customSeo.slug}`,
      defaultTitle: customSeo.metaTitle || customSeo.h1Title,
      defaultDescription: customSeo.metaDescription || customSeo.intro,
      defaultKeywords: customSeo.keywords,
      defaultImage: customSeo.ogImage,
      canonicalPath: `/${customSeo.slug}`,
      noIndex: customSeo.noIndex,
    });
  }

  return {
    title: "Page Not Found",
    robots: { index: false, follow: false },
  };
}

export default async function RootSlugPage({ params }: RootSlugPageProps) {
  const { slug } = await params;

  // 1. Direct root SEO Product URL (e.g., fastprintsdigital.com/visiting-cards)
  const product = await getProductBySlug(slug);
  if (product) {
    return <ProductDetailView product={product} />;
  }

  // 2. Direct root SEO Category URL (e.g., fastprintsdigital.com/calendars-diaries)
  const { standalone, master, category } = await resolveCategoryMeta(slug);
  if (standalone || master || category) {
    return <CategoryDetailView rawSlug={slug} />;
  }

  // 3. Custom SEO Landing Page URL (e.g., fastprintsdigital.com/best-printer-shop-in-bangalore)
  const customSeo = await getCustomSeoPageBySlug(slug);
  if (customSeo) {
    const [products, categories, settings] = await Promise.all([
      getProducts(),
      getCategories(),
      getSettings(),
    ]);
    return (
      <SeoLandingView
        page={customSeo}
        products={products}
        categories={categories}
        settings={settings}
      />
    );
  }

  notFound();
}
