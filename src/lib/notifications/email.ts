import fs from "node:fs/promises";
import path from "node:path";
import { Resend } from "resend";
import type { Order, SiteSettings } from "@/types/admin";
import { formatINR } from "@/lib/currency";
import { parseGstBillingFromNotes } from "@/lib/orders/helpers";
import { SITE_URL } from "@/lib/seo";

type ResendAttachment = {
  filename: string;
  content?: Buffer;
  path?: string;
};

type ArtworkSummaryItem = {
  productName: string;
  fileName: string;
  fileUrl?: string;
  absoluteUrl?: string;
  attached: boolean;
  note?: string;
};

const MAX_TOTAL_ATTACHMENT_BYTES = 24 * 1024 * 1024; // Keep base64 payload safely under Resend's 40 MB cap

function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function fromAddress() {
  const rawFrom = process.env.RESEND_FROM_EMAIL?.trim().replace(/^["']|["']$/g, "");
  if (rawFrom && !rawFrom.toLowerCase().includes("@gmail.com")) {
    return rawFrom;
  }
  return "Fast Prints <onboarding@resend.dev>";
}

function escapeHtml(value: string | undefined | null): string {
  if (!value) return "";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatOrderDateIST(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return isoString;
  }
}

function toAbsoluteUrl(fileUrl?: string): string | undefined {
  if (!fileUrl) return undefined;
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl;
  const base = (process.env.NEXT_PUBLIC_SITE_URL || SITE_URL).replace(/\/+$/, "");
  const cleanPath = fileUrl.startsWith("/") ? fileUrl : `/${fileUrl}`;
  return `${base}${cleanPath}`;
}

function cleanOrderNotes(rawNotes?: string): string | undefined {
  const { cleanNotes } = parseGstBillingFromNotes(rawNotes);
  if (!cleanNotes) return undefined;
  const userLines = cleanNotes
    .split(/\r?\n/)
    .filter((line) => !/^\[Artwork File\]:/i.test(line.trim()));
  const result = userLines.join("\n").trim();
  return result || undefined;
}

function getCandidatePublicRoots(): string[] {
  const cwd = process.cwd();
  const roots = [path.join(cwd, "public")];
  if (!cwd.endsWith("fast-prints")) {
    roots.push(path.join(cwd, "fast-prints", "public"));
  }
  return Array.from(new Set(roots));
}

async function readLocalUploadBuffer(fileUrl: string): Promise<Buffer | null> {
  const cleanRel = fileUrl.split("?")[0].replace(/^\/+/, "");
  if (!cleanRel.startsWith("uploads/")) return null;

  for (const publicRoot of getCandidatePublicRoots()) {
    const uploadsRoot = path.resolve(publicRoot, "uploads");
    const resolved = path.resolve(publicRoot, cleanRel);
    if (!resolved.startsWith(uploadsRoot + path.sep)) {
      continue;
    }
    try {
      const stat = await fs.stat(resolved);
      if (stat.isFile()) {
        return await fs.readFile(resolved);
      }
    } catch {
      // Try next candidate directory
    }
  }
  return null;
}

async function prepareOrderAttachments(order: Order): Promise<{
  attachments: ResendAttachment[];
  artworks: ArtworkSummaryItem[];
}> {
  const attachments: ResendAttachment[] = [];
  const artworks: ArtworkSummaryItem[] = [];
  const seenUrls = new Set<string>();
  let totalBytes = 0;

  for (const item of order.items) {
    if (!item.designFileUrl && !item.designFileName) continue;

    const fileName = item.designFileName || "print-artwork";
    const fileUrl = item.designFileUrl;
    const absoluteUrl = toAbsoluteUrl(fileUrl);

    if (!fileUrl) {
      artworks.push({
        productName: item.productName,
        fileName,
        attached: false,
        note: "Shared via WhatsApp",
      });
      continue;
    }

    if (seenUrls.has(fileUrl)) {
      const alreadyAttached = attachments.some(
        (a) => a.filename === fileName || a.path === fileUrl,
      );
      artworks.push({
        productName: item.productName,
        fileName,
        fileUrl,
        absoluteUrl,
        attached: alreadyAttached,
        note: alreadyAttached ? "Attached to email" : "Available via download link",
      });
      continue;
    }
    seenUrls.add(fileUrl);

    if (/^https?:\/\//i.test(fileUrl)) {
      attachments.push({ filename: fileName, path: fileUrl });
      artworks.push({
        productName: item.productName,
        fileName,
        fileUrl,
        absoluteUrl,
        attached: true,
        note: "Attached to email",
      });
      continue;
    }

    const buffer = await readLocalUploadBuffer(fileUrl);
    if (!buffer) {
      artworks.push({
        productName: item.productName,
        fileName,
        fileUrl,
        absoluteUrl,
        attached: false,
        note: "File stored on server (use download link)",
      });
      continue;
    }

    if (totalBytes + buffer.length > MAX_TOTAL_ATTACHMENT_BYTES) {
      artworks.push({
        productName: item.productName,
        fileName,
        fileUrl,
        absoluteUrl,
        attached: false,
        note: `Too large for email attachment (${(buffer.length / (1024 * 1024)).toFixed(1)} MB) — use download link`,
      });
      continue;
    }

    totalBytes += buffer.length;
    attachments.push({ filename: fileName, content: buffer });
    artworks.push({
      productName: item.productName,
      fileName,
      fileUrl,
      absoluteUrl,
      attached: true,
      note: `Attached (${(buffer.length / 1024).toFixed(0)} KB)`,
    });
  }

  return { attachments, artworks };
}

function getBillingDetails(order: Order) {
  const parsed = parseGstBillingFromNotes(order.notes);
  const wantsGstBill = Boolean(order.customer.wantsGstBill || parsed.wantsGstBill);
  const gstNumber = order.customer.gstNumber || parsed.gstNumber;
  const companyName = order.customer.companyName || parsed.companyName;
  const userNotes = cleanOrderNotes(order.notes);

  return { wantsGstBill, gstNumber, companyName, userNotes };
}

function renderCustomerAndBillingHtml(order: Order): string {
  const { wantsGstBill, gstNumber, companyName, userNotes } = getBillingDetails(order);

  return `
    <div style="background:#f9fafb;border:1px solid #e5e7eb;padding:16px;border-radius:12px;">
      <div style="font-size:11px;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">
        Customer, Delivery &amp; Billing Details
      </div>
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size:13px;color:#1f2937;line-height:1.6;">
        <tr>
          <td style="padding:2px 0;width:130px;color:#6b7280;font-weight:600;vertical-align:top;">Customer Name:</td>
          <td style="padding:2px 0;font-weight:700;color:#111827;">${escapeHtml(order.customer.name)}</td>
        </tr>
        <tr>
          <td style="padding:2px 0;color:#6b7280;font-weight:600;vertical-align:top;">Phone:</td>
          <td style="padding:2px 0;">
            <a href="tel:${escapeHtml(order.customer.phone)}" style="color:#111827;font-weight:700;text-decoration:none;">${escapeHtml(order.customer.phone)}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:2px 0;color:#6b7280;font-weight:600;vertical-align:top;">Email:</td>
          <td style="padding:2px 0;">
            <a href="mailto:${escapeHtml(order.customer.email)}" style="color:#b45309;font-weight:600;text-decoration:none;">${escapeHtml(order.customer.email)}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:2px 0;color:#6b7280;font-weight:600;vertical-align:top;">Delivery Address:</td>
          <td style="padding:2px 0;">${escapeHtml(order.customer.address).replace(/\n/g, "<br/>")}</td>
        </tr>
        ${
          companyName
            ? `<tr>
                <td style="padding:2px 0;color:#6b7280;font-weight:600;vertical-align:top;">Company Name:</td>
                <td style="padding:2px 0;font-weight:700;color:#111827;">${escapeHtml(companyName)}</td>
              </tr>`
            : ""
        }
        <tr>
          <td style="padding:6px 0 2px 0;color:#6b7280;font-weight:600;vertical-align:top;border-top:1px dashed #e5e7eb;">GST Tax Invoice:</td>
          <td style="padding:6px 0 2px 0;border-top:1px dashed #e5e7eb;">
            ${
              wantsGstBill
                ? `<span style="display:inline-block;background:#dcfce7;color:#166534;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;">YES — GST BILL REQUESTED</span>`
                : `<span style="color:#4b5563;font-weight:600;">No (Standard Retail Bill)</span>`
            }
          </td>
        </tr>
        ${
          wantsGstBill && gstNumber
            ? `<tr>
                <td style="padding:2px 0;color:#6b7280;font-weight:600;vertical-align:top;">Customer GSTIN:</td>
                <td style="padding:2px 0;font-family:monospace;font-size:14px;font-weight:800;color:#92400e;">${escapeHtml(gstNumber)}</td>
              </tr>`
            : ""
        }
        <tr>
          <td style="padding:6px 0 2px 0;color:#6b7280;font-weight:600;vertical-align:top;border-top:1px dashed #e5e7eb;">Order Date:</td>
          <td style="padding:6px 0 2px 0;border-top:1px dashed #e5e7eb;">${escapeHtml(formatOrderDateIST(order.createdAt))}</td>
        </tr>
        <tr>
          <td style="padding:2px 0;color:#6b7280;font-weight:600;vertical-align:top;">Payment Status:</td>
          <td style="padding:2px 0;font-weight:700;text-transform:uppercase;">
            ${escapeHtml(order.paymentStatus)}${order.razorpayPaymentId ? ` (Payment ID: ${escapeHtml(order.razorpayPaymentId)})` : ""}
          </td>
        </tr>
      </table>
      ${
        userNotes
          ? `<div style="margin-top:10px;font-size:12px;color:#92400e;background:#fffbeb;border:1px solid #fde68a;padding:8px 12px;border-radius:8px;">
              <strong>Customer Notes:</strong> ${escapeHtml(userNotes).replace(/\n/g, "<br/>")}
            </div>`
          : ""
      }
    </div>
  `;
}

function orderItemsHtml(order: Order) {
  return order.items
    .map((item) => {
      const specs = [item.selectedSize, item.selectedFinish].filter(Boolean).join(" · ");
      const absUrl = toAbsoluteUrl(item.designFileUrl);
      const artworkHtml =
        item.designFileName || absUrl
          ? `<div style="font-size:12px;color:#065f46;background:#ecfdf5;border:1px solid #a7f3d0;padding:4px 8px;border-radius:6px;margin-top:6px;display:inline-block;">
              🎨 <strong>Artwork:</strong> ${escapeHtml(item.designFileName || "Design file")}
              ${
                absUrl
                  ? ` — <a href="${escapeHtml(absUrl)}" target="_blank" style="color:#047857;font-weight:700;text-decoration:underline;">Download File</a>`
                  : ""
              }
            </div>`
          : "";
      return `
        <tr>
          <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;vertical-align:top;">
            <div style="font-weight:bold;color:#1a140d;font-size:14px;">${escapeHtml(item.productName)}</div>
            ${specs ? `<div style="font-size:12px;color:#555;margin-top:3px;">Specs: ${escapeHtml(specs)}</div>` : ""}
            <div style="font-size:12px;color:#666;margin-top:3px;">Qty: ${item.quantity} × ${item.selectedUnits || 1} units @ ${formatINR(item.unitPrice)}</div>
            ${artworkHtml}
          </td>
          <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:bold;color:#111;vertical-align:top;font-size:14px;white-space:nowrap;">
            ${formatINR(item.lineTotal)}
          </td>
        </tr>`;
    })
    .join("");
}

function renderAttachmentsSummaryHtml(artworks: ArtworkSummaryItem[]): string {
  if (artworks.length === 0) return "";
  const rows = artworks
    .map(
      (art) => `
      <li style="margin-bottom:6px;font-size:13px;color:#1f2937;">
        <strong>${escapeHtml(art.productName)}:</strong> ${escapeHtml(art.fileName)}
        ${art.note ? `<span style="color:#047857;font-size:12px;"> (${escapeHtml(art.note)})</span>` : ""}
        ${
          art.absoluteUrl
            ? ` — <a href="${escapeHtml(art.absoluteUrl)}" target="_blank" style="color:#b45309;font-weight:700;text-decoration:underline;">Open / Download</a>`
            : ""
        }
      </li>`,
    )
    .join("");

  return `
    <div style="background:#fffbeb;border:1px solid #fde68a;padding:14px 16px;border-radius:12px;">
      <div style="font-size:11px;font-weight:800;color:#92400e;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">
        Uploaded Artwork &amp; Attachments (${artworks.length})
      </div>
      <ul style="margin:0;padding-left:18px;line-height:1.5;">
        ${rows}
      </ul>
    </div>
  `;
}

async function sendWithAttachmentFallback(
  resend: Resend,
  payload: {
    from: string;
    to: string;
    replyTo?: string;
    subject: string;
    html: string;
    attachments: ResendAttachment[];
  },
) {
  const firstAttempt = await resend.emails.send({
    from: payload.from,
    to: payload.to,
    replyTo: payload.replyTo,
    subject: payload.subject,
    html: payload.html,
    ...(payload.attachments.length > 0 ? { attachments: payload.attachments } : {}),
  });

  if (!firstAttempt.error || payload.attachments.length === 0) {
    return firstAttempt;
  }

  console.warn("Resend email with attachments failed, retrying without binary attachments:", firstAttempt.error);
  return await resend.emails.send({
    from: payload.from,
    to: payload.to,
    replyTo: payload.replyTo,
    subject: payload.subject,
    html: payload.html,
  });
}

export async function sendCustomerOrderEmail(order: Order, settings: SiteSettings, whatsappUrl: string) {
  const resend = getResend();
  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping customer email");
    return { sent: false as const, reason: "not_configured" as const };
  }

  const { attachments, artworks } = await prepareOrderAttachments(order);
  const { wantsGstBill, gstNumber } = getBillingDetails(order);

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"/><title>Order Confirmed — ${escapeHtml(order.orderNumber)}</title></head>
    <body style="margin:0;padding:0;background-color:#f4f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#f4f4f6;padding:30px 10px;">
        <tr>
          <td align="center">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.08);">
              
              <!-- Header Strip -->
              <tr>
                <td style="background-color:#0d0a08;padding:24px 30px;border-bottom:3px solid #f59e0b;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                      <td>
                        <div style="font-size:20px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">FAST PRINTS</div>
                        <div style="font-size:11px;font-weight:700;color:#f59e0b;letter-spacing:2px;margin-top:2px;">BTM 2ND STAGE, BENGALURU</div>
                      </td>
                      <td align="right">
                        <span style="background:rgba(245,158,11,0.2);color:#fbbf24;font-size:11px;font-weight:800;padding:6px 12px;border-radius:20px;border:1px solid rgba(245,158,11,0.4);">
                          ORDER CONFIRMED
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Greeting & Reference -->
              <tr>
                <td style="padding:28px 30px 16px 30px;">
                  <div style="font-size:16px;font-weight:bold;color:#1a140d;">Hi ${escapeHtml(order.customer.name)},</div>
                  <p style="font-size:14px;color:#4a4a4a;line-height:1.6;margin:8px 0 0 0;">
                    Thank you for ordering with <strong>${escapeHtml(settings.businessName)}</strong>. Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been registered successfully.
                    ${wantsGstBill && gstNumber ? `Your GST Tax Invoice will include GSTIN <strong>${escapeHtml(gstNumber)}</strong>.` : ""}
                  </p>
                  
                  <div style="margin-top:16px;background:#fef3c7;border:1px solid #fde68a;padding:12px 16px;border-radius:10px;font-size:13px;color:#92400e;">
                    ⚡ <strong>Same-Day Pickup Notice:</strong> For same-day store pickup or express delivery, orders must be placed before <strong>2:00 PM</strong>.
                  </div>
                </td>
              </tr>

              <!-- Order Summary Table -->
              <tr>
                <td style="padding:0 30px;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;margin-top:10px;">
                    <tr style="background:#f9fafb;">
                      <th align="left" style="padding:10px 16px;font-size:11px;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e5e7eb;">Print Items &amp; Specifications</th>
                      <th align="right" style="padding:10px 16px;font-size:11px;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e5e7eb;">Total</th>
                    </tr>
                    ${orderItemsHtml(order)}
                    <tr style="background:#fafafa;">
                      <td style="padding:14px 16px;font-weight:bold;color:#111;font-size:14px;">Total Order Amount (incl. GST)</td>
                      <td align="right" style="padding:14px 16px;font-weight:900;color:#d97706;font-size:18px;">${formatINR(order.subtotal)}</td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Customer & Billing Box -->
              <tr>
                <td style="padding:18px 30px 10px 30px;">
                  ${renderCustomerAndBillingHtml(order)}
                </td>
              </tr>

              ${
                artworks.length > 0
                  ? `<tr>
                      <td style="padding:6px 30px 14px 30px;">
                        ${renderAttachmentsSummaryHtml(artworks)}
                      </td>
                    </tr>`
                  : ""
              }

              <!-- Action Button -->
              <tr>
                <td align="center" style="padding:10px 30px 30px 30px;">
                  <a href="${escapeHtml(whatsappUrl)}" target="_blank" style="display:inline-block;background-color:#25D366;color:#ffffff;font-size:14px;font-weight:800;text-decoration:none;padding:14px 28px;border-radius:10px;box-shadow:0 4px 14px rgba(37,211,102,0.35);">
                    💬 Connect on WhatsApp for Quick Confirmation
                  </a>
                  <div style="font-size:12px;color:#9ca3af;margin-top:16px;">
                    Questions? Call us directly on <strong>${escapeHtml(settings.phone)}</strong> or visit our BTM 2nd Stage store.
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f9fafb;padding:20px 30px;border-top:1px solid #e5e7eb;text-align:center;font-size:12px;color:#6b7280;">
                  © ${new Date().getFullYear()} ${escapeHtml(settings.businessName)}. All rights reserved.<br/>
                  ${escapeHtml(settings.addressLines.join(", "))}
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const sender = fromAddress();
  const { error } = await sendWithAttachmentFallback(resend, {
    from: sender,
    to: order.customer.email,
    subject: `Order confirmed — ${order.orderNumber}`,
    html,
    attachments,
  });

  if (error) {
    console.warn(`Customer email failed (from: ${sender}):`, error.message);
    const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL ?? settings.email;

    if (ownerEmail && order.customer.email.toLowerCase() !== ownerEmail.toLowerCase()) {
      console.log(`[FALLBACK] Forwarding customer receipt to owner email: ${ownerEmail}`);
      const retryResult = await sendWithAttachmentFallback(resend, {
        from: sender,
        to: ownerEmail,
        subject: `[TEST CUSTOMER RECEIPT -> ${order.customer.email}] Order confirmed — ${order.orderNumber}`,
        html: `<p style="background:#fff3cd;padding:10px;border-radius:6px;font-size:12px;color:#856404;">
                ⚠️ <strong>DELIVERY FALLBACK NOTICE:</strong> Direct send to ${escapeHtml(order.customer.email)} failed.<br/>
                <strong>Sender used:</strong> ${escapeHtml(sender)}<br/>
                <strong>Resend error:</strong> ${escapeHtml(error.message)}
               </p>` + html,
        attachments,
      });
      if (!retryResult.error) {
        return { sent: true as const, redirectedToOwner: true };
      }
    }

    return { sent: false as const, reason: "api_error" as const };
  }

  return { sent: true as const };
}

export async function sendOwnerOrderEmail(order: Order, settings: SiteSettings, customerWhatsAppUrl: string) {
  const resend = getResend();
  const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL ?? settings.email;

  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping owner email");
    return { sent: false as const, reason: "not_configured" as const };
  }

  const { attachments, artworks } = await prepareOrderAttachments(order);
  const { wantsGstBill, gstNumber } = getBillingDetails(order);

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"/><title>New Store Order ${escapeHtml(order.orderNumber)}</title></head>
    <body style="margin:0;padding:0;background-color:#f4f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#f4f4f6;padding:30px 10px;">
        <tr>
          <td align="center">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.08);">
              
              <!-- Header -->
              <tr>
                <td style="background-color:#0d0a08;padding:20px 30px;border-bottom:3px solid #10b981;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                      <td>
                        <div style="font-size:18px;font-weight:900;color:#ffffff;">NEW STORE ORDER RECEIVED</div>
                        <div style="font-size:13px;font-weight:bold;color:#10b981;margin-top:2px;">
                          Ref: ${escapeHtml(order.orderNumber)}${wantsGstBill && gstNumber ? ` · GSTIN: ${escapeHtml(gstNumber)}` : ""}
                        </div>
                      </td>
                      <td align="right">
                        <div style="font-size:22px;font-weight:900;color:#ffffff;">${formatINR(order.subtotal)}</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Customer & Billing Info -->
              <tr>
                <td style="padding:22px 30px 12px 30px;">
                  ${renderCustomerAndBillingHtml(order)}
                </td>
              </tr>

              ${
                artworks.length > 0
                  ? `<tr>
                      <td style="padding:4px 30px 12px 30px;">
                        ${renderAttachmentsSummaryHtml(artworks)}
                      </td>
                    </tr>`
                  : ""
              }

              <!-- Order Items Table -->
              <tr>
                <td style="padding:4px 30px 20px 30px;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
                    <tr style="background:#f9fafb;">
                      <th align="left" style="padding:10px 16px;font-size:11px;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e5e7eb;">Ordered Print Items</th>
                      <th align="right" style="padding:10px 16px;font-size:11px;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e5e7eb;">Amount</th>
                    </tr>
                    ${orderItemsHtml(order)}
                    <tr style="background:#fafafa;">
                      <td style="padding:14px 16px;font-weight:bold;color:#111;font-size:14px;">Total Payable (incl. GST)</td>
                      <td align="right" style="padding:14px 16px;font-weight:900;color:#059669;font-size:18px;">${formatINR(order.subtotal)}</td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Action Button -->
              <tr>
                <td align="center" style="padding:6px 30px 30px 30px;">
                  <a href="${escapeHtml(customerWhatsAppUrl)}" target="_blank" style="display:inline-block;background-color:#25D366;color:#ffffff;font-size:14px;font-weight:800;text-decoration:none;padding:14px 28px;border-radius:10px;box-shadow:0 4px 14px rgba(37,211,102,0.35);">
                    💬 WhatsApp Customer (${escapeHtml(order.customer.phone)})
                  </a>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const { error } = await sendWithAttachmentFallback(resend, {
    from: fromAddress(),
    to: ownerEmail,
    replyTo: order.customer.email,
    subject: `New order ${order.orderNumber} — ${order.customer.name} (${formatINR(order.subtotal)})${wantsGstBill && gstNumber ? ` [GST: ${gstNumber}]` : ""}`,
    html,
    attachments,
  });

  if (error) {
    console.error("Owner email failed:", error);
    return { sent: false as const, reason: "api_error" as const };
  }

  return { sent: true as const };
}
