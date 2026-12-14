import crypto from "crypto";
import Razorpay from "razorpay";
import { getPaymentSettings } from "@/lib/cms/queries";
import { SITE_URL } from "@/lib/seo";
import type { AdminPaymentSettingsView } from "@/types/admin";

export type ResolvedRazorpayConfig = {
  enabled: boolean;
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  source: "admin" | "env" | "mixed" | "unconfigured";
};

function getEnvRazorpayCredentials() {
  const keyId = (
    process.env.RAZORPAY_KEY_ID ??
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ??
    ""
  ).trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET ?? "").trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET ?? "").trim();
  return { keyId, keySecret, webhookSecret };
}

function maskSecret(secret: string): string {
  if (!secret) return "";
  if (secret.length <= 4) return "••••";
  return `••••••••${secret.slice(-4)}`;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
  } catch {
    return false;
  }
}

/**
 * Resolves live Razorpay credentials from Admin Payment Settings with server environment fallback.
 * If keys are configured in environment variables and admin settings were never saved yet,
 * Razorpay is enabled automatically.
 */
export async function getRazorpayConfig(): Promise<ResolvedRazorpayConfig> {
  const [stored, env] = await Promise.all([
    getPaymentSettings(),
    Promise.resolve(getEnvRazorpayCredentials()),
  ]);

  const keyId = stored.keyId || env.keyId;
  const keySecret = stored.keySecret || env.keySecret;
  const webhookSecret = stored.webhookSecret || env.webhookSecret;
  const hasCreds = Boolean(keyId && keySecret);
  const toggleOn = stored.updatedAt ? stored.razorpayEnabled : hasCreds;

  const usesAdmin = Boolean(stored.keyId || stored.keySecret || stored.webhookSecret);
  const usesEnv = Boolean(
    (!stored.keyId && env.keyId) ||
      (!stored.keySecret && env.keySecret) ||
      (!stored.webhookSecret && env.webhookSecret),
  );
  const source =
    usesAdmin && usesEnv
      ? "mixed"
      : usesAdmin
        ? "admin"
        : usesEnv
          ? "env"
          : "unconfigured";

  return {
    enabled: hasCreds && toggleOn,
    keyId,
    keySecret,
    webhookSecret,
    source,
  };
}

/** Builds a secret-safe view of Razorpay settings for the Admin Settings UI. */
export async function getAdminPaymentSettingsView(): Promise<AdminPaymentSettingsView> {
  const stored = await getPaymentSettings();
  const env = getEnvRazorpayCredentials();
  const effectiveKeySecret = stored.keySecret || env.keySecret;
  const effectiveWebhookSecret = stored.webhookSecret || env.webhookSecret;
  const effectiveKeyId = stored.keyId || env.keyId;
  const envConfigured = Boolean(env.keyId && env.keySecret);

  return {
    razorpayEnabled: stored.updatedAt
      ? stored.razorpayEnabled
      : Boolean(effectiveKeyId && effectiveKeySecret),
    keyId: effectiveKeyId,
    hasKeySecret: Boolean(effectiveKeySecret),
    keySecretHint: maskSecret(effectiveKeySecret),
    hasWebhookSecret: Boolean(effectiveWebhookSecret),
    webhookSecretHint: maskSecret(effectiveWebhookSecret),
    envConfigured,
    webhookUrl: `${SITE_URL.replace(/\/+$/, "")}/api/orders/webhook`,
    updatedAt: stored.updatedAt,
  };
}

export async function getRazorpayClient() {
  const config = await getRazorpayConfig();
  if (!config.keyId || !config.keySecret) {
    throw new Error("Razorpay credentials are not configured");
  }
  return new Razorpay({ key_id: config.keyId, key_secret: config.keySecret });
}

export async function verifyPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
): Promise<boolean> {
  const { keySecret } = await getRazorpayConfig();
  if (!keySecret) return false;

  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac("sha256", keySecret).update(payload).digest("hex");
  return timingSafeEqualHex(expected, razorpaySignature);
}

export async function verifyWebhookSignature(
  body: string,
  signature: string,
): Promise<boolean> {
  const { webhookSecret } = await getRazorpayConfig();
  if (!webhookSecret) return false;

  const expected = crypto.createHmac("sha256", webhookSecret).update(body).digest("hex");
  return timingSafeEqualHex(expected, signature);
}

export async function createRazorpayOrder(amountInr: number, receipt: string) {
  const client = await getRazorpayClient();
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
