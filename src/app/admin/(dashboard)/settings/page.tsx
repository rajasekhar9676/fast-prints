import { PaymentSettingsForm } from "@/components/admin/payment-settings-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { getSettings } from "@/lib/cms/queries";
import { getAdminPaymentSettingsView } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, paymentSettings] = await Promise.all([
    getSettings(),
    getAdminPaymentSettingsView(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-600">Storefront &amp; Payments</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">Site settings</h1>
        <p className="mt-2 text-sm text-ink-500">
          Contact details, promo text, map, and Razorpay payment gateway configuration.
        </p>
      </div>
      <PaymentSettingsForm initial={paymentSettings} />
      <SettingsForm initial={settings} />
    </div>
  );
}
