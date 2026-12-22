import { requireAdminApi } from "@/lib/cms/api-auth";
import { deleteSingleProduct, getProducts, upsertSingleProduct } from "@/lib/cms/queries";
import type { Product } from "@/types/product";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  const updated = (await request.json()) as Product;
  const products = await getProducts();
  const existing = products.find((p) => p.id === id);

  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (products.some((p) => p.slug === updated.slug && p.id !== id)) {
    return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
  }

  const nextProduct: Product = { ...updated, id };
  await upsertSingleProduct(nextProduct);
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath(`/${nextProduct.slug}`);
  if (existing.slug !== nextProduct.slug) {
    revalidatePath(`/${existing.slug}`);
  }
  revalidatePath("/admin/products");
  return NextResponse.json(nextProduct);
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  const ok = await deleteSingleProduct(id);

  if (!ok) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/admin/products");
  return NextResponse.json({ ok: true });
}
