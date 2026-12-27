import { HomeFaq } from "@/components/home-faq";
import { getHomepageContent } from "@/lib/cms/queries";
import { buildFaqJsonLd } from "@/lib/seo";
import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/faq",
    defaultTitle: "Printing FAQ — BTM Layout & Bangalore Delivery, Timings & Pricing",
    defaultDescription:
      "Answers to common printing questions at Fast Prints Bengaluru: store location in BTM 2nd Stage, Bangalore delivery charges, minimum quantities for lanyards & holders, lamination options, and GST invoices.",
  });
}

export default async function FaqPage() {
  const homepage = await getHomepageContent();

  const faqs = [
    ...(homepage.faqs || []),
    {
      id: "btm-store",
      question: "Where is Fast Prints located in BTM Layout, Bengaluru?",
      answer:
        "We are at Landmark 15, 20th Main Road, below Canara Bank, opposite Metro Pillar 154, BTM 2nd Stage, Bengaluru 560076. Open Monday to Saturday from 10:00 AM to 7:00 PM.",
    },
    {
      id: "visiting-cards-lamination",
      question: "Can I order visiting cards with or without lamination?",
      answer:
        "Yes! On the Visiting Cards product page you can freely choose either No Lamination (Plain 300GSM board) or With Lamination (Matt, Glossy, or Velvet Touch) for any quantity from 100 to 2,000 cards.",
    },
    {
      id: "lanyards-holders",
      question: "What is the minimum quantity and delivery time for 20mm lanyards & holders?",
      answer:
        "20mm multicolor printed lanyards (tags) have a minimum order quantity of 50 pieces with a 3 Days Delivery Time. ID Card Holders have a minimum quantity of 10 pieces, and PVC ID Cards can be ordered separately.",
    },
    {
      id: "calendars-time",
      question: "How long do custom calendars take to print in Bangalore?",
      answer:
        "Both Tabletop Desk Calendars and Wall Calendars require a 2 Days minimum production and finishing timeline before dispatch or store pickup.",
    },
  ];

  const faqJsonLd = buildFaqJsonLd(faqs);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-10 space-y-8 pb-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Help &amp; FAQ</p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-ink-950">
          Frequently Asked Questions — Fast Prints Bengaluru
        </h1>
        <p className="text-sm sm:text-base text-ink-600">
          Everything you need to know about printing turnaround, artwork upload, BTM pickup, and
          Bangalore delivery.
        </p>
      </div>

      <HomeFaq faqs={faqs} />

      <div className="flex flex-wrap gap-3">
        <Link href="/products" className="btn-primary px-5 py-2.5 text-sm">
          Browse All Products
        </Link>
        <Link href="/contact" className="btn-secondary px-5 py-2.5 text-sm">
          Contact BTM Store
        </Link>
      </div>
    </div>
  );
}
