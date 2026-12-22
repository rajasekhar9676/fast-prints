"use client";

import {
  PricingMatrixEditor,
  syncPricingWithOptions,
} from "@/components/admin/pricing-matrix-editor";
import { buildDefaultPricingConfigForProduct } from "@/lib/pricing-calculator";
import type { Product, ProductCategory, ProductPricingConfig } from "@/types/product";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";

const inputClass =
  "w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm shadow-2xs focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15";

type ProductFormProps = {
  product: Product;
  categories: ProductCategory[];
  mode: "create" | "edit";
};

const COMMON_SIZE_PRESETS = [
  'Standard (3.5 x 2 in)',
  'Rounded (3.5 x 2 in)',
  "A4 (210 x 297 mm)",
  "A3 (297 x 420 mm)",
  "A5 (148 x 210 mm)",
  '9" x 4.5"',
  '5" x 7"',
  '9" x 6"',
  '12" x 18"',
  '18" x 24"',
  "2 x 3 ft",
  "3 x 2 ft",
  "5 x 3 ft",
  "6 x 3 ft",
  "Custom Sq. Ft.",
];

const COMMON_FINISH_PRESETS = [
  "No Lamination (Plain 350GSM)",
  "Matt Lamination (350GSM)",
  "Gloss Lamination (350GSM)",
  "100GSM Executive Bond Paper",
  "100GSM Sunshine Paper",
  "130GSM Art Paper",
  "170GSM Art Paper",
  "5mm Sunboard with Vinyl Sticker",
  "Photomatt PP Film with Matte Finish",
  "Black Back Banner",
];

const COMMON_QUANTITY_PRESETS = [1, 2, 5, 10, 25, 50, 100, 200, 300, 400, 500, 1000];

function splitList(value: string) {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ProductForm({ product, categories, mode }: ProductFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<Product>(product);

  const [sizesList, setSizesList] = useState<string[]>(
    product.options.sizes.length ? product.options.sizes : ["Standard"],
  );
  const [finishesList, setFinishesList] = useState<string[]>(
    product.options.finishes.length ? product.options.finishes : ["Standard"],
  );
  const [quantitiesList, setQuantitiesList] = useState<number[]>(
    product.options.quantities.length ? product.options.quantities : [100, 250, 500],
  );

  const [pricingConfig, setPricingConfig] = useState<ProductPricingConfig>(() =>
    product.options.pricing?.rules?.length
      ? product.options.pricing
      : buildDefaultPricingConfigForProduct(product),
  );

  const [customSizeInput, setCustomSizeInput] = useState("");
  const [customFinishInput, setCustomFinishInput] = useState("");
  const [customQtyInput, setCustomQtyInput] = useState("");

  const [highlights, setHighlights] = useState((product.highlights ?? []).join(", "));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const draftProduct = useMemo<Product>(
    () => ({
      ...form,
      options: {
        sizes: sizesList.length ? sizesList : ["Standard"],
        finishes: finishesList.length ? finishesList : ["Standard"],
        quantities: quantitiesList.length ? quantitiesList : [1],
        pricing: pricingConfig,
      },
    }),
    [form, sizesList, finishesList, quantitiesList, pricingConfig],
  );

  useEffect(() => {
    setPricingConfig((prev) =>
      syncPricingWithOptions(
        {
          ...form,
          options: {
            sizes: sizesList.length ? sizesList : ["Standard"],
            finishes: finishesList.length ? finishesList : ["Standard"],
            quantities: quantitiesList.length ? quantitiesList : [1],
          },
        },
        prev,
      ),
    );
  }, [sizesList, finishesList, quantitiesList, form.slug]);

  function addSize(size: string) {
    const s = size.trim();
    if (!s || sizesList.includes(s)) return;
    setSizesList([...sizesList, s]);
    setCustomSizeInput("");
  }

  function removeSize(size: string) {
    if (sizesList.length <= 1) return;
    setSizesList(sizesList.filter((item) => item !== size));
  }

  function addFinish(finish: string) {
    const f = finish.trim();
    if (!f || finishesList.includes(f)) return;
    setFinishesList([...finishesList, f]);
    setCustomFinishInput("");
  }

  function removeFinish(finish: string) {
    if (finishesList.length <= 1) return;
    setFinishesList(finishesList.filter((item) => item !== finish));
  }

  function addQuantity(qty: number) {
    if (!Number.isFinite(qty) || qty <= 0 || quantitiesList.includes(qty)) return;
    setQuantitiesList([...quantitiesList, qty].sort((a, b) => a - b));
    setCustomQtyInput("");
  }

  function removeQuantity(qty: number) {
    if (quantitiesList.length <= 1) return;
    setQuantitiesList(quantitiesList.filter((q) => q !== qty));
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };

      if (!res.ok || !data.url) {
        setError(data.error ?? "Image upload failed");
        setUploading(false);
        return;
      }

      setForm((prev) => ({ ...prev, image: data.url! }));
    } catch {
      setError("Error uploading image file");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload: Product = {
      ...form,
      highlights: splitList(highlights),
      options: {
        sizes: sizesList.length ? sizesList : ["Standard"],
        finishes: finishesList.length ? finishesList : ["Standard"],
        quantities: quantitiesList.length ? quantitiesList : [1],
        pricing: pricingConfig,
      },
    };

    const url = mode === "create" ? "/api/admin/products" : `/api/admin/products/${product.id}`;
    const method = mode === "create" ? "POST" : "PUT";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Could not save product");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="panel-light space-y-6 p-6 md:p-8">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block space-y-1.5 text-sm">
          <span className="font-extrabold text-ink-900">Product Name</span>
          <input
            className={inputClass}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Visiting Cards, PVC ID Cards..."
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-extrabold text-ink-900">URL Slug</span>
          <input
            className={inputClass}
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="e.g. visiting-cards"
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-extrabold text-ink-900">Category</span>
          <select
            className={inputClass}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as Product["category"] })}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-extrabold text-ink-900">Starting Price Shown on Cards (₹)</span>
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.basePrice}
            onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
            required
          />
        </label>

        {/* Product Image Upload */}
        <div className="space-y-3 rounded-2xl border border-ink-200 bg-ink-50/60 p-4 md:col-span-2">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-ink-950 text-sm">Product Image</span>
            <span className="text-xs text-ink-500 font-medium">Upload File or Enter Path</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-ink-700 mb-1">
                  Upload Image File
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="w-full text-xs text-ink-700 file:mr-3 file:rounded-xl file:border-0 file:bg-ink-950 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-brand-500 hover:file:text-ink-950 file:cursor-pointer"
                />
                {uploading ? (
                  <p className="mt-1 text-xs text-brand-600 font-bold">Uploading file…</p>
                ) : null}
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 mb-1">
                  Image Path / URL
                </label>
                <input
                  className={inputClass}
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="/images/products/..."
                  required
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-ink-200 bg-white p-2">
              <p className="text-[10px] font-bold uppercase text-ink-400 mb-1">Preview</p>
              {form.image ? (
                <img
                  src={form.image}
                  alt="Preview"
                  className="h-20 w-20 object-contain rounded-lg border border-ink-100 p-1"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="h-20 w-20 rounded-lg bg-ink-100 flex items-center justify-center text-[10px] text-ink-400">
                  No Image
                </div>
              )}
            </div>
          </div>
        </div>

        <label className="block space-y-1.5 text-sm md:col-span-2">
          <span className="font-extrabold text-ink-900">Short Summary</span>
          <input
            className={inputClass}
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm md:col-span-2">
          <span className="font-extrabold text-ink-900">Full Description &amp; Specs</span>
          <textarea
            className={`${inputClass} min-h-24`}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-extrabold text-ink-900">Turnaround Time</span>
          <input
            className={inputClass}
            value={form.turnaround}
            onChange={(e) => setForm({ ...form, turnaround: e.target.value })}
            placeholder="e.g. Same-day or 2–3 days"
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-extrabold text-ink-900">Product Badge (Optional)</span>
          <input
            className={inputClass}
            value={form.badge ?? ""}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            placeholder="e.g. Bestseller, New 2027"
          />
        </label>

        <label className="block space-y-1.5 text-sm md:col-span-2">
          <span className="font-extrabold text-ink-900">Highlights (comma separated)</span>
          <input
            className={inputClass}
            value={highlights}
            onChange={(e) => setHighlights(e.target.value)}
            placeholder="GST Invoice, Prepress Checked, 300GSM Board"
          />
        </label>
      </div>

      {/* Size, Finish & Quantity Options */}
      <div className="space-y-5 rounded-2xl border border-brand-300/60 bg-brand-50/15 p-5 md:p-6">
        <div className="border-b border-ink-100 pb-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
            Sizes, Materials &amp; Pricing Matrix
          </span>
          <h3 className="text-lg font-black text-ink-950">
            Options &amp; Customer Rate Sheet
          </h3>
          <p className="text-xs text-ink-600 mt-0.5">
            Update sizes, materials, batch quantities, and per-unit or per-sq.ft rates below.
          </p>
        </div>

        {/* 1. SIZES */}
        <div className="space-y-3 rounded-xl border border-ink-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-ink-900">
              Sizes ({sizesList.length})
            </span>
            <span className="text-[11px] text-ink-500">Click x to remove</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {sizesList.map((size) => (
              <span
                key={size}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-3 py-1.5 text-xs font-extrabold text-ink-950"
              >
                {size}
                <button
                  type="button"
                  onClick={() => removeSize(size)}
                  className="hover:text-red-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add custom size (e.g. A4, 12x18, 2x3 ft)..."
              value={customSizeInput}
              onChange={(e) => setCustomSizeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSize(customSizeInput);
                }
              }}
              className="flex-1 rounded-xl border border-ink-200 bg-ink-50/50 px-3.5 py-2 text-xs sm:text-sm focus:border-brand-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addSize(customSizeInput)}
              className="btn-primary py-2 px-4 text-xs font-bold shrink-0"
            >
              + Add Size
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {COMMON_SIZE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => addSize(preset)}
                className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:border-brand-400 hover:bg-brand-50 cursor-pointer"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>

        {/* 2. FINISHES */}
        <div className="space-y-3 rounded-xl border border-ink-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-ink-900">
              Materials &amp; Finishes ({finishesList.length})
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {finishesList.map((finish) => (
              <span
                key={finish}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-200 px-3 py-1.5 text-xs font-extrabold text-amber-950"
              >
                {finish}
                <button
                  type="button"
                  onClick={() => removeFinish(finish)}
                  className="hover:text-red-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add custom material or finish..."
              value={customFinishInput}
              onChange={(e) => setCustomFinishInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addFinish(customFinishInput);
                }
              }}
              className="flex-1 rounded-xl border border-ink-200 bg-ink-50/50 px-3.5 py-2 text-xs sm:text-sm focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addFinish(customFinishInput)}
              className="rounded-xl bg-amber-500 text-ink-950 px-4 py-2 text-xs font-extrabold hover:bg-amber-400 cursor-pointer"
            >
              + Add Finish
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {COMMON_FINISH_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => addFinish(preset)}
                className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:border-amber-400 hover:bg-amber-50 cursor-pointer"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>

        {/* 3. QUANTITIES */}
        <div className="space-y-3 rounded-xl border border-ink-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-ink-900">
              Quantity Tiers ({quantitiesList.length})
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {quantitiesList.map((q) => (
              <span
                key={q}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-950"
              >
                {q}
                <button
                  type="button"
                  onClick={() => removeQuantity(q)}
                  className="hover:text-red-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              placeholder="Add custom quantity (e.g. 150, 300)..."
              value={customQtyInput}
              onChange={(e) => setCustomQtyInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addQuantity(Number(customQtyInput));
                }
              }}
              className="flex-1 rounded-xl border border-ink-200 bg-ink-50/50 px-3.5 py-2 text-xs sm:text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addQuantity(Number(customQtyInput))}
              className="rounded-xl bg-emerald-600 text-white px-4 py-2 text-xs font-extrabold hover:bg-emerald-500 cursor-pointer"
            >
              + Add Qty
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {COMMON_QUANTITY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => addQuantity(preset)}
                className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:border-emerald-400 hover:bg-emerald-50 cursor-pointer"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>

        {/* 4. EDITABLE LIVE RATE SHEET */}
        <PricingMatrixEditor
          product={draftProduct}
          pricing={pricingConfig}
          onChange={setPricingConfig}
          onUpdateBasePrice={(nextBase) => setForm((prev) => ({ ...prev, basePrice: nextBase }))}
        />
      </div>

      {/* Flags */}
      <div className="flex flex-wrap gap-5 pt-2">
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink-800 cursor-pointer">
          <input
            type="checkbox"
            checked={!!form.popular}
            onChange={(e) => setForm({ ...form, popular: e.target.checked })}
            className="rounded border-ink-300 text-brand-500 focus:ring-brand-500 h-4 w-4"
          />
          Popular Product
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink-800 cursor-pointer">
          <input
            type="checkbox"
            checked={!!form.bestseller}
            onChange={(e) => setForm({ ...form, bestseller: e.target.checked })}
            className="rounded border-ink-300 text-brand-500 focus:ring-brand-500 h-4 w-4"
          />
          Best Seller
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink-800 cursor-pointer">
          <input
            type="checkbox"
            checked={!!form.newLaunch}
            onChange={(e) => setForm({ ...form, newLaunch: e.target.checked })}
            className="rounded border-ink-300 text-brand-500 focus:ring-brand-500 h-4 w-4"
          />
          New Launch
        </label>
      </div>

      {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}

      <div className="flex flex-wrap gap-3 pt-3">
        <button
          type="submit"
          disabled={saving}
          className="btn-primary disabled:opacity-60 py-3 px-6 text-sm font-bold"
        >
          {saving
            ? "Saving Product & Prices…"
            : mode === "create"
              ? "Create Product"
              : "Save Product & Live Prices"}
        </button>
        <button
          type="button"
          className="btn-secondary py-3 px-6 text-sm font-bold"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
