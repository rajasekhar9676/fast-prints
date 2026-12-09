"use client";

import { SectionHeader } from "@/components/section-header";
import { useCart } from "@/context/cart-context";
import { useRequireCustomerLogin } from "@/context/customer-auth-context";
import { formatINR } from "@/lib/currency";
import Image from "next/image";
import Link from "next/link";

export default function CartPage() {
  const { cartItems, removeFromCart, subtotal } = useCart();
  const { gate, loading } = useRequireCustomerLogin();

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-7 space-y-10 pb-10">
      <SectionHeader
        eyebrow="Basket"
        title="Your cart"
        subtitle="Review line items before placing your print order."
      />

      {cartItems.length === 0 ? (
        <section className="panel-light px-8 py-20 text-center">
          <p className="text-xl font-extrabold text-ink-950">Your cart is empty</p>
          <p className="mt-2 text-ink-500">Browse the catalogue and add customised print jobs.</p>
          <Link href="/products" className="btn-primary mt-8 inline-flex">
            Browse products
          </Link>
        </section>
      ) : (
        <section className="space-y-5">
          {cartItems.map((item) => (
            <article key={item.id} className="card-premium p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-ink-100 bg-white">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      className="object-contain p-1.5"
                      sizes="80px"
                    />
                  </div>
                  <div className="space-y-2">
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-ink-950">
                    {item.product.name}
                  </h2>
                  <p className="text-sm text-ink-500">
                    Size: {item.selectedSize} · Finish: {item.selectedFinish} · Units: {item.selectedUnits}
                  </p>
                  {item.deliveryCharge && item.deliveryCharge > 0 ? (
                    <p className="text-xs font-semibold text-amber-700">
                      Includes Bangalore Delivery Charge: {formatINR(item.deliveryCharge)}
                    </p>
                  ) : null}
                  <p className="text-sm font-semibold text-ink-700">Lines: {item.quantity}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:items-end">
                  <p className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-ink-950">
                    {formatINR(item.unitPrice * item.quantity)}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="rounded-xl border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
          <div className="rounded-3xl border border-amber-200/90 bg-gradient-to-br from-white via-amber-50/40 to-amber-50/90 flex flex-col items-stretch justify-between gap-4 p-6 shadow-sm sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Cart Subtotal (incl. all taxes)</p>
              <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-black text-ink-950">
                {formatINR(subtotal)}
              </p>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => gate("/checkout", () => { window.location.href = "/checkout"; })}
              className="inline-flex justify-center rounded-2xl bg-amber-400 hover:bg-amber-500 px-8 py-3.5 text-sm sm:text-base font-extrabold text-ink-950 shadow-md transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Loading…" : "Proceed to checkout"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
