import { SeoManager } from "@/components/admin/seo-manager";
import { getCategories, getProducts } from "@/lib/cms/queries";
import { buildSeoInventory } from "@/lib/cms/seo-store";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function AdminSeoPage({ searchParams }: PageProps) {
  const [{ settings, inventory }, products, categories, params] = await Promise.all([
    buildSeoInventory(),
    getProducts(),
    getCategories(),
    searchParams,
  ]);

  const productOptions = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    basePrice: p.basePrice,
  }));

  const categoryOptions = categories.map((c) => ({
    id: c.id,
    name: c.name,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-600">
          Search Engine Optimization &amp; URL Studio
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
          SEO &amp; Custom URLs
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Create custom SEO URLs (like <span className="font-mono">/best-printer-shop-in-bangalore</span>), link store products &amp; categories, and edit Google metadata for every page.
        </p>
      </div>

      <SeoManager
        initialSettings={settings}
        initialInventory={inventory}
        productOptions={productOptions}
        categoryOptions={categoryOptions}
        siteUrl={SITE_URL}
        initialQuery={params.q || ""}
      />
    </div>
  );
}
