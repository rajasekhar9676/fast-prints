import { ProductsCatalogClient } from "@/components/products-catalog-client";
import { getCategories, getProducts } from "@/lib/cms/queries";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

type SearchPageProps = {
  params: Promise<{ query: string }>;
};

function decodeSearchSlug(raw: string): string {
  return decodeURIComponent(raw).replace(/-/g, " ").trim();
}

export async function generateMetadata({ params }: SearchPageProps): Promise<Metadata> {
  const { query } = await params;
  const term = decodeSearchSlug(query);
  return {
    title: `Search "${term}" — Printing Catalogue`,
    description: `Browse ${term} printing products at Fast Prints Bengaluru.`,
    alternates: { canonical: "/products" },
    robots: { index: false, follow: true },
  };
}

export default async function CleanSearchPage({ params }: SearchPageProps) {
  const { query } = await params;
  const term = decodeSearchSlug(query);
  const [allProducts, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <ProductsCatalogClient
      allProducts={allProducts}
      categories={categories}
      initialSearchQuery={term}
    />
  );
}
