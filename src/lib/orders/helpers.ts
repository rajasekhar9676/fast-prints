import type { CreateOrderPayload, Order, OrderItem } from "@/types/admin";

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export function normalizeGstNumber(gst: string): string {
  return gst.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidGstNumber(gst: string): boolean {
  return GSTIN_REGEX.test(normalizeGstNumber(gst));
}

export function formatGstBillingNote(companyName?: string, gstNumber?: string): string {
  const company = companyName?.trim() || "N/A";
  const gst = gstNumber ? normalizeGstNumber(gstNumber) : "";
  return `[GST Invoice]: Yes | Company: ${company} | GSTIN: ${gst}`;
}

export function parseGstBillingFromNotes(notes?: string | null): {
  wantsGstBill: boolean;
  companyName?: string;
  gstNumber?: string;
  cleanNotes?: string;
} {
  if (!notes) return { wantsGstBill: false };

  let wantsGstBill = false;
  let companyName: string | undefined;
  let gstNumber: string | undefined;
  const remainingLines: string[] = [];

  for (const line of notes.split(/\r?\n/)) {
    const match = line.match(
      /^\[GST Invoice\]:\s*Yes\s*\|\s*Company:\s*(.*?)\s*\|\s*GSTIN:\s*([A-Z0-9]*)\s*$/i,
    );
    if (match) {
      wantsGstBill = true;
      const parsedCompany = match[1]?.trim();
      const parsedGst = match[2]?.trim().toUpperCase();
      if (parsedCompany && parsedCompany !== "N/A") companyName = parsedCompany;
      if (parsedGst) gstNumber = parsedGst;
    } else {
      remainingLines.push(line);
    }
  }

  const cleanNotes = remainingLines.join("\n").trim() || undefined;
  return { wantsGstBill, companyName, gstNumber, cleanNotes };
}

export function generateOrderNumber() {
  const now = new Date();
  const stamp = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `FP-${stamp}-${rand}`;
}

export function buildOrderItems(body: CreateOrderPayload): OrderItem[] {
  return body.items.map((item) => ({
    productId: item.product.id,
    productName: item.product.name,
    productSlug: item.product.slug,
    quantity: item.quantity,
    selectedSize: item.selectedSize,
    selectedFinish: item.selectedFinish,
    selectedUnits: item.selectedUnits,
    unitPrice: item.unitPrice,
    lineTotal: item.unitPrice * item.quantity,
    designFileName: item.designFileName,
    designFileUrl: item.designFileUrl,
  }));
}

export function buildPendingOrder(body: CreateOrderPayload, userId?: string): Order {
  const items = buildOrderItems(body);
  const wantsGstBill = Boolean(body.customer.wantsGstBill);
  const normalizedGst =
    wantsGstBill && body.customer.gstNumber ? normalizeGstNumber(body.customer.gstNumber) : undefined;
  const companyName = wantsGstBill ? body.customer.companyName?.trim() || undefined : undefined;

  const gstNote = wantsGstBill && normalizedGst ? formatGstBillingNote(companyName, normalizedGst) : undefined;

  // Compile artwork files into notes if available for legacy/external integrations
  const artworkNotes = items
    .filter((item) => item.designFileName || item.designFileUrl)
    .map(
      (item) =>
        `[Artwork File]: ${item.productName} -> ${item.designFileName || "Design file"} (${item.designFileUrl || "Shared via WhatsApp"})`
    );

  const combinedNotes = [body.notes?.trim(), gstNote, ...artworkNotes].filter(Boolean).join("\n");

  return {
    id: crypto.randomUUID(),
    orderNumber: generateOrderNumber(),
    createdAt: new Date().toISOString(),
    status: "pending_payment",
    paymentStatus: "pending",
    userId,
    customer: {
      name: body.customer.name.trim(),
      email: body.customer.email.trim(),
      phone: body.customer.phone.trim(),
      address: body.customer.address.trim(),
      ...(wantsGstBill
        ? {
            wantsGstBill: true,
            companyName,
            gstNumber: normalizedGst,
          }
        : {}),
    },
    notes: combinedNotes || undefined,
    items,
    subtotal: body.subtotal,
  };
}
