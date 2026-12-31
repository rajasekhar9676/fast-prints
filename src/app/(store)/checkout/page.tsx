"use client";

import { SectionHeader } from "@/components/section-header";
import { useCart } from "@/context/cart-context";
import { useCustomerAuth } from "@/context/customer-auth-context";
import { formatINR } from "@/lib/currency";
import { isValidGstNumber, normalizeGstNumber } from "@/lib/orders/helpers";
import { getStandardDeliveryCharge, isPriorityDeliveryPincode } from "@/lib/pricing-calculator";
import { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  FileText,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-950 placeholder:text-ink-400 transition-all hover:border-amber-300 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-400/25";
const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5";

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
  const [postcode, setPostcode] = useState("");
  const [placed, setPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [wantsGstBill, setWantsGstBill] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [gstNumber, setGstNumber] = useState("");

  useEffect(() => {
    if (postcode) return;
    for (const item of cartItems) {
      const m = item.selectedFinish.match(/PIN\s+(\d{6})/);
      if (m) {
        setPostcode(m[1]);
        return;
      }
    }
    const addrMatch = user?.address?.match(/\b(\d{6})\b/);
    if (addrMatch) setPostcode(addrMatch[1]);
  }, [cartItems, postcode, user?.address]);

  const cleanPin = postcode.replace(/\D/g, "").slice(0, 6);

  const deliveryBreakdown = useMemo(() => {
    let printSubtotal = 0;
    let deliveryTotal = 0;
    let hasDeliveryItem = false;

    const resolvedItems = cartItems.map((item) => {
      const storedDelivery = item.deliveryCharge ?? 0;
      const isPickup =
        storedDelivery === 0 ||
        item.selectedFinish.toLowerCase().includes("btm store pickup");
      const baseUnit = Math.max(0, item.unitPrice - storedDelivery);
      let resolvedDelivery = 0;

      if (!isPickup) {
        hasDeliveryItem = true;
        resolvedDelivery =
          cleanPin.length === 6
            ? getStandardDeliveryCharge(item.product.slug, item.selectedUnits, undefined, cleanPin)
            : storedDelivery;
      }

      const resolvedUnitPrice = Math.round((baseUnit + resolvedDelivery) * 100) / 100;
      const updatedFinish =
        !isPickup && cleanPin.length === 6
          ? item.selectedFinish.includes("Standard Delivery")
            ? item.selectedFinish.replace(
                /Standard Delivery \([^)]*\)/,
                `Standard Delivery (PIN ${cleanPin} · ₹${resolvedDelivery})`,
              )
            : `${item.selectedFinish} · Standard Delivery (PIN ${cleanPin} · ₹${resolvedDelivery})`
          : item.selectedFinish;

      printSubtotal += baseUnit * item.quantity;
      deliveryTotal += resolvedDelivery * item.quantity;

      return {
        ...item,
        resolvedDelivery,
        resolvedUnitPrice,
        updatedFinish,
      };
    });

    const payableTotal = Math.round((printSubtotal + deliveryTotal) * 100) / 100;
    return {
      resolvedItems,
      printSubtotal: Math.round(printSubtotal * 100) / 100,
      deliveryTotal: Math.round(deliveryTotal * 100) / 100,
      payableTotal: payableTotal > 0 ? payableTotal : subtotal,
      hasDeliveryItem,
    };
  }, [cartItems, cleanPin, subtotal]);

  const totalDelivery = deliveryBreakdown.deliveryTotal;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const normalizedGst = normalizeGstNumber(gstNumber);
    if (wantsGstBill && !isValidGstNumber(normalizedGst)) {
      setError("Please enter a valid 15-character GSTIN (e.g. 29AABCF1234F1Z5) to generate a GST bill.");
      return;
    }

    if (deliveryBreakdown.hasDeliveryItem && cleanPin.length !== 6) {
      setError("Please enter a valid 6-digit Delivery PIN Code so delivery charges can be calculated.");
      return;
    }

    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    const submittedPostcode = cleanPin || String(form.get("postcode") ?? "").trim();
    const customer = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      address: String(form.get("address") ?? ""),
      postcode: submittedPostcode || undefined,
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
        subtotal: deliveryBreakdown.payableTotal,
        items: deliveryBreakdown.resolvedItems.map((item) => ({
          product: {
            id: item.product.id,
            name: item.product.name,
            slug: item.product.slug,
          },
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedFinish: item.updatedFinish,
          selectedUnits: item.selectedUnits,
          unitPrice: item.resolvedUnitPrice,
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
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8 space-y-8 pb-14">
      <div className="space-y-2">
        <nav aria-label="Checkout progress" className="flex items-center gap-2 text-xs font-semibold text-ink-500">
          <Link href="/cart" className="hover:text-ink-950 transition">
            Cart
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-ink-400" aria-hidden />
          <span className="text-amber-700 font-bold">Billing &amp; Delivery</span>
          <ChevronRight className="h-3.5 w-3.5 text-ink-400" aria-hidden />
          <span>Payment</span>
        </nav>
        <SectionHeader
          eyebrow="Secure Checkout"
          title="Billing & Delivery Details"
          subtitle="Review your contact info, delivery address, and optional GSTIN before placing your order."
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px] items-start">
        <section className="min-w-0 rounded-3xl border border-ink-200/80 bg-white p-5 sm:p-8 shadow-xs">
          <form className="space-y-7" onSubmit={onSubmit}>
            {/* Step 1: Contact & Account Details */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 border border-amber-200 text-amber-700">
                    <User className="h-4 w-4" aria-hidden />
                  </div>
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-sm sm:text-base font-extrabold text-ink-950">
                      1. Contact &amp; Billing Profile
                    </h2>
                    <p className="text-[11px] text-ink-500">
                      Order confirmation &amp; GST tax invoice will be sent here.
                    </p>
                  </div>
                </div>
                {user && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" aria-hidden />
                    Account Linked
                  </span>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-name" className={labelClass}>
                    Full Name <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="checkout-name"
                    required
                    name="name"
                    placeholder="Enter your full name"
                    defaultValue={user?.name ?? ""}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="checkout-company" className={labelClass}>
                    Company / Business Name <span className="text-ink-400 font-medium normal-case">(Optional)</span>
                  </label>
                  <input
                    id="checkout-company"
                    name="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Acme Studio Pvt Ltd"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-email" className={labelClass}>
                    Email Address <span className="text-amber-600">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
                    <input
                      id="checkout-email"
                      required
                      name="email"
                      placeholder="you@company.com"
                      type="email"
                      defaultValue={user?.email ?? ""}
                      readOnly={!!user}
                      className={`w-full rounded-xl border px-10 py-2.5 text-sm font-medium transition-all ${
                        user
                          ? "border-ink-200 bg-ink-50/80 text-ink-700 cursor-not-allowed"
                          : "border-ink-200 bg-white text-ink-950 hover:border-amber-300 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
                      }`}
                    />
                    {user && (
                      <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" aria-hidden />
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-phone" className={labelClass}>
                    Phone / WhatsApp Number <span className="text-amber-600">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
                    <input
                      id="checkout-phone"
                      required
                      name="phone"
                      placeholder="+91 98765 43210"
                      defaultValue={user?.phone ?? ""}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Delivery Address */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 border-b border-ink-100 pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 border border-amber-200 text-amber-700">
                  <MapPin className="h-4 w-4" aria-hidden />
                </div>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-sm sm:text-base font-extrabold text-ink-950">
                    2. Delivery / Billing Address
                  </h2>
                  <p className="text-[11px] text-ink-500">
                    Enter complete street, area &amp; PIN code for courier or invoice.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_200px] items-start">
                <div>
                  <label htmlFor="checkout-address" className={labelClass}>
                    Street, Area &amp; Landmark <span className="text-amber-600">*</span>
                  </label>
                  <textarea
                    id="checkout-address"
                    required
                    name="address"
                    placeholder="Building no., street, area, landmark..."
                    defaultValue={user?.address ?? ""}
                    className={`${inputClass} h-24 resize-none`}
                  />
                </div>
                <div>
                  <label htmlFor="checkout-postcode" className={labelClass}>
                    PIN Code <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="checkout-postcode"
                    required
                    name="postcode"
                    inputMode="numeric"
                    maxLength={6}
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="e.g. 560076"
                    className={inputClass}
                  />
                  <p
                    className={`mt-1.5 text-[11px] font-semibold ${
                      cleanPin.length === 6 && !isPriorityDeliveryPincode(cleanPin)
                        ? "text-amber-700"
                        : "text-ink-500"
                    }`}
                  >
                    {cleanPin.length === 6
                      ? isPriorityDeliveryPincode(cleanPin)
                        ? `Local PIN (${cleanPin}): ₹150 standard · ₹200 canopy/promo/standees`
                        : `Extended PIN (${cleanPin}): ₹200 standard · ₹250 canopy/promo/standees`
                      : "560068/76/34/29/102/100/78: ₹150 (₹200 heavy) · Others: ₹200 (₹250 heavy)"}
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3: Company GSTIN Option (Customer B2B Details — Bright Golden-Yellow Styling) */}
            <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50/60 via-white to-amber-50/30 p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 border border-amber-300 text-amber-800">
                    <Building2 className="h-5 w-5" aria-hidden />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-extrabold text-ink-950">
                        Ordering for a Company? Have a GSTIN?
                      </p>
                      <span className="rounded-full bg-amber-100 border border-amber-300/80 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-900">
                        B2B Tax Credit
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-600 leading-relaxed">
                      Every Fast Prints bill already includes 18% GST. Add your company GSTIN to claim B2B input tax credit.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setWantsGstBill(false)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      !wantsGstBill
                        ? "border-amber-500 bg-amber-50 text-ink-950 ring-1 ring-amber-400/50 shadow-2xs"
                        : "border-ink-200 bg-white text-ink-700 hover:border-amber-400 hover:bg-amber-50/60"
                    }`}
                  >
                    Personal Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setWantsGstBill(true)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      wantsGstBill
                        ? "border-amber-500 bg-amber-400 text-ink-950 shadow-2xs ring-1 ring-amber-400/50"
                        : "border-ink-200 bg-white text-ink-700 hover:border-amber-400 hover:bg-amber-50/60"
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" aria-hidden />
                    <span>Have GSTIN</span>
                  </button>
                </div>
              </div>

              {wantsGstBill ? (
                <div className="pt-1 border-t border-amber-200/60">
                  <label htmlFor="checkout-gstin" className={labelClass}>
                    15-Digit Company GSTIN <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="checkout-gstin"
                    required
                    name="gstNumber"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                    maxLength={15}
                    placeholder="e.g. 29AABCF1234F1Z5"
                    className={`${inputClass} font-mono uppercase`}
                  />
                  <p className="mt-1 text-[11px] text-ink-500">15-character GST Identification Number (e.g. 29AABCF1234F1Z5)</p>
                </div>
              ) : null}
            </div>

            {/* Step 4: Order Notes */}
            <div className="space-y-2">
              <label htmlFor="checkout-notes" className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-700">
                <FileText className="h-3.5 w-3.5 text-amber-600" aria-hidden />
                <span>Order &amp; Print Notes</span>
                <span className="text-ink-400 font-medium normal-case">(Optional)</span>
              </label>
              <textarea
                id="checkout-notes"
                name="notes"
                placeholder="Share design links, pickup time, urgent deadlines, or special branding instructions..."
                className={`${inputClass} h-24 resize-none`}
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-700">
                {error}
              </div>
            ) : null}

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                disabled={cartItems.length === 0 || submitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-500 py-4 px-6 font-extrabold text-sm sm:text-base text-ink-950 shadow-md transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                <ShieldCheck className="h-5 w-5" aria-hidden />
                <span>{submitting ? "Placing Order…" : `Place Order — ${formatINR(subtotal)}`}</span>
              </button>
              <p className="text-center text-xs font-medium text-ink-500">
                Instant GST Tax Invoice · Prepress checked by BTM print specialists
              </p>
            </div>
          </form>
        </section>

        {/* Right Sticky Order Summary (Bright Studio Card) */}
        <aside className="min-w-0 lg:sticky lg:top-24 rounded-3xl border border-amber-200/90 bg-gradient-to-br from-white via-amber-50/35 to-amber-50/85 p-6 sm:p-7 shadow-sm text-ink-950 space-y-5">
          <div className="flex items-center justify-between border-b border-amber-200/70 pb-3.5">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-ink-950 flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-amber-600" aria-hidden />
              Order Summary
            </h2>
            <Link
              href="/cart"
              className="text-xs font-bold text-amber-700 hover:text-amber-900 hover:underline"
            >
              Edit Cart ({cartItems.length})
            </Link>
          </div>

          <div className="space-y-3">
            {deliveryBreakdown.resolvedItems.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-ink-100 bg-white/90 p-3 text-sm shadow-2xs"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-ink-100 bg-white">
                    <Image
                      src={item.product.image}
                      alt=""
                      fill
                      className="object-contain p-1"
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-ink-950 font-bold text-xs sm:text-sm truncate">
                      {item.product.name}
                    </p>
                    <p className="text-[11px] text-ink-500 truncate">
                      {item.selectedSize} · {item.selectedUnits.toLocaleString("en-IN")} units
                    </p>
                    {item.designFileName ? (
                      <p className="mt-0.5 text-[11px] font-medium text-emerald-700 truncate">
                        Artwork: {item.designFileName}
                      </p>
                    ) : null}
                  </div>
                </div>
                <p className="shrink-0 font-extrabold text-ink-950 text-xs sm:text-sm">
                  {formatINR(item.resolvedUnitPrice * item.quantity)}
                </p>
              </div>
            ))}
            {cartItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink-200 bg-white/70 p-5 text-center text-xs text-ink-500">
                Your cart is empty — add products before checkout.
              </div>
            ) : null}
          </div>

          <div className="space-y-2 border-t border-amber-200/70 pt-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between text-ink-600">
              <span>Print Subtotal (incl. 18% GST)</span>
              <span className="font-semibold text-ink-900">
                {formatINR(deliveryBreakdown.printSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-ink-600">
              <span>Delivery / Collection</span>
              <span className={`font-bold ${totalDelivery > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                {totalDelivery > 0 ? formatINR(totalDelivery) : "Free Pickup"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-amber-200/70 pt-3 font-[family-name:var(--font-display)] text-xl font-black text-ink-950">
              <span>Total Payable</span>
              <span>{formatINR(deliveryBreakdown.payableTotal)}</span>
            </div>
            <p className="text-[11px] text-ink-500 flex items-center gap-1.5 pt-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden />
              <span>Inclusive of all taxes &amp; prepress inspection.</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
