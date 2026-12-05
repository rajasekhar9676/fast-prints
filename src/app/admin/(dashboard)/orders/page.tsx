import { OrdersTable } from "@/components/admin/orders-table";
import { getDbDiagnostics, getOrders } from "@/lib/cms/queries";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminOrdersPage() {
  const [orders, dbStatus] = await Promise.all([getOrders(), getDbDiagnostics()]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-600">Sales</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">Orders</h1>
          <p className="mt-2 text-sm text-ink-500">Customer orders from checkout appear here for follow-up.</p>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${
            dbStatus.connected
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-red-300 bg-red-50 text-red-800"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${dbStatus.connected ? "bg-emerald-500" : "bg-red-500"}`}
          />
          {dbStatus.connected
            ? `MySQL Connected (${dbStatus.counts?.orders ?? 0} DB orders)`
            : "Database Disconnected (Showing Fallback)"}
        </span>
      </div>

      {!dbStatus.connected && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900 space-y-1">
          <p className="font-extrabold">Database Connection Issue Detected in Runtime:</p>
          <p className="font-mono break-all text-[11px] bg-white/80 px-2.5 py-1.5 rounded border border-red-200">
            {dbStatus.error || "Unable to connect to MySQL database."}
          </p>
          <p className="text-red-800">
            {dbStatus.hasEnvUrl
              ? `Configured target: ${dbStatus.maskedHost}. Ensure Hostinger Remote MySQL allows "%" (Any Host) or try host "127.0.0.1" if hosted directly on Hostinger, and verify "npx prisma db push" has been run.`
              : "DATABASE_URL is not configured in this server's Environment Variables."}
          </p>
        </div>
      )}

      <OrdersTable orders={orders} />
    </div>
  );
}
