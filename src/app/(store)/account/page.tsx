import { SectionHeader } from "@/components/section-header";
import { AccountOrders } from "@/components/account-orders";
import { getCustomerFromSession } from "@/lib/auth/customer";
import { getOrdersForUser } from "@/lib/cms/queries";
import Link from "next/link";
import { AccountLogoutButton } from "@/components/account-logout-button";

export const metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await getCustomerFromSession();
  if (!user) return null;

  const orders = await getOrdersForUser(user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-7 space-y-10 pb-10">
      <SectionHeader
        eyebrow="Account"
        title={`Hello, ${user.name.split(" ")[0]}`}
        subtitle="Your profile and order history in one place."
      />

      <div className="grid gap-8 lg:grid-cols-[340px_1fr] items-start">
        <aside className="rounded-3xl border border-ink-200/80 bg-white h-fit space-y-5 p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-ink-100 pb-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 border border-amber-200 font-[family-name:var(--font-display)] text-base font-black text-amber-800">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Account Profile</p>
              <p className="font-extrabold text-ink-950 truncate">{user.name}</p>
            </div>
          </div>

          <dl className="space-y-3 text-xs">
            <div className="rounded-xl border border-ink-100 bg-ink-50/60 px-3.5 py-2.5">
              <dt className="font-bold uppercase tracking-wider text-[10px] text-ink-400">Email</dt>
              <dd className="mt-0.5 font-semibold text-ink-900 break-all">{user.email}</dd>
            </div>
            <div className="rounded-xl border border-ink-100 bg-ink-50/60 px-3.5 py-2.5">
              <dt className="font-bold uppercase tracking-wider text-[10px] text-ink-400">Phone</dt>
              <dd className="mt-0.5 font-semibold text-ink-900">{user.phone || "—"}</dd>
            </div>
            <div className="rounded-xl border border-ink-100 bg-ink-50/60 px-3.5 py-2.5">
              <dt className="font-bold uppercase tracking-wider text-[10px] text-ink-400">Default Delivery Address</dt>
              <dd className="mt-0.5 whitespace-pre-line font-medium text-ink-700 leading-relaxed">
                {user.address || "Add at checkout"}
              </dd>
            </div>
          </dl>

          <div className="space-y-2.5 pt-1">
            <Link
              href="/products"
              className="flex w-full items-center justify-center rounded-xl bg-amber-400 hover:bg-amber-500 py-2.5 px-4 text-sm font-extrabold text-ink-950 shadow-xs transition"
            >
              Continue Shopping
            </Link>
            <AccountLogoutButton />
          </div>
        </aside>

        <section className="space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-ink-950">
            Your orders
          </h2>
          <AccountOrders orders={orders} />
        </section>
      </div>
    </div>
  );
}
