"use client";

import type { AdminCustomerRecord } from "@/lib/cms/customers";
import { formatINR } from "@/lib/currency";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  Users,
  X,
} from "lucide-react";

type FilterMode = "all" | "registered" | "gst" | "guest" | "repeat";

function escapeCsvCell(value: string | number | boolean | undefined | null): string {
  const str = value === undefined || value === null ? "" : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

function formatDateLabel(iso?: string): string {
  if (!iso) return "—";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function whatsappHref(phone: string, name: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const msg = encodeURIComponent(`Hi ${name}, greetings from Fast Prints Bengaluru!`);
  return `https://wa.me/${normalized}?text=${msg}`;
}

export function CustomersTable({ customers }: { customers: AdminCustomerRecord[] }) {
  const [customerList, setCustomerList] = useState<AdminCustomerRecord[]>(customers);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomerRecord | null>(null);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/customers", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { customers?: AdminCustomerRecord[] };
        if (Array.isArray(data.customers)) {
          setCustomerList(data.customers);
        }
      }
    } catch {
      // Ignore transient network errors on manual refresh
    } finally {
      setIsRefreshing(false);
    }
  };

  const stats = useMemo(() => {
    const total = customerList.length;
    const registered = customerList.filter((c) => c.accountType === "Registered Account").length;
    const gst = customerList.filter((c) => c.wantsGstBill || Boolean(c.gstNumber)).length;
    const repeat = customerList.filter((c) => c.orderCount >= 2).length;
    const totalRevenue = customerList.reduce((sum, c) => sum + c.totalSpent, 0);
    return { total, registered, gst, repeat, totalRevenue };
  }, [customerList]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customerList.filter((c) => {
      if (filterMode === "registered" && c.accountType !== "Registered Account") return false;
      if (filterMode === "guest" && c.accountType !== "Guest Checkout") return false;
      if (filterMode === "gst" && !c.wantsGstBill && !c.gstNumber) return false;
      if (filterMode === "repeat" && c.orderCount < 2) return false;

      if (!q) return true;
      return [
        c.name,
        c.email,
        c.phone,
        c.companyName || "",
        c.gstNumber || "",
        c.address || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [customerList, filterMode, searchQuery]);

  const handleDownloadFilteredCsv = () => {
    const headers = [
      "Customer Name",
      "Account Type",
      "Email",
      "Phone",
      "Company Name",
      "GSTIN",
      "GST Invoice Requested",
      "Address",
      "Total Orders",
      "Total Spent (INR)",
      "Joined Date",
      "Last Order Date",
    ];

    const rows = filteredCustomers.map((c) =>
      [
        escapeCsvCell(c.name),
        escapeCsvCell(c.accountType),
        escapeCsvCell(c.email),
        escapeCsvCell(c.phone),
        escapeCsvCell(c.companyName || ""),
        escapeCsvCell(c.gstNumber || ""),
        escapeCsvCell(c.wantsGstBill ? "Yes" : "No"),
        escapeCsvCell(c.address),
        escapeCsvCell(c.orderCount),
        escapeCsvCell(c.totalSpent.toFixed(2)),
        escapeCsvCell(c.joinedAt ? formatDateLabel(c.joinedAt) : ""),
        escapeCsvCell(c.lastOrderAt ? formatDateLabel(c.lastOrderAt) : ""),
      ].join(",")
    );

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    const suffix = filterMode === "all" && !searchQuery.trim() ? "all" : "filtered";
    link.setAttribute("href", url);
    link.setAttribute("download", `fastprints-customers-${suffix}-${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Total Customers</p>
            <Users className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-ink-500">Lifetime spend {formatINR(stats.totalRevenue)}</p>
        </div>

        <div className="panel-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Registered Accounts</p>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            {stats.registered}
          </p>
          <p className="mt-1 text-xs text-ink-500">Signed-up portal members</p>
        </div>

        <div className="panel-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">B2B GST Clients</p>
            <Building2 className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            {stats.gst}
          </p>
          <p className="mt-1 text-xs text-ink-500">Tax invoice &amp; GSTIN profiles</p>
        </div>

        <div className="panel-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Repeat Buyers</p>
            <ShoppingBag className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            {stats.repeat}
          </p>
          <p className="mt-1 text-xs text-ink-500">2+ completed or placed orders</p>
        </div>
      </div>

      {/* Filter & Export Controls */}
      <div className="rounded-2xl border border-ink-100 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, email, company, GSTIN, city..."
              className="w-full rounded-xl border border-ink-200 bg-ink-50/40 py-2.5 pl-10 pr-9 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear customer search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-xs font-bold text-ink-700 transition hover:bg-ink-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>

            <a
              href="/api/admin/customers?format=csv&filter=gst"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100"
            >
              <Building2 className="h-3.5 w-3.5" />
              Export GST CSV
            </a>

            <button
              type="button"
              onClick={handleDownloadFilteredCsv}
              disabled={filteredCustomers.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-xs font-bold text-ink-800 transition hover:bg-ink-50 disabled:opacity-50"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              Download View ({filteredCustomers.length})
            </button>

            <a
              href="/api/admin/customers?format=csv"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-400 px-4 py-2 text-xs font-extrabold text-ink-950 shadow-xs transition hover:bg-brand-500"
            >
              <Download className="h-3.5 w-3.5" />
              Download All CSV
            </a>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: "all", label: `All (${stats.total})` },
            { id: "registered", label: `Registered (${stats.registered})` },
            { id: "gst", label: `GST / B2B (${stats.gst})` },
            { id: "guest", label: `Guest Checkout (${stats.total - stats.registered})` },
            { id: "repeat", label: `Repeat Buyers (${stats.repeat})` },
          ].map((tab) => {
            const active = filterMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id as FilterMode)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-ink-950 text-white"
                    : "border border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Customers Directory Table */}
      <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-xs">
        {filteredCustomers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Users className="mx-auto h-10 w-10 text-ink-300" />
            <p className="mt-3 text-base font-bold text-ink-900">No customers match this filter</p>
            <p className="mt-1 text-sm text-ink-500">
              Try clearing your search query or switching to &ldquo;All&rdquo;.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-ink-100 text-left text-sm">
              <thead className="bg-ink-50/70 text-[11px] font-bold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">Business &amp; GSTIN</th>
                  <th className="px-4 py-3.5">Delivery Address</th>
                  <th className="px-4 py-3.5">Orders</th>
                  <th className="px-4 py-3.5">Total Spent</th>
                  <th className="px-4 py-3.5">Last Activity</th>
                  <th className="px-4 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filteredCustomers.map((customer) => {
                  const wa = customer.phone ? whatsappHref(customer.phone, customer.name) : null;
                  return (
                    <tr
                      key={customer.id}
                      className="transition-colors hover:bg-brand-50/30"
                    >
                      <td className="px-4 py-4 align-top">
                        <div className="font-bold text-ink-950">{customer.name}</div>
                        <span
                          className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            customer.accountType === "Registered Account"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-ink-100 text-ink-600"
                          }`}
                        >
                          {customer.accountType}
                        </span>
                      </td>

                      <td className="px-4 py-4 align-top space-y-1">
                        {customer.phone ? (
                          <div className="flex items-center gap-1.5 font-semibold text-ink-900">
                            <Phone className="h-3.5 w-3.5 text-ink-400 shrink-0" />
                            <span>{customer.phone}</span>
                            {wa ? (
                              <a
                                href={wa}
                                target="_blank"
                                rel="noreferrer"
                                title="Chat on WhatsApp"
                                className="inline-flex items-center rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                              >
                                WA
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                        {customer.email ? (
                          <div className="flex items-center gap-1.5 text-xs text-ink-600">
                            <Mail className="h-3.5 w-3.5 text-ink-400 shrink-0" />
                            <span className="truncate max-w-[210px]" title={customer.email}>
                              {customer.email}
                            </span>
                          </div>
                        ) : null}
                      </td>

                      <td className="px-4 py-4 align-top">
                        {customer.wantsGstBill || customer.gstNumber || customer.companyName ? (
                          <div className="space-y-1">
                            {customer.companyName ? (
                              <div className="font-semibold text-ink-900">{customer.companyName}</div>
                            ) : null}
                            {customer.gstNumber ? (
                              <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                                GST: {customer.gstNumber}
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-amber-700">GST Bill Requested</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-ink-400">Standard Retail</span>
                        )}
                      </td>

                      <td className="px-4 py-4 align-top">
                        {customer.address ? (
                          <p
                            className="line-clamp-2 max-w-[230px] text-xs leading-relaxed text-ink-600"
                            title={customer.address}
                          >
                            {customer.address}
                          </p>
                        ) : (
                          <span className="text-xs text-ink-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-4 align-top">
                        <span className="inline-flex items-center rounded-lg bg-ink-100 px-2.5 py-1 text-xs font-extrabold text-ink-900">
                          {customer.orderCount}
                        </span>
                      </td>

                      <td className="px-4 py-4 align-top font-bold text-ink-950">
                        {formatINR(customer.totalSpent)}
                      </td>

                      <td className="px-4 py-4 align-top text-xs text-ink-500">
                        {formatDateLabel(customer.lastOrderAt || customer.joinedAt)}
                      </td>

                      <td className="px-4 py-4 align-top text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(customer)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-800 transition hover:border-brand-400 hover:bg-brand-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomer ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-ink-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-ink-950">
                    {selectedCustomer.name}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      selectedCustomer.accountType === "Registered Account"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-ink-100 text-ink-600"
                    }`}
                  >
                    {selectedCustomer.accountType}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-500">
                  Joined {formatDateLabel(selectedCustomer.joinedAt)} · Last order{" "}
                  {formatDateLabel(selectedCustomer.lastOrderAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
                className="rounded-xl border border-ink-200 p-2 text-ink-500 hover:bg-ink-50 hover:text-ink-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  Contact &amp; Address
                </p>
                {selectedCustomer.email ? (
                  <a
                    href={`mailto:${selectedCustomer.email}`}
                    className="flex items-center gap-2 text-sm font-medium text-ink-800 hover:text-brand-700"
                  >
                    <Mail className="h-4 w-4 text-ink-400 shrink-0" />
                    <span className="break-all">{selectedCustomer.email}</span>
                  </a>
                ) : null}
                {selectedCustomer.phone ? (
                  <a
                    href={`tel:${selectedCustomer.phone}`}
                    className="flex items-center gap-2 text-sm font-semibold text-ink-900 hover:text-brand-700"
                  >
                    <Phone className="h-4 w-4 text-ink-400 shrink-0" />
                    <span>{selectedCustomer.phone}</span>
                  </a>
                ) : null}
                {selectedCustomer.address ? (
                  <div className="flex items-start gap-2 text-xs leading-relaxed text-ink-600">
                    <MapPin className="mt-0.5 h-4 w-4 text-ink-400 shrink-0" />
                    <span>{selectedCustomer.address}</span>
                  </div>
                ) : null}
                {selectedCustomer.phone && whatsappHref(selectedCustomer.phone, selectedCustomer.name) ? (
                  <a
                    href={whatsappHref(selectedCustomer.phone, selectedCustomer.name)!}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp Customer
                  </a>
                ) : null}
              </div>

              <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  GST &amp; Lifetime Value
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-600">Total Orders</span>
                  <span className="font-extrabold text-ink-950">{selectedCustomer.orderCount}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-600">Total Spent</span>
                  <span className="font-extrabold text-ink-950">
                    {formatINR(selectedCustomer.totalSpent)}
                  </span>
                </div>
                <div className="border-t border-ink-200/70 pt-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-700">
                    <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>
                      {selectedCustomer.wantsGstBill ? "GST Tax Invoice Profile" : "Retail Billing"}
                    </span>
                  </div>
                  {selectedCustomer.companyName ? (
                    <p className="mt-1 text-sm font-bold text-ink-950">{selectedCustomer.companyName}</p>
                  ) : null}
                  {selectedCustomer.gstNumber ? (
                    <p className="mt-1 inline-block rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-xs font-bold text-amber-900">
                      GSTIN: {selectedCustomer.gstNumber}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink-800">
                  Recent Orders ({selectedCustomer.recentOrders.length})
                </h3>
                <Link
                  href="/admin/orders"
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                >
                  Open Orders Manager
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              {selectedCustomer.recentOrders.length === 0 ? (
                <p className="rounded-xl border border-ink-100 bg-ink-50/40 px-4 py-6 text-center text-xs text-ink-500">
                  Registered account with no orders placed yet.
                </p>
              ) : (
                <div className="divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100">
                  {selectedCustomer.recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <span className="font-bold text-ink-950">{order.orderNumber}</span>
                        <span className="ml-2 inline-flex items-center gap-1 text-xs text-ink-500">
                          <Calendar className="h-3 w-3" />
                          {formatDateLabel(order.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-ink-700">
                          {order.status.replace("_", " ")}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                            order.paymentStatus === "paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : order.paymentStatus === "failed"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                        <span className="font-extrabold text-ink-950">
                          {formatINR(order.subtotal)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
