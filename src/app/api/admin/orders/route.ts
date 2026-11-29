import { requireAdminApi } from "@/lib/cms/api-auth";
import { getOrders } from "@/lib/cms/queries";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const orders = await getOrders();
  return NextResponse.json(orders, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
