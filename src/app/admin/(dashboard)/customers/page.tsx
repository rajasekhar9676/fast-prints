import { CustomersTable } from "@/components/admin/customers-table";
import { getAdminCustomers } from "@/lib/cms/customers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomers();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-600">Directory &amp; B2B GST</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
          Customers
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          View all registered members and guest checkout buyers with GSTIN details, order history, and one-click CSV downloads.
        </p>
      </div>

      <CustomersTable customers={customers} />
    </div>
  );
}
