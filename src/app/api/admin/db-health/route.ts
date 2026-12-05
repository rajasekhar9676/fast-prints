import { requireAdminApi } from "@/lib/cms/api-auth";
import { getDbDiagnostics } from "@/lib/cms/queries";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const status = await getDbDiagnostics();
  return NextResponse.json(status, {
    headers: { "Cache-Control": "no-store" },
  });
}
