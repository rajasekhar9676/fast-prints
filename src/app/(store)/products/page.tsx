import { ProductsCatalogClient } from "@/components/products-catalog-client";
import { getCategories, getProducts } from "@/lib/cms/queries";
import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/products",
    defaultTitle: "All Printing Products & Merch Catalogue",
    defaultDescription:
      "Browse all digital printing, signage, visiting cards, stickers, roll-up standees, PVC ID cards, 20mm lanyards, holders, invitations, calendars, diaries, t-shirts & corporate gifts in Bengaluru.",
  });
}

export default async function ProductsPage() {
  const [allProducts, categories] = await Promise.all([getProducts(), getCategories()]);

  return <ProductsCatalogClient allProducts={allProducts} categories={categories} />;
}
