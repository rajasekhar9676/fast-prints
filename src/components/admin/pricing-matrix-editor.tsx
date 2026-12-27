"use client";

import { formatINR } from "@/lib/currency";
import {
  buildDefaultPricingConfigForProduct,
  calculateConfiguratorPrice,
} from "@/lib/pricing-calculator";
import type { Product, ProductPricingConfig, ProductPricingRule } from "@/types/product";
import { Calculator, CopyCheck, RotateCcw } from "lucide-react";

type PricingMatrixEditorProps = {
  product: Product;
  pricing: ProductPricingConfig;
  onChange: (next: ProductPricingConfig) => void;
  onUpdateBasePrice?: (nextBasePrice: number) => void;
};

/**
 * Reconciles an existing `ProductPricingConfig` against edited sizes/finishes/quantities
 * without discarding user-edited numbers.
 */
export function syncPricingWithOptions(
  product: Product,
  current: ProductPricingConfig,
): ProductPricingConfig {
  const defaults = buildDefaultPricingConfigForProduct(product);
  if (current.mode !== defaults.mode) {
    return defaults;
  }

  const existingById = new Map(current.rules.map((r) => [r.id, r]));
  const mergedRules: ProductPricingRule[] = defaults.rules.map((defRule) => {
    const prev = existingById.get(defRule.id);
    if (!prev) return defRule;

    const mergedTiers: Record<string, number> = {};
    for (const tierKey of Object.keys(defRule.tierRates)) {
      const existingVal = prev.tierRates[tierKey];
      mergedTiers[tierKey] =
        typeof existingVal === "number" && Number.isFinite(existingVal)
          ? existingVal
          : defRule.tierRates[tierKey];
    }
    return {
      ...defRule,
      tierRates: mergedTiers,
    };
  });

  return {
    mode: current.mode,
    gstPercent: current.gstPercent ?? 18,
    rules: mergedRules,
  };
}

export function PricingMatrixEditor({
  product,
  pricing,
  onChange,
  onUpdateBasePrice,
}: PricingMatrixEditorProps) {
  const firstRule = pricing.rules[0];
  const tierKeys = firstRule
    ? Object.keys(firstRule.tierRates).sort((a, b) => Number(a) - Number(b))
    : [];

  function updateCell(ruleId: string, tierKey: string, value: number) {
    const safeVal = Number.isFinite(value) && value >= 0 ? value : 0;
    onChange({
      ...pricing,
      rules: pricing.rules.map((rule) =>
        rule.id === ruleId
          ? {
              ...rule,
              tierRates: {
                ...rule.tierRates,
                [tierKey]: safeVal,
              },
            }
          : rule,
      ),
    });
  }

  function handleModeChange(mode: "per_unit" | "per_sqft") {
    onChange({
      ...pricing,
      mode,
    });
  }

  function handleGstChange(gstPercent: number) {
    onChange({
      ...pricing,
      gstPercent: Number.isFinite(gstPercent) && gstPercent >= 0 ? gstPercent : 0,
    });
  }

  function handleReset() {
    onChange(buildDefaultPricingConfigForProduct(product));
  }

  function handleFillWithBasePrice() {
    const base = Number.isFinite(product.basePrice) && product.basePrice >= 0 ? product.basePrice : 0;
    onChange({
      ...pricing,
      rules: pricing.rules.map((rule) => {
        const nextRates: Record<string, number> = {};
        for (const key of Object.keys(rule.tierRates)) {
          nextRates[key] = base;
        }
        return { ...rule, tierRates: nextRates };
      }),
    });
  }

  const starterPreview = (() => {
    const starterSize = product.options.sizes[0] || "Standard";
    const starterFinish = product.options.finishes[0] || "Standard";
    const starterQty = product.options.quantities[0] || 1;
    const calc = calculateConfiguratorPrice({
      productSlug: product.slug,
      selectedSize: starterSize,
      selectedFinish: starterFinish,
      selectedUnits: starterQty,
      quantity: 1,
      basePrice: product.basePrice,
      deliveryMode: "pickup",
      pricing,
    });
    return { starterQty, ...calc };
  })();

  function handleSyncBasePrice() {
    if (!onUpdateBasePrice) return;
    const starterSize = product.options.sizes[0] || "Standard";
    const starterFinish = product.options.finishes[0] || "Standard";
    const starterQty = product.options.quantities[0] || 1;
    const calc = calculateConfiguratorPrice({
      productSlug: product.slug,
      selectedSize: starterSize,
      selectedFinish: starterFinish,
      selectedUnits: starterQty,
      quantity: 1,
      basePrice: product.basePrice,
      deliveryMode: "pickup",
      pricing,
    });
    const perUnitOrStarter =
      starterQty > 1 ? Math.round(calc.unitPrice * (1 + (pricing.gstPercent ?? 18) / 100)) : Math.round(calc.totalWithGst);
    onUpdateBasePrice(perUnitOrStarter);
  }

  return (
    <div className="space-y-4 rounded-2xl border border-ink-200 bg-white p-4 sm:p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
            Live Storefront Rate Sheet (Excl. GST)
          </p>
          <h4 className="text-sm sm:text-base font-extrabold text-ink-950">
            Edit Rates per {pricing.mode === "per_sqft" ? "Sq. Ft. Tier" : "Unit & Quantity Tier"}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Pricing mode"
            value={pricing.mode}
            onChange={(e) => handleModeChange(e.target.value as "per_unit" | "per_sqft")}
            className="rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-800 focus:border-brand-500 focus:outline-none"
          >
            <option value="per_unit">Per Unit (₹ / pc)</option>
            <option value="per_sqft">Per Sq. Ft. (₹ / sq.ft)</option>
          </select>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-ink-50 px-2.5 py-1 text-xs font-bold text-ink-700">
            <span>GST %</span>
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={pricing.gstPercent ?? 18}
              onChange={(e) => handleGstChange(Number(e.target.value))}
              className="w-12 rounded-lg border border-ink-200 bg-white px-1.5 py-0.5 text-center text-xs font-extrabold text-ink-950 focus:border-brand-500 focus:outline-none"
            />
          </label>

          {onUpdateBasePrice && (
            <button
              type="button"
              onClick={handleSyncBasePrice}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-800 hover:border-brand-400 hover:bg-brand-50 cursor-pointer"
              title="Set Card Starting Price from lowest rate below"
            >
              <Calculator className="h-3.5 w-3.5 text-brand-700" />
              Use Rate as Card ₹
            </button>
          )}

          <button
            type="button"
            onClick={handleFillWithBasePrice}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
            title="Set all cells in this table to your Starting Price"
          >
            <CopyCheck className="h-3.5 w-3.5 text-amber-700" />
            Apply ₹{product.basePrice || 0} to All
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-600 hover:bg-ink-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {pricing.rules.length === 0 || tierKeys.length === 0 ? (
        <p className="text-xs text-ink-500 py-4 text-center">
          Add sizes, finishes, and quantities above to configure rates.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-ink-200 bg-ink-50/70 text-[11px] font-bold uppercase tracking-wider text-ink-600">
                <th className="sticky left-0 z-10 bg-ink-50 px-3 py-2.5 min-w-[200px]">
                  Variant {pricing.mode === "per_sqft" ? "(Finish)" : "(Size · Finish)"}
                </th>
                {tierKeys.map((key) => (
                  <th key={key} className="px-2 py-2.5 min-w-[92px]">
                    {pricing.mode === "per_sqft" ? `${key}+ sq.ft` : `${key} units`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {pricing.rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-ink-50/40">
                  <td className="sticky left-0 z-10 bg-white px-3 py-2.5 font-bold text-ink-900 border-r border-ink-100">
                    {rule.label || `${rule.size || "All"} · ${rule.finish || "All"}`}
                  </td>
                  {tierKeys.map((key) => (
                    <td key={key} className="px-2 py-2">
                      <div className="relative flex items-center">
                        <span className="pointer-events-none absolute left-2 text-[11px] font-bold text-ink-400">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={0}
                          step="0.25"
                          value={rule.tierRates[key] ?? 0}
                          onChange={(e) =>
                            updateCell(rule.id, key, Number.parseFloat(e.target.value))
                          }
                          className="w-24 rounded-lg border border-ink-200 bg-white pl-5 pr-2 py-1.5 text-xs font-extrabold text-ink-950 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-100 bg-ink-50/60 px-3.5 py-2.5 text-[11px] text-ink-600">
        <span>
          Enter {pricing.mode === "per_sqft" ? "per sq.ft." : "per unit"} rate (excl. GST). Storefront adds {pricing.gstPercent ?? 18}% GST at checkout.
        </span>
        <span className="font-bold text-ink-900">
          Customer Preview ({starterPreview.starterQty} {starterPreview.starterQty === 1 ? "unit" : "units"}):{" "}
          {formatINR(starterPreview.subtotal)} + GST ={" "}
          <span className="text-emerald-700">{formatINR(starterPreview.totalWithGst)}</span>
        </span>
      </div>
    </div>
  );
}
