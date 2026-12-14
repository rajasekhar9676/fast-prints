import crypto from "crypto";
import Razorpay from "razorpay";

function cleanEnv(value: string | undefined): string {
  return (value ?? "").trim().replace(/^["']|["']$/g, "");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
  } catch {
    return false;
  }
}

export function getRazorpayKeyId(): string {
  return cleanEnv(process.env.RAZORPAY_KEY_ID) || cleanEnv(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);
}

export function getRazorpayKeySecret(): string {
  return cleanEnv(process.env.RAZORPAY_KEY_SECRET);
}

export function getRazorpayWebhookSecret(): string {
  return cleanEnv(process.env.RAZORPAY_WEBHOOK_SECRET);
}

export function isRazorpayConfigured(): boolean {
  return Boolean(getRazorpayKeyId() && getRazorpayKeySecret());
}

export function getRazorpayClient() {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured in environment variables");
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export function verifyPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
): boolean {
  const secret = getRazorpayKeySecret();
  if (!secret) return false;

  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return timingSafeEqualHex(expected, razorpaySignature);
}

export function verifyWebhookSignature(body: string, signature: string): boolean {
  const secret = getRazorpayWebhookSecret();
  if (!secret) return false;

  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  return timingSafeEqualHex(expected, signature);
}

export async function createRazorpayOrder(amountInr: number, receipt: string) {
  const client = getRazorpayClient();
  const amountPaise = Math.round(amountInr * 100);

  if (amountPaise < 100) {
    throw new Error("Order amount must be at least ₹1");
  }

  return client.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt,
    notes: { receipt },
  });
}
