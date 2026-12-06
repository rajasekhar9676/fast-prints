import {
  CategoryDetailView,
  generateCategoryMetadata,
  resolveCategoryMeta,
} from "@/components/category-detail-page";
import {
  ProductDetailView,
  generateProductMetadata,
} from "@/components/product-detail-page";
import { getProductBySlug } from "@/lib/cms/queries";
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
  return generateCategoryMetadata(slug);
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

  notFound();
}
