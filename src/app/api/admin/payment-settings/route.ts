import { requireAdminApi } from "@/lib/cms/api-auth";
import { getPaymentSettings, savePaymentSettings } from "@/lib/cms/queries";
import { getAdminPaymentSettingsView } from "@/lib/razorpay";
import { NextResponse } from "next/server";

type UpdatePaymentSettingsPayload = {
  razorpayEnabled?: boolean;
  keyId?: string;
  keySecret?: string;
  webhookSecret?: string;
  clearKeySecret?: boolean;
  clearWebhookSecret?: boolean;
};

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  return NextResponse.json(await getAdminPaymentSettingsView());
}

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const body = (await request.json()) as UpdatePaymentSettingsPayload;
  const existing = await getPaymentSettings();

  const nextKeyId =
    typeof body.keyId === "string" ? body.keyId.trim() : existing.keyId;
  const nextKeySecret = body.clearKeySecret
    ? ""
    : typeof body.keySecret === "string" && body.keySecret.trim()
      ? body.keySecret.trim()
      : existing.keySecret;
  const nextWebhookSecret = body.clearWebhookSecret
    ? ""
    : typeof body.webhookSecret === "string" && body.webhookSecret.trim()
      ? body.webhookSecret.trim()
      : existing.webhookSecret;

  const envKeyId = (
    process.env.RAZORPAY_KEY_ID ??
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ??
    ""
  ).trim();
  const envKeySecret = (process.env.RAZORPAY_KEY_SECRET ?? "").trim();

  const effectiveKeyId = nextKeyId || envKeyId;
  const effectiveKeySecret = nextKeySecret || envKeySecret;
  const wantsEnabled = Boolean(body.razorpayEnabled);

  if (wantsEnabled && (!effectiveKeyId || !effectiveKeySecret)) {
    return NextResponse.json(
      {
        error:
          "Please enter both Razorpay Key ID and Razorpay Key Secret before enabling online payments.",
      },
      { status: 400 },
    );
  }

  if (nextKeyId && !/^rzp_(test|live)_[A-Za-z0-9]+$/i.test(nextKeyId)) {
    return NextResponse.json(
      {
        error:
          "Razorpay Key ID should start with rzp_test_ or rzp_live_ (for example rzp_live_xxxxxxxx).",
      },
      { status: 400 },
    );
  }

  await savePaymentSettings({
    razorpayEnabled: wantsEnabled,
    keyId: nextKeyId,
    keySecret: nextKeySecret,
    webhookSecret: nextWebhookSecret,
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json(await getAdminPaymentSettingsView());
}
