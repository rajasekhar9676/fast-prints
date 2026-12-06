"use client";

import { SectionHeader } from "@/components/section-header";
import { useCart } from "@/context/cart-context";
import { useCustomerAuth } from "@/context/customer-auth-context";
import { formatINR } from "@/lib/currency";
import { isValidGstNumber, normalizeGstNumber } from "@/lib/orders/helpers";
import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, CheckCircle2, MessageCircle } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-ink-900 shadow-inner transition focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15";

type PaymentStartResponse = {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  razorpayOrderId: string;
  keyId: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
};

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { cartItems, subtotal, clearCart } = useCart();
  const { user } = useCustomerAuth();
  const totalDelivery = cartItems.reduce(
    (sum, item) => sum + (item.deliveryCharge ?? 0) * item.quantity,
    0,
  );
  const [placed, setPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [wantsGstBill, setWantsGstBill] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [gstNumber, setGstNumber] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const normalizedGst = normalizeGstNumber(gstNumber);
    if (wantsGstBill && !isValidGstNumber(normalizedGst)) {
      setError("Please enter a valid 15-character GSTIN (e.g. 29AABCF1234F1Z5) to generate a GST bill.");
      return;
    }

    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    const postcode = String(form.get("postcode") ?? "").trim();
    const customer = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      address: String(form.get("address") ?? ""),
      postcode: postcode || undefined,
      companyName: companyName.trim() || undefined,
      wantsGstBill,
      ...(wantsGstBill
        ? {
            gstNumber: normalizedGst,
          }
        : {}),
    };
    const notes = String(form.get("notes") ?? "");

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer,
        notes: notes || undefined,
        subtotal,
        items: cartItems.map((item) => ({
          product: {
            id: item.product.id,
            name: item.product.name,
            slug: item.product.slug,
          },
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedFinish: item.selectedFinish,
          selectedUnits: item.selectedUnits,
          unitPrice: item.unitPrice,
          designFileName: item.designFileName,
          designFileUrl: item.designFileUrl,
        })),
      }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setSubmitting(false);
      setError(data?.error ?? "Could not start payment. Please call us directly.");
      return;
    }

    const data = await res.json();

    // Direct Order Mode (Payment bypassed for testing / direct pickup / non-Razorpay)
    if (data.directOrder) {
      setOrderNumber(data.orderNumber);
      if (data.customerChatUrl) setWhatsappUrl(data.customerChatUrl);
      setPlaced(true);
      clearCart();
      setSubmitting(false);
      return;
    }

    const payment = data as PaymentStartResponse;
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded || !window.Razorpay) {
      setSubmitting(false);
      setError("Payment gateway failed to load. Please refresh and try again.");
      return;
    }

    const rzp = new window.Razorpay({
      key: payment.keyId,
      amount: payment.amount,
      currency: payment.currency,
      name: "Fast Prints Bengaluru",
      description: `Order ${payment.orderNumber}`,
      order_id: payment.razorpayOrderId,
      prefill: {
        name: customer.name,
        email: customer.email,
        contact: customer.phone,
      },
      theme: { color: "#c8922a" },
      handler: async (response) => {
        const verifyRes = await fetch("/api/orders/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: payment.orderId,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          }),
        });

        setSubmitting(false);

        if (!verifyRes.ok) {
          setError("Payment received but verification failed. Contact us with your payment ID.");
          return;
        }

        const verifyData = (await verifyRes.json()) as {
          orderNumber: string;
          customerChatUrl?: string;
        };

        setOrderNumber(verifyData.orderNumber);
        if (verifyData.customerChatUrl) setWhatsappUrl(verifyData.customerChatUrl);
        setPlaced(true);
        clearCart();
      },
      modal: {
        ondismiss: () => {
          setSubmitting(false);
          setError("Payment was cancelled. Your order is saved — you can try paying again or call us.");
        },
      },
    });

    rzp.on("payment.failed", () => {
      setSubmitting(false);
      setError("Payment failed. Please try again or use a different method.");
    });

    rzp.open();
  };

  if (placed) {
    return (
      <section className="card-premium mx-auto max-w-xl px-8 py-16 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-100">
          <CheckCircle2 className="h-8 w-8 text-brand-600" aria-hidden />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-600">Thank you</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
          Order Placed Successfully!
        </h1>
        {orderNumber ? (
          <p className="mt-3 text-sm font-bold text-ink-700">
            Order Reference: <span className="text-brand-700">{orderNumber}</span>
          </p>
        ) : null}

        <p className="mt-4 text-sm text-ink-600">
          Our print team will review your order artwork and contact you on{" "}
          <span className="font-bold text-ink-950">+91 63669 12357</span> to confirm finishing options and delivery timeline.
        </p>
        
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#25D366] text-white hover:bg-[#1da851]"
          >
            <MessageCircle className="h-5 w-5" aria-hidden />
            Confirm Order on WhatsApp
          </a>
        ) : null}
        <div className="mt-4">
          <Link href="/products" className="btn-secondary inline-flex text-xs">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-7 space-y-10 pb-10">
      <SectionHeader eyebrow="Checkout" title="Delivery details" />

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <section className="panel-light p-6 md:p-8">
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <input required name="name" placeholder="Full name *" defaultValue={user?.name ?? ""} className={inputClass} />
              <input
                name="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company Name (Optional)"
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                name="email"
                placeholder="Email address *"
                type="email"
                defaultValue={user?.email ?? ""}
                readOnly={!!user}
                className={`${inputClass}${user ? " bg-ink-50 text-ink-600" : ""}`}
              />
              <input required name="phone" placeholder="Phone number *" defaultValue={user?.phone ?? ""} className={inputClass} />
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_200px] items-start">
              <textarea
                required
                name="address"
                placeholder="Delivery address (Street, Area, Landmark) *"
                defaultValue={user?.address ?? ""}
                className={`${inputClass} h-24`}
              />
              <div className="space-y-1.5">
                <input
                  required
                  name="postcode"
                  maxLength={10}
                  placeholder="Postcode / PIN *"
                  className={inputClass}
                />
                <p className="px-1 text-[11px] text-ink-500">Bengaluru / Delivery PIN code</p>
              </div>
            </div>

            {/* Company GSTIN Option (Customer B2B Details) */}
            <div className="rounded-2xl border border-amber-300/60 bg-gradient-to-br from-amber-50/70 via-white to-ink-50/60 p-4 sm:p-5 space-y-3.5 shadow-2xs">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-amber-400 shadow-sm ring-2 ring-amber-400/30">
                    <Building2 className="h-5 w-5" aria-hidden />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-extrabold text-ink-950">
                        Ordering for a Company? Have a GST Number?
                      </p>
                      <span className="rounded-full bg-amber-100 border border-amber-300/80 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-900">
                        B2B Input Credit
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-600 leading-relaxed">
                      Every Fast Prints bill already includes GST. If your company has a GSTIN, enter it to claim B2B input tax credit.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setWantsGstBill(false)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                      !wantsGstBill
                        ? "border-ink-900 bg-ink-950 text-white shadow-xs"
                        : "border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
                    }`}
                  >
                    Personal Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setWantsGstBill(true)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                      wantsGstBill
                        ? "border-amber-500 bg-amber-400 text-ink-950 shadow-xs ring-2 ring-amber-400/30"
                        : "border-ink-200 bg-white text-ink-800 hover:border-amber-400 hover:bg-amber-50"
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" aria-hidden />
                    <span>Have GSTIN</span>
                  </button>
                </div>
              </div>

              {wantsGstBill ? (
                <div className="pt-1">
                  <input
                    required
                    name="gstNumber"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                    maxLength={15}
                    placeholder="GSTIN * (e.g. 29AABCF1234F1Z5)"
                    className={`${inputClass} font-mono uppercase`}
                  />
                  <p className="mt-1 text-[11px] text-ink-500">15-character GST number (e.g. 29AABCF1234F1Z5)</p>
                </div>
              ) : null}
            </div>

            <textarea
              name="notes"
              placeholder="Order notes (design links, deadlines, branding instructions)"
              className={`${inputClass} h-28`}
            />
            {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
            <button
              type="submit"
              disabled={cartItems.length === 0 || submitting}
              className="btn-primary w-full py-4 disabled:opacity-50"
            >
              {submitting ? "Placing Order…" : `Place Order (${formatINR(subtotal)})`}
            </button>
            <p className="text-center text-xs text-ink-500">
              Fast processing · Pay on delivery or direct bank transfer
            </p>
          </form>
        </section>

        <aside className="card-dark h-fit p-6 md:p-8">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-white">Order summary</h2>
          <div className="gold-line my-5" />
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 border-b border-white/10 pb-4 text-sm">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/10">
                    <Image
                      src={item.product.image}
                      alt=""
                      fill
                      className="object-contain p-1"
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white/90 font-medium">
                      {item.product.name} × {item.quantity}
                    </p>
                    <p className="text-xs text-white/60">
                      {item.selectedSize} · {item.selectedUnits} units
                    </p>
                    {item.designFileName ? (
                      <p className="mt-0.5 text-xs text-brand-300 truncate">
                        🎨 Artwork: {item.designFileName}
                      </p>
                    ) : null}
                  </div>
                </div>
                <p className="shrink-0 font-bold text-brand-300">{formatINR(item.unitPrice * item.quantity)}</p>
              </div>
            ))}
            {cartItems.length === 0 ? (
              <p className="text-sm text-white/50">Your cart is empty — add products before checkout.</p>
            ) : null}
            {totalDelivery > 0 ? (
              <div className="space-y-1.5 border-b border-white/10 pb-3 text-sm text-white/80">
                <div className="flex items-center justify-between">
                  <span>Print Subtotal (incl. GST)</span>
                  <span>{formatINR(subtotal - totalDelivery)}</span>
                </div>
                <div className="flex items-center justify-between text-brand-300 font-semibold">
                  <span>Bangalore Delivery</span>
                  <span>{formatINR(totalDelivery)}</span>
                </div>
              </div>
            ) : null}
            <div className="flex items-center justify-between pt-2 font-[family-name:var(--font-display)] text-xl font-extrabold text-white">
              <span>Total</span>
              <span className="text-brand-400">{formatINR(subtotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
