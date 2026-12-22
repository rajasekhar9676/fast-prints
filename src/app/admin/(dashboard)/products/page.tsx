import { getCategories, getProducts } from "@/lib/cms/queries";
import { AdminProductsManager } from "@/components/admin/admin-products-manager";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-600">
            Catalogue &amp; Rates
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            Products &amp; Live Pricing
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Edit any product&apos;s prices, sizes, finishes, and quantity tiers directly — updates apply live on the website.
          </p>
        </div>
      </div>

      <AdminProductsManager initialProducts={products} categories={categories} />
    </div>
  );
}
