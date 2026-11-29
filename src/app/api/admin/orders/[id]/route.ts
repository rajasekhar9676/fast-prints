import { requireAdminApi } from "@/lib/cms/api-auth";
import { updateOrder } from "@/lib/cms/queries";
import type { OrderStatus } from "@/types/admin";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  const { status } = (await request.json()) as { status: OrderStatus };
  const updated = await updateOrder(id, { status });

  if (!updated) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}
