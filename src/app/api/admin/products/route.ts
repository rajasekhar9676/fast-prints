import { requireAdminApi } from "@/lib/cms/api-auth";
import { getProducts, upsertSingleProduct } from "@/lib/cms/queries";
import type { Product } from "@/types/product";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const products = await getProducts();
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const raw = (await request.json()) as Partial<Product>;
    const name = (raw.name ?? "").trim();
    if (!name) {
      return NextResponse.json({ error: "Product Name is required." }, { status: 400 });
    }

    const slug = sanitizeSlug(raw.slug || name);
    if (!slug) {
      return NextResponse.json(
        { error: "Please provide a valid URL Slug (letters, numbers, hyphens)." },
        { status: 400 },
      );
    }

    const products = await getProducts();
    if (products.some((p) => p.slug === slug)) {
      return NextResponse.json(
        { error: `A product with URL "/${slug}" already exists. Use a different URL Slug.` },
        { status: 409 },
      );
    }

    const safeBasePrice =
      typeof raw.basePrice === "number" && Number.isFinite(raw.basePrice) && raw.basePrice >= 0
        ? raw.basePrice
        : 0;

    const sizes = raw.options?.sizes?.length ? raw.options.sizes : ["Standard"];
    const finishes = raw.options?.finishes?.length ? raw.options.finishes : ["Standard"];
    const quantities = raw.options?.quantities?.length ? raw.options.quantities : [1];

    const product: Product = {
      id: raw.id && !products.some((p) => p.id === raw.id) ? raw.id : crypto.randomUUID(),
      slug,
      name,
      shortDescription:
        (raw.shortDescription ?? "").trim() ||
        `Custom ${name} printing in Bengaluru by Fast Prints.`,
      description:
        (raw.description ?? "").trim() ||
        `High-quality ${name} printed at Fast Prints BTM 2nd Stage, Bengaluru with prepress check and GST invoice.`,
      basePrice: safeBasePrice,
      turnaround: (raw.turnaround ?? "").trim() || "Same-day or 2–3 days",
      image: (raw.image ?? "").trim() || "/images/services-overview.png",
      gallery: Array.isArray(raw.gallery) && raw.gallery.length ? raw.gallery : undefined,
      category: raw.category || "calendars-diaries",
      popular: Boolean(raw.popular),
      bestseller: Boolean(raw.bestseller),
      newLaunch: Boolean(raw.newLaunch),
      badge: (raw.badge ?? "").trim() || undefined,
      highlights: Array.isArray(raw.highlights) && raw.highlights.length ? raw.highlights : undefined,
      options: {
        sizes,
        finishes,
        quantities,
        pages: raw.options?.pages,
        pagesLabel: raw.options?.pagesLabel,
        bindings: raw.options?.bindings,
        bindingsLabel: raw.options?.bindingsLabel,
        pricing: raw.options?.pricing,
      },
    };

    await upsertSingleProduct(product);
    revalidatePath("/", "layout");
    revalidatePath("/products");
    revalidatePath(`/${product.slug}`);
    revalidatePath("/admin/products");
    revalidatePath("/admin/seo");
    revalidatePath("/sitemap.xml");
    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/products] Error:", err);
    return NextResponse.json(
      { error: "Unable to create product. Please check all fields and try again." },
      { status: 500 },
    );
  }
}
