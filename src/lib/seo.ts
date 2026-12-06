import type { SiteSettings } from "@/types/admin";
import type { FaqItem } from "@/types/cms-content";
import type { Product } from "@/types/product";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://fastprintsdigital.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Fast Prints Bengaluru";
export const DEFAULT_OG_IMAGE = "/images/banners/hero-calendars-hd.jpg";

export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function resolveCategoryHref(slug: string): string {
  if (slug === "visiting-cards") return "/category/visiting-cards";
  return `/${slug}`;
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: ["Fast Prints BTM Layout", "Fast Prints Bangalore", "Fast Prints Digital"],
    inLanguage: "en-IN",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search/{search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildLocalBusinessJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Store"],
    additionalType: "https://schema.org/PrintShop",
    "@id": `${SITE_URL}/#localbusiness`,
    name: settings.businessName || SITE_NAME,
    alternateName: "Fast Prints BTM Layout Bangalore",
    url: SITE_URL,
    logo: absoluteUrl("/logo.png"),
    image: [
      absoluteUrl("/logo.png"),
      absoluteUrl("/images/banners/hero-calendars-hd.jpg"),
      absoluteUrl("/images/banners/hero-diaries-hd.jpg"),
    ],
    telephone: settings.phone || "+91 63669 12357",
    email: settings.email || "fastprintsdigital@gmail.com",
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, UPI, Credit Card, Debit Card, Bank Transfer, Razorpay",
    description:
      "Top-rated commercial digital and offset printer shop in BTM 2nd Stage, Bengaluru. Specializing in 300GSM visiting cards, die-cut stickers, roll-up standees, PVC ID cards, 20mm multicolor lanyards, card holders, wedding & event invitations, 2027 calendars, corporate diaries, custom t-shirts, and flex banners across Bangalore.",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "Landmark: 15, 20th Main Rd, below Canara Bank, opp. Metro Pillar 154, BTM 2nd Stage, Kuvempu Nagar",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      postalCode: "560076",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 12.9166,
      longitude: 77.6101,
    },
    hasMap:
      "https://www.google.com/maps?q=Landmark+15+20th+Main+Road+BTM+Layout+2nd+Stage+Bengaluru+560076",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "10:00",
        closes: "19:00",
      },
    ],
    areaServed: [
      { "@type": "City", name: "Bengaluru" },
      { "@type": "City", name: "Bangalore" },
      { "@type": "Place", name: "BTM Layout" },
      { "@type": "Place", name: "BTM 1st Stage" },
      { "@type": "Place", name: "BTM 2nd Stage" },
      { "@type": "Place", name: "Koramangala" },
      { "@type": "Place", name: "HSR Layout" },
      { "@type": "Place", name: "Jayanagar" },
      { "@type": "Place", name: "JP Nagar" },
      { "@type": "Place", name: "Bannerghatta Road" },
      { "@type": "Place", name: "Silk Board" },
      { "@type": "Place", name: "Electronic City" },
      { "@type": "Place", name: "Indiranagar" },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "540",
      bestRating: "5",
      worstRating: "1",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Printing Services & Products in BTM Layout Bangalore",
      itemListElement: [
        "Visiting Cards Printing in BTM Bangalore",
        "Die-Cut & Mirror Coat Stickers",
        "Roll-Up Standees & Exhibition Displays",
        "PVC ID Cards & 20mm Multicolor Lanyards",
        "ID Card Holders",
        "Wedding & Corporate Invitations",
        "2027 Desk & Wall Calendars",
        "Executive Diaries & Planners",
        "Custom T-Shirt Printing",
        "Flex & Vinyl Banners",
      ].map((name) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name,
          areaServed: "Bengaluru",
        },
      })),
    },
    sameAs: [SITE_URL],
  };
}

export function buildProductJsonLd(product: Product) {
  const imageUrl = absoluteUrl(product.image || "/logo.png");
  const productUrl = absoluteUrl(`/${product.slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.shortDescription,
    image: [imageUrl, ...(product.gallery || []).map(absoluteUrl)],
    sku: product.id,
    mpn: product.slug,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: product.basePrice,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
    ...(product.rating && product.reviewCount
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
