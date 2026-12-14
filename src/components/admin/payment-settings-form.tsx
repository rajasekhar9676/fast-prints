"use client";

import type { AdminPaymentSettingsView } from "@/types/admin";
import { Check, Copy, CreditCard, ShieldCheck } from "lucide-react";
import { useState } from "react";

const inputClass =
  "w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm shadow-inner focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15";

export function PaymentSettingsForm({ initial }: { initial: AdminPaymentSettingsView }) {
  const [view, setView] = useState(initial);
  const [razorpayEnabled, setRazorpayEnabled] = useState(initial.razorpayEnabled);
  const [keyId, setKeyId] = useState(initial.keyId);
  const [keySecret, setKeySecret] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [clearKeySecret, setClearKeySecret] = useState(false);
  const [clearWebhookSecret, setClearWebhookSecret] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const isLiveKey = keyId.trim().startsWith("rzp_live_");
  const isTestKey = keyId.trim().startsWith("rzp_test_");
  const hasAnySecret = (!clearKeySecret && view.hasKeySecret) || Boolean(keySecret.trim());
  const isActive = razorpayEnabled && Boolean(keyId.trim()) && hasAnySecret;

  async function save() {
    setSaving(true);
    setMessage("");
    setError("");

    const res = await fetch("/api/admin/payment-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razorpayEnabled,
        keyId,
        keySecret,
        webhookSecret,
        clearKeySecret,
        clearWebhookSecret,
      }),
    });

    const data = await res.json().catch(() => null);
    setSaving(false);

    if (!res.ok) {
      setError((data as { error?: string } | null)?.error ?? "Could not save Razorpay settings.");
      return;
    }

    const updated = data as AdminPaymentSettingsView;
    setView(updated);
    setRazorpayEnabled(updated.razorpayEnabled);
    setKeyId(updated.keyId);
    setKeySecret("");
    setWebhookSecret("");
    setClearKeySecret(false);
    setClearWebhookSecret(false);
    setMessage("Razorpay payment settings saved.");
  }

  async function copyWebhookUrl() {
    try {
      await navigator.clipboard.writeText(view.webhookUrl);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <form
      className="panel-light space-y-5 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 border border-amber-200 text-amber-700">
            <CreditCard className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-ink-950">
              Razorpay Payment Gateway
            </h2>
            <p className="text-xs text-ink-500 mt-0.5">
              Accept UPI, cards, netbanking &amp; wallets on checkout. Server environment variables act as automatic fallback.
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
            isActive
              ? isLiveKey
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-ink-50 border-ink-200 text-ink-600"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
          {isActive
            ? isLiveKey
              ? "Live Payments Active"
              : isTestKey
                ? "Razorpay Test Mode Active"
                : "Razorpay Active"
            : "Direct Order Mode (Razorpay Off)"}
        </span>
      </div>

      {/* Enable Toggle */}
      <label className="flex items-center justify-between gap-4 rounded-2xl border border-ink-200 bg-white px-4 py-3 cursor-pointer">
        <div>
          <span className="block text-sm font-bold text-ink-950">
            Enable Razorpay Online Checkout
          </span>
          <span className="block text-xs text-ink-500">
            When turned on, customers pay via Razorpay before the order is confirmed. Turn off to accept direct WhatsApp/counter orders.
          </span>
        </div>
        <input
          type="checkbox"
          checked={razorpayEnabled}
          onChange={(e) => setRazorpayEnabled(e.target.checked)}
          className="h-5 w-5 rounded border-ink-300 accent-brand-500 cursor-pointer shrink-0"
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-1 text-sm md:col-span-2">
          <span className="font-semibold text-ink-800">Razorpay Key ID</span>
          <input
            className={inputClass}
            value={keyId}
            onChange={(e) => setKeyId(e.target.value)}
            placeholder="rzp_test_xxxxxxxx or rzp_live_xxxxxxxx"
            autoComplete="off"
          />
        </label>

        <div className="space-y-1 text-sm">
          <div className="flex items-center justify-between">
            <label htmlFor="rzp-key-secret" className="font-semibold text-ink-800">
              Razorpay Key Secret
            </label>
            {view.hasKeySecret && !clearKeySecret ? (
              <button
                type="button"
                onClick={() => {
                  setClearKeySecret(true);
                  setKeySecret("");
                }}
                className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
              >
                Clear saved secret
              </button>
            ) : null}
          </div>
          <input
            id="rzp-key-secret"
            type="password"
            className={inputClass}
            value={keySecret}
            onChange={(e) => {
              setClearKeySecret(false);
              setKeySecret(e.target.value);
            }}
            placeholder={
              view.hasKeySecret && !clearKeySecret
                ? `Saved (${view.keySecretHint}) — leave blank to keep`
                : "Enter Razorpay Key Secret"
            }
            autoComplete="new-password"
          />
        </div>

        <div className="space-y-1 text-sm">
          <div className="flex items-center justify-between">
            <label htmlFor="rzp-webhook-secret" className="font-semibold text-ink-800">
              Razorpay Webhook Secret
            </label>
            {view.hasWebhookSecret && !clearWebhookSecret ? (
              <button
                type="button"
                onClick={() => {
                  setClearWebhookSecret(true);
                  setWebhookSecret("");
                }}
                className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
              >
                Clear saved secret
              </button>
            ) : null}
          </div>
          <input
            id="rzp-webhook-secret"
            type="password"
            className={inputClass}
            value={webhookSecret}
            onChange={(e) => {
              setClearWebhookSecret(false);
              setWebhookSecret(e.target.value);
            }}
            placeholder={
              view.hasWebhookSecret && !clearWebhookSecret
                ? `Saved (${view.webhookSecretHint}) — leave blank to keep`
                : "Optional webhook secret for payment.captured"
            }
            autoComplete="new-password"
          />
        </div>
      </div>

      {/* Webhook Endpoint Info */}
      <div className="rounded-2xl border border-ink-200/80 bg-ink-50/70 p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-700">
            Razorpay Webhook Endpoint (select event: payment.captured)
          </span>
          <button
            type="button"
            onClick={copyWebhookUrl}
            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-800 hover:bg-ink-50 cursor-pointer"
          >
            {copiedWebhook ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy URL
              </>
            )}
          </button>
        </div>
        <code className="block break-all rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-mono text-ink-900">
          {view.webhookUrl}
        </code>
        {view.envConfigured ? (
          <p className="text-[11px] text-emerald-700 font-medium">
            Server environment Razorpay keys detected — used automatically if fields above are left empty.
          </p>
        ) : null}
      </div>

      {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
      {message ? <p className="text-sm font-semibold text-emerald-700">{message}</p> : null}

      <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
        {saving ? "Saving…" : "Save Razorpay settings"}
      </button>
    </form>
  );
}
