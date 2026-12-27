import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/terms",
    defaultTitle: "Terms of Service",
    defaultDescription:
      "Terms of service, artwork approval, production timelines, and order policies for Fast Prints Bengaluru.",
  });
}

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-10 space-y-6 pb-14">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
        Terms of Service — Fast Prints Bengaluru
      </h1>
      <div className="space-y-4 text-sm text-ink-700 leading-relaxed rounded-2xl border border-ink-100 bg-white p-6">
        <p>
          <strong>1. Artwork &amp; Proofs:</strong> Customers are responsible for spelling, contact
          numbers, dimensions, and bleed accuracy in submitted artwork files. Soft proofs shared via
          WhatsApp or email must be approved prior to final production.
        </p>
        <p>
          <strong>2. Turnaround &amp; Delivery:</strong> Standard digital jobs and same-day orders
          placed before 12:00 Noon are processed promptly. Custom lanyards (min. 50 pcs, 3 days) and
          calendars (2 days minimum) follow stated production timelines.
        </p>
        <p>
          <strong>3. Color Tolerance:</strong> Slight color variations (5–8%) between RGB screens
          and CMYK digital/offset print output are industry standard across paper stocks and
          laminated finishes.
        </p>
        <p>
          <strong>4. GST &amp; Cancellation:</strong> Custom printed orders cannot be cancelled once
          sent to press. Official 18% GST invoices are issued for every confirmed order.
        </p>
      </div>
    </div>
  );
}
