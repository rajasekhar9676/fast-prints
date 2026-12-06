import {
  CategoryDetailView,
  generateCategoryMetadata,
  resolveCategoryMeta,
} from "@/components/category-detail-page";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

type CategoryPageProps = {
  params: Promise<{ categorySlug: string }>;
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  return generateCategoryMetadata(categorySlug);
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { categorySlug } = await params;
  const { resolvedSlug, standalone, master, category } = await resolveCategoryMeta(categorySlug);

  if (!category && !master && !standalone) {
    notFound();
  }

  // Canonicalize all non-colliding categories directly to root (no /category/ prefix needed!)
  if (resolvedSlug !== "visiting-cards") {
    permanentRedirect(`/${resolvedSlug}`);
  }

  return <CategoryDetailView rawSlug={categorySlug} />;
}
