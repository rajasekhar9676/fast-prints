import type { SiteSettings } from "@/types/admin";
import type { Product } from "@/types/product";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.fastprintsdigital.in"
).replace(/\/+$/, "");

export const SITE_NAME = "Fast Prints Bengaluru";
export const DEFAULT_OG_IMAGE = "/images/banners/hero-calendars-hd.jpg";

export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildLocalBusinessJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    additionalType: "https://schema.org/PrintShop",
    "@id": `${SITE_URL}/#localbusiness`,
    name: settings.businessName || SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/logo.png"),
    image: absoluteUrl("/logo.png"),
    telephone: settings.phone || "+91 63669 12357",
    email: settings.email || "fastprintsdigital@gmail.com",
    priceRange: "₹₹",
    description:
      "Fast Prints Bengaluru — commercial digital printing, 300GSM visiting cards, 20mm multicolor lanyards, PVC ID cards, roll-up standees, flex banners, stickers, calendars, diaries & corporate gifting in BTM 2nd Stage, Bengaluru.",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "Landmark: 15, 20th Main Rd, below Canara Bank, opp. Metro Pillar 154, BTM 2nd Stage, Kuvempu Nagar",
      addressLocality: "Bengaluru",
      addressRegion: "KA",
      postalCode: "560076",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 12.9166,
      longitude: 77.6101,
    },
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
      { "@type": "Place", name: "BTM Layout" },
      { "@type": "Place", name: "Koramangala" },
      { "@type": "Place", name: "HSR Layout" },
      { "@type": "Place", name: "Jayanagar" },
      { "@type": "Place", name: "JP Nagar" },
      { "@type": "Place", name: "Indiranagar" },
    ],
    sameAs: [SITE_URL],
  };
}

export function buildProductJsonLd(product: Product) {
  const imageUrl = absoluteUrl(product.image || "/logo.png");
  const productUrl = absoluteUrl(`/products/${product.slug}`);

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
