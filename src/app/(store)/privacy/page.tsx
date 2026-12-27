import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/privacy",
    defaultTitle: "Privacy Policy",
    defaultDescription:
      "How Fast Prints Bengaluru collects, uses, and protects your order details and uploaded print artwork.",
  });
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-10 space-y-6 pb-14">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
        Privacy Policy — Fast Prints Bengaluru
      </h1>
      <div className="space-y-4 text-sm text-ink-700 leading-relaxed rounded-2xl border border-ink-100 bg-white p-6">
        <p>
          <strong>Information We Collect:</strong> We collect your name, email address, phone
          number, delivery address, and uploaded artwork solely to fulfill your printing orders,
          share soft proofs, send order updates, and issue GST tax invoices.
        </p>
        <p>
          <strong>Artwork Confidentiality:</strong> Design files, company logos, and employee ID
          card records uploaded to Fast Prints Bengaluru are kept confidential and used strictly for
          producing your requested order.
        </p>
        <p>
          <strong>Contact:</strong> For privacy or data removal inquiries, email{" "}
          <a href="mailto:fastprintsdigital@gmail.com" className="text-brand-700 font-semibold hover:underline">
            fastprintsdigital@gmail.com
          </a>{" "}
          or call +91 63669 12357.
        </p>
      </div>
    </div>
  );
}
