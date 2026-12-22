"use client";

import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { PricingMatrixEditor } from "@/components/admin/pricing-matrix-editor";
import { formatINR } from "@/lib/currency";
import { buildDefaultPricingConfigForProduct } from "@/lib/pricing-calculator";
import type { Product, ProductCategory, ProductPricingConfig } from "@/types/product";
import { Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type Props = {
  initialProducts: Product[];
  categories: ProductCategory[];
};

export function AdminProductsManager({ initialProducts, categories }: Props) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Quick Price Editor Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [modalBasePrice, setModalBasePrice] = useState(0);
  const [modalPricing, setModalPricing] = useState<ProductPricingConfig | null>(null);
  const [modalSaving, setModalSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const customPricedCount = useMemo(
    () => products.filter((p) => (p.options.pricing?.rules?.length ?? 0) > 0).length,
    [products],
  );
  const totalSizesCount = useMemo(
    () => products.reduce((acc, p) => acc + (p.options.sizes?.length || 0), 0),
    [products],
  );
  const totalFinishesCount = useMemo(
    () => products.reduce((acc, p) => acc + (p.options.finishes?.length || 0), 0),
    [products],
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === "all" || p.category === selectedCategory;
      const q = search.trim().toLowerCase();
      if (!q) return matchCat;

      const matchName = p.name.toLowerCase().includes(q);
      const matchSlug = p.slug.toLowerCase().includes(q);
      const matchCategory = (categoryMap.get(p.category) || "").toLowerCase().includes(q);
      const matchSizes = p.options.sizes.some((s) => s.toLowerCase().includes(q));
      const matchFinishes = p.options.finishes.some((f) => f.toLowerCase().includes(q));

      return matchCat && (matchName || matchSlug || matchCategory || matchSizes || matchFinishes);
    });
  }, [products, selectedCategory, search, categoryMap]);

  function openQuickPriceModal(product: Product) {
    setEditingProduct(product);
    setModalBasePrice(product.basePrice);
    setModalPricing(
      product.options.pricing?.rules?.length
        ? product.options.pricing
        : buildDefaultPricingConfigForProduct(product),
    );
    setModalError("");
  }

  async function handleSaveQuickPrices() {
    if (!editingProduct || !modalPricing) return;
    setModalSaving(true);
    setModalError("");

    const updatedProduct: Product = {
      ...editingProduct,
      basePrice: modalBasePrice,
      options: {
        ...editingProduct.options,
        pricing: modalPricing,
      },
    };

    try {
      const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProduct),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setModalError(data.error ?? "Failed to save prices");
        setModalSaving(false);
        return;
      }

      const saved: Product = await res.json();
      setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      setEditingProduct(null);
      router.refresh();
    } catch {
      setModalError("Network error while saving prices");
    } finally {
      setModalSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary Counters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-2xs">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-500">
            Total Products
          </span>
          <p className="mt-2 text-2xl font-black text-ink-950">{products.length}</p>
          <p className="text-[11px] text-ink-500 mt-0.5">Active storefront listings</p>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-2xs">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-500">
            Size Formats
          </span>
          <p className="mt-2 text-2xl font-black text-ink-950">{totalSizesCount}</p>
          <p className="text-[11px] text-ink-500 mt-0.5">Across all products</p>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-2xs">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-500">
            Stocks &amp; Finishes
          </span>
          <p className="mt-2 text-2xl font-black text-ink-950">{totalFinishesCount}</p>
          <p className="text-[11px] text-ink-500 mt-0.5">Paper, board &amp; lamination options</p>
        </div>

        <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-4 shadow-2xs">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-800">
            Admin Custom Rates
          </span>
          <p className="mt-2 text-2xl font-black text-ink-950">{customPricedCount}</p>
          <p className="text-[11px] text-brand-800 mt-0.5">Products edited via admin</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="panel-light p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search product, slug, or size..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-ink-200 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-400 hover:text-ink-700"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-xs sm:text-sm text-ink-800 font-semibold focus:border-brand-400 focus:outline-none"
          >
            <option value="all">All Categories ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <Link
            href="/admin/products/new"
            className="btn-primary py-2.5 text-xs sm:text-sm font-bold shrink-0"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Product
          </Link>
        </div>
      </div>

      {/* Products Table */}
      <div className="panel-light overflow-x-auto p-4">
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-ink-100">
          <span className="text-xs font-bold text-ink-600 uppercase tracking-wider">
            Showing {filteredProducts.length} of {products.length} Products
          </span>
          <span className="text-[11px] text-ink-400">
            Click &quot;Quick Prices&quot; for instant rate edits or &quot;Edit&quot; for full product details
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-12 text-center text-ink-500 space-y-2">
            <p className="font-bold text-sm">No products found matching your search</p>
            <p className="text-xs text-ink-400">Try a different keyword or clear category filters.</p>
          </div>
        ) : (
          <table className="min-w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-ink-200/80 text-ink-500 uppercase text-[11px] tracking-wider font-extrabold">
                <th className="px-3 py-3">Product</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Starting Price</th>
                <th className="px-3 py-3">Options</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filteredProducts.map((product) => {
                const hasCustomRates = (product.options.pricing?.rules?.length ?? 0) > 0;
                return (
                  <tr key={product.id} className="group hover:bg-ink-50/50 transition-colors">
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-lg border border-ink-200 bg-white object-contain p-1"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="h-10 w-10 shrink-0 rounded-lg border border-ink-200 bg-ink-100 flex items-center justify-center text-[10px] text-ink-400 font-bold">
                            IMG
                          </div>
                        )}
                        <div>
                          <p className="font-extrabold text-ink-950">{product.name}</p>
                          <p className="text-[11px] text-ink-400 font-mono">{product.slug}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 font-semibold text-ink-700">
                      <span className="inline-flex items-center rounded-md bg-ink-100/80 px-2 py-0.5 text-xs text-ink-800">
                        {categoryMap.get(product.category) ?? product.category}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      <span className="font-extrabold text-ink-950">
                        {formatINR(product.basePrice)}
                      </span>
                      {hasCustomRates ? (
                        <span className="ml-2 inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          Admin Rates
                        </span>
                      ) : null}
                    </td>

                    <td className="px-3 py-3.5">
                      <p className="text-xs font-semibold text-ink-800">
                        {product.options.sizes.length} size{product.options.sizes.length > 1 ? "s" : ""} ·{" "}
                        {product.options.finishes.length} finish{product.options.finishes.length > 1 ? "es" : ""} ·{" "}
                        {product.options.quantities.length} qty tiers
                      </p>
                      <p className="text-[11px] text-ink-500 truncate max-w-xs">
                        {product.options.sizes.slice(0, 2).join(", ")}
                      </p>
                    </td>

                    <td className="px-3 py-3.5 text-right">
                      <div className="flex flex-wrap justify-end items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openQuickPriceModal(product)}
                          className="rounded-lg bg-brand-500 hover:bg-brand-400 px-3 py-1.5 text-xs font-extrabold text-ink-950 transition cursor-pointer"
                        >
                          Quick Prices
                        </button>

                        <Link
                          href={`/admin/products/${product.id}`}
                          className="rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-800 hover:border-brand-400 hover:text-brand-800"
                        >
                          Edit
                        </Link>

                        <DeleteProductButton id={product.id} name={product.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* QUICK PRICE EDITOR MODAL */}
      {editingProduct && modalPricing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative w-full max-w-5xl rounded-2xl bg-white p-6 shadow-2xl space-y-5 border border-ink-200">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3">
              <div>
                <span className="text-xs font-bold uppercase text-brand-700">
                  Live Price Editor
                </span>
                <h3 className="text-lg font-black text-ink-950">{editingProduct.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-xl p-2 text-ink-400 hover:bg-ink-100 hover:text-ink-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <label className="block max-w-xs space-y-1 text-xs">
                <span className="font-extrabold uppercase tracking-wider text-ink-700">
                  Starting Price Shown on Cards (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={modalBasePrice}
                  onChange={(e) => setModalBasePrice(Number(e.target.value))}
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-sm font-extrabold text-ink-950 focus:border-brand-500 focus:outline-none"
                />
              </label>

              <PricingMatrixEditor
                product={{ ...editingProduct, basePrice: modalBasePrice }}
                pricing={modalPricing}
                onChange={setModalPricing}
                onUpdateBasePrice={setModalBasePrice}
              />
            </div>

            {modalError ? <p className="text-xs font-bold text-red-600">{modalError}</p> : null}

            <div className="flex items-center justify-between gap-3 border-t border-ink-100 pt-3">
              <Link
                href={`/admin/products/${editingProduct.id}`}
                className="text-xs font-bold text-ink-600 hover:text-ink-950 underline"
              >
                Open Full Product Form (Edit Sizes / Images / Description) →
              </Link>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="btn-secondary py-2 px-4 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={modalSaving}
                  onClick={handleSaveQuickPrices}
                  className="btn-primary py-2 px-5 text-xs font-bold disabled:opacity-50"
                >
                  {modalSaving ? "Saving Live Prices…" : "Save Live Prices"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
