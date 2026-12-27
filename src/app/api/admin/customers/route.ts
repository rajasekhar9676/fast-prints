import { requireAdminApi } from "@/lib/cms/api-auth";
import { buildCustomersCsv, getAdminCustomers } from "@/lib/cms/customers";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const customers = await getAdminCustomers();
  const format = request.nextUrl.searchParams.get("format");
  const filter = request.nextUrl.searchParams.get("filter");

  const filtered =
    filter === "gst"
      ? customers.filter((c) => c.wantsGstBill || Boolean(c.gstNumber))
      : filter === "registered"
        ? customers.filter((c) => c.accountType === "Registered Account")
        : customers;

  if (format === "csv") {
    const csv = buildCustomersCsv(filtered);
    const today = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="fastprints-customers-${today}.csv"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  }

  return NextResponse.json(filtered, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
