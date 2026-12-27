import { getOrders, getUsers } from "@/lib/cms/queries";

export type AdminCustomerRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  accountType: "Registered Account" | "Guest Checkout";
  wantsGstBill: boolean;
  companyName?: string;
  gstNumber?: string;
  orderCount: number;
  totalSpent: number;
  joinedAt?: string;
  lastOrderAt?: string;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    createdAt: string;
    status: string;
    paymentStatus: string;
    subtotal: number;
  }>;
};

/**
 * Combines registered accounts and order-checkout customers (deduplicated by email/phone)
 * without exposing any password hashes.
 */
export async function getAdminCustomers(): Promise<AdminCustomerRecord[]> {
  const [users, orders] = await Promise.all([getUsers(), getOrders()]);
  const map = new Map<string, AdminCustomerRecord>();

  for (const user of users) {
    const emailKey = user.email.trim().toLowerCase();
    const key = emailKey || `phone:${user.phone.replace(/\D/g, "")}` || user.id;
    map.set(key, {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      accountType: "Registered Account",
      wantsGstBill: false,
      orderCount: 0,
      totalSpent: 0,
      joinedAt: user.createdAt,
      recentOrders: [],
    });
  }

  for (const order of orders) {
    const emailKey = order.customer.email?.trim().toLowerCase();
    const phoneDigits = order.customer.phone?.replace(/\D/g, "");
    let key = emailKey || (phoneDigits ? `phone:${phoneDigits}` : `order:${order.id}`);

    // Match user by phone or userId if email changed
    if (!map.has(key) && order.userId) {
      const matchById = Array.from(map.entries()).find(([, c]) => c.id === order.userId);
      if (matchById) key = matchById[0];
    }
    if (!map.has(key) && phoneDigits) {
      const matchByPhone = Array.from(map.entries()).find(
        ([, c]) => c.phone.replace(/\D/g, "") === phoneDigits,
      );
      if (matchByPhone) key = matchByPhone[0];
    }

    const existing = map.get(key);
    const orderSummary = {
      id: order.id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      status: order.status,
      paymentStatus: order.paymentStatus,
      subtotal: order.subtotal,
    };

    if (existing) {
      existing.orderCount += 1;
      existing.totalSpent = Math.round((existing.totalSpent + order.subtotal) * 100) / 100;
      if (!existing.address && order.customer.address) existing.address = order.customer.address;
      if (!existing.phone && order.customer.phone) existing.phone = order.customer.phone;
      if (order.customer.wantsGstBill) {
        existing.wantsGstBill = true;
        if (order.customer.companyName) existing.companyName = order.customer.companyName;
        if (order.customer.gstNumber) existing.gstNumber = order.customer.gstNumber;
      }
      if (!existing.lastOrderAt || order.createdAt > existing.lastOrderAt) {
        existing.lastOrderAt = order.createdAt;
      }
      existing.recentOrders.push(orderSummary);
    } else {
      map.set(key, {
        id: `guest-${key}`,
        name: order.customer.name || "Customer",
        email: order.customer.email || "",
        phone: order.customer.phone || "",
        address: order.customer.address || "",
        accountType: "Guest Checkout",
        wantsGstBill: Boolean(order.customer.wantsGstBill),
        companyName: order.customer.companyName,
        gstNumber: order.customer.gstNumber,
        orderCount: 1,
        totalSpent: Math.round(order.subtotal * 100) / 100,
        lastOrderAt: order.createdAt,
        recentOrders: [orderSummary],
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const aDate = a.lastOrderAt || a.joinedAt || "";
    const bDate = b.lastOrderAt || b.joinedAt || "";
    return bDate.localeCompare(aDate);
  });
}

function escapeCsvCell(value: unknown): string {
  const s = value == null ? "" : String(value).replace(/\r?\n/g, " ");
  if (/[",]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildCustomersCsv(customers: AdminCustomerRecord[]): string {
  const headers = [
    "Name",
    "Email",
    "Phone",
    "Address",
    "Account Type",
    "Company Name",
    "GST Number",
    "Total Orders",
    "Total Spent (INR)",
    "Last Activity Date",
  ];
  const rows = customers.map((c) => [
    escapeCsvCell(c.name),
    escapeCsvCell(c.email),
    escapeCsvCell(c.phone),
    escapeCsvCell(c.address),
    escapeCsvCell(c.accountType),
    escapeCsvCell(c.companyName || ""),
    escapeCsvCell(c.gstNumber || ""),
    escapeCsvCell(c.orderCount),
    escapeCsvCell(c.totalSpent),
    escapeCsvCell((c.lastOrderAt || c.joinedAt || "").slice(0, 10)),
  ]);
  return "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
}
