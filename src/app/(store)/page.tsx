import { EcommerceHeroBanners } from "@/components/ecommerce-hero-banners";
import { HomeFaq } from "@/components/home-faq";
import { ProductCard } from "@/components/product-card";
import { ShopByNeedRail } from "@/components/shop-by-need-rail";
import { getHomepageContent, getProducts } from "@/lib/cms/queries";
import { buildFaqJsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Clock,
  MapPin,
  Printer,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";

export const metadata: Metadata = {
  title:
    "Best Print Shop in BTM Layout, Bangalore | Visiting Cards, Lanyards, Stickers & Banners",
  description:
    "Fast Prints is a top-rated digital & offset print shop in BTM 2nd Stage, Bengaluru (opp. Metro Pillar 154). Order 300GSM visiting cards, stickers, roll-up standees, PVC ID cards, 20mm lanyards, holders, invitations, calendars, diaries, t-shirts & flex banners with same-day pickup or Bangalore delivery.",
  alternates: {
    canonical: "/",
  },
};

const DEPARTMENT_SHOWCASE = [
  {
    id: "calendars-diaries",
    name: "Calendars & Diaries",
    shortName: "Calendars & Diaries",
    slug: "calendars-diaries",
    badge: "Sale of the Month",
    heroImage: "/images/banners/hero-calendars-hd.jpg",
    featured: [
      {
        name: "Desk Calendars",
        price: "From ₹180",
        href: "/products/table-calendars",
        image: "/images/products/table-calender.jpg",
      },
      {
        name: "Wall Calendars",
        price: "From ₹220",
        href: "/products/wall-calendars",
        image: "/images/products/wall-calendars.jpg",
      },
      {
        name: "Diaries & Planners",
        price: "From ₹350",
        href: "/products/diaries-planners",
        image: "/images/products/diary.jpg",
      },
    ],
  },
  {
    id: "visiting-cards",
    name: "Visiting Cards",
    shortName: "Visiting Cards",
    slug: "visiting-cards",
    badge: "Bestseller · 300GSM",
    heroImage: "/images/products/visiting-cards-studio-pro.jpg",
    featured: [
      {
        name: "300GSM Cards",
        price: "From ₹200",
        href: "/products/visiting-cards",
        image: "/images/products/business-cards.png",
      },
      {
        name: "Texture Cards",
        price: "From ₹350",
        href: "/products/texture-board-prints",
        image: "/images/products/linen-texture-board.jpg",
      },
      {
        name: "13x19 Card Sheets",
        price: "From ₹45",
        href: "/products/13x19-sheet-prints",
        image: "/images/products/sheet-prints-13x19-studio.jpg",
      },
    ],
  },
  {
    id: "office-stationery",
    name: "Office, Bills & Stamps",
    shortName: "Office, Bills & Stamps",
    slug: "office-stationery",
    badge: "Same-Day Available",
    heroImage: "/images/products/letterhead-stationery-desk-pro.jpg",
    featured: [
      {
        name: "Office Stationery",
        price: "From ₹850",
        href: "/products/letterheads",
        image: "/images/products/letterhead-stationery-desk-pro.jpg",
      },
      {
        name: "Bill Books & Registers",
        price: "From ₹280",
        href: "/category/bill-books-registers",
        image: "/images/products/bill-book-1-6-size.jpg",
      },
      {
        name: "Stamps & Seals",
        price: "From ₹180",
        href: "/category/stamps",
        image: "/images/products/self-ink-stamp-box.jpg",
      },
    ],
  },
  {
    id: "flyers-brochures",
    name: "Flyers & Brochures",
    shortName: "Flyers & Brochures",
    slug: "flyers-brochures",
    badge: "Fast Turnaround",
    heroImage: "/images/products/brochures-trifold-explore.jpg",
    featured: [
      {
        name: "Pamphlets / Flyers",
        price: "From ₹499",
        href: "/products/pamphlets",
        image: "/images/products/pamphlets-flyers-studio.jpg",
      },
      {
        name: "Tri-Fold Brochures",
        price: "From ₹999",
        href: "/products/brochures",
        image: "/images/products/brochures-trifold-explore.jpg",
      },
      {
        name: "Invitations",
        price: "From ₹249",
        href: "/products/invitations",
        image: "/images/products/invitation-cards-watercolor-pro.jpg",
      },
    ],
  },
  {
    id: "stickers-labels",
    name: "Stickers & Labels",
    shortName: "Stickers & Labels",
    slug: "stickers-labels",
    badge: "Die-Cut & Retail",
    heroImage: "/images/products/stickers-good-vibes-diecut.jpg",
    featured: [
      {
        name: "Die-Cut Stickers",
        price: "From ₹150",
        href: "/products/normal-stickers",
        image: "/images/products/stickers-good-vibes-diecut.jpg",
      },
      {
        name: "Gold Foil Stickers",
        price: "From ₹250",
        href: "/products/gold-stickers",
        image: "/images/products/gold-stickers-foil-sheet.jpg",
      },
      {
        name: "Barcode & MRP",
        price: "From ₹150",
        href: "/products/barcode-stickers",
        image: "/images/products/barcode-stickers-sheet.jpg",
      },
    ],
  },
  {
    id: "banners-signages",
    name: "Banners & Signs",
    shortName: "Banners & Signs",
    slug: "banners-signages",
    badge: "Banners · Standees · Boards",
    heroImage: "/images/products/banner-flex-billboard-pro.jpg",
    featured: [
      {
        name: "Banners & Standees",
        price: "From ₹1,100",
        href: "/category/banners-standees",
        image: "/images/products/rollup-standees-twin-pro.jpg",
      },
      {
        name: "Boards & Signs",
        price: "From ₹220",
        href: "/category/boards-signs",
        image: "/images/products/acrylic-led-signage-studio.jpg",
      },
      {
        name: "Personalised Gifts",
        price: "From ₹150",
        href: "/category/personalised-gifts",
        image: "/images/products/ceramic-mugs-pro.jpg",
      },
    ],
  },
];

const QUICK_CATEGORY_CHIPS = [
  { label: "⚡ Same-Day Delivery", href: "/same-day-delivery", highlight: true },
  { label: "01 Calendars & Diaries (Sale)", href: "/category/calendars-diaries", highlight: true },
  { label: "02 Visiting Cards", href: "/category/visiting-cards" },
  { label: "03 Office Stationery", href: "/category/office-stationery" },
  { label: "04 Flyers & Brochures", href: "/category/flyers-brochures" },
  { label: "05 Stickers & Labels", href: "/category/stickers-labels" },
  { label: "06 Banners & Standees", href: "/category/banners-standees" },
  { label: "07 Boards & Signs", href: "/category/boards-signs" },
  { label: "08 Bill Books & Registers", href: "/category/bill-books-registers" },
  { label: "09 Personalised Gifts", href: "/category/personalised-gifts" },
  { label: "10 Stamps & Seals", href: "/category/stamps" },
];

const CUSTOMER_REVIEWS = [
  {
    name: "Prem Kumar",
    role: "Studio & Retail Founder · Bengaluru",
    text: "I got my promotional posters, menu price book, and visiting cards printed at Fast Prints, and the quality exceeded my expectations. Crisp typography, vibrant colors, and very polite support throughout.",
  },
  {
    name: "David Zennie",
    role: "Creative Director · Bengaluru",
    text: "Fast Prints has been fantastic to work with! The print quality is top-notch, calibrated colors match our design files perfectly, and their same-day delivery in Bengaluru helped us meet tight client deadlines.",
  },
  {
    name: "Adhi Nidhish Gowda",
    role: "Corporate Operations · Bengaluru",
    text: "Placed an order for corporate duplicate bill books and desk calendars. The paper stock and binding were top quality, and the entire consignment was delivered in under 24 hours.",
  },
];

export default async function Home() {
  const [products, homepage] = await Promise.all([
    getProducts(),
    getHomepageContent(),
  ]);

  // Fast Prints customer favorite products
  const popularSlugs = [
    "visiting-cards",
    "flex-banners",
    "rollup-standees",
    "id-cards-pvc",
    "lanyard-tags",
    "rubber-stamps",
    "self-inking-seals",
    "gold-stickers",
  ];

  const popularProducts = popularSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter(Boolean) as typeof products;

  const localFaqs = [
    ...(homepage.faqs || []),
    {
      id: "btm-location",
      question: "Where is Fast Prints located in BTM Layout, Bengaluru?",
      answer:
        "Fast Prints is located at Landmark 15, 20th Main Road, below Canara Bank, opposite Metro Pillar 154, BTM 2nd Stage, Bengaluru 560076 — easily accessible from Koramangala, HSR Layout, JP Nagar, Jayanagar, and Silk Board.",
    },
    {
      id: "bangalore-delivery",
      question: "Do you deliver visiting cards, lanyards, and bulk prints across Bangalore?",
      answer:
        "Yes! We provide direct delivery across Bangalore (including Koramangala, HSR Layout, Indiranagar, Electronic City, Whitefield, JP Nagar & Jayanagar) as well as express walk-in counter pickup from BTM 2nd Stage Monday to Saturday, 10 AM – 7 PM.",
    },
  ];

  const faqJsonLd = buildFaqJsonLd(localFaqs);

  return (
    <div className="w-full bg-white space-y-10 sm:space-y-16 md:space-y-20 pb-16 sm:pb-20 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {/* 1. Fast Prints Polished Hero Stage + 3-Card Seasonal Feature + Category Carousel */}
      <EcommerceHeroBanners />

      {/* 2. Shop By Business Need (User's Popular Luxury Dark Cards Rail) */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <ShopByNeedRail needs={homepage.shopNeeds} />
      </div>

      {/* 3. Customer Favorites / Our Most Popular Products */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <section>
          <div className="mb-5 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3 border-b border-neutral-200/80 pb-3 sm:pb-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Customer Favorites</span>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl md:text-3xl font-extrabold text-[#131110] tracking-tight">
                Our Most Popular Products
              </h2>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-sm text-neutral-500">
                Explore the daily printing essentials businesses and creators rely on every day.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#131110] hover:text-amber-600 transition-colors shrink-0"
            >
              <span>Explore all</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>

      {/* 4. Shop by Category Department (Stationery, Customised Gifts, Parcel & Packaging, Marketing, Signages, Corporate) */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <section>
          <div className="mb-5 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3 border-b border-neutral-200/80 pb-3 sm:pb-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Print Categories</span>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl md:text-3xl font-extrabold text-[#131110] tracking-tight">
                Shop by Department
              </h2>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-sm text-neutral-500">
                Calendars &amp; Diaries Sale of the Month first, plus Visiting Cards, Office Stationery, Flyers, Stickers, Banners, Boards, Bill Books, Personalised Gifts &amp; Stamps.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#131110] hover:text-amber-600 transition-colors shrink-0"
            >
              <span>View all categories</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {QUICK_CATEGORY_CHIPS.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  chip.highlight
                    ? "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                    : "border border-neutral-200 bg-white text-neutral-800 hover:border-amber-400 hover:bg-neutral-50"
                }`}
              >
                {chip.label}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {DEPARTMENT_SHOWCASE.map((dept) => {
              const targetHref = `/category/${dept.slug}`;
              return (
              <div
                key={dept.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-lg"
              >
                {/* Photographic Hero Banner */}
                <Link
                  href={targetHref}
                  className="relative aspect-[16/9] w-full bg-[#f8f7f5] overflow-hidden block"
                >
                  <Image
                    src={dept.heroImage}
                    alt={dept.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

                  {/* Badges */}
                  <span className="absolute top-3.5 right-3.5 rounded-full bg-amber-400 text-neutral-950 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider shadow-xs">
                    {dept.badge}
                  </span>

                  {/* Title overlay */}
                  <div className="absolute bottom-3.5 left-4 right-4">
                    <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-white drop-shadow-md">
                      {dept.name}
                    </h3>
                  </div>
                </Link>

                {/* Bottom Body: Visual Mini-Grid of Featured Products */}
                <div className="p-5 sm:p-6 space-y-4 flex flex-col justify-between flex-1">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block mb-2.5">
                      Popular in {dept.shortName}
                    </span>

                    <div className="grid grid-cols-3 gap-2.5">
                      {dept.featured.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          className="group/item flex flex-col items-center text-center p-2 rounded-xl bg-neutral-50 hover:bg-neutral-100 transition-colors border border-neutral-100"
                        >
                          <div className="relative aspect-square w-full rounded-lg bg-white overflow-hidden mb-1.5 border border-neutral-200/60 flex items-center justify-center p-1">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              className="object-contain p-1 group-hover/item:scale-105 transition-transform"
                              sizes="80px"
                            />
                          </div>
                          <span className="text-[11px] font-bold text-neutral-900 line-clamp-1 group-hover/item:text-amber-600 transition-colors">
                            {item.name}
                          </span>
                          <span className="text-[10px] font-bold text-neutral-500">
                            {item.price}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <Link
                    href={targetHref}
                    className="w-full py-2.5 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs mt-2"
                  >
                    <span>Browse {dept.shortName}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 5. Editorial Brand Craft & BTM Layout Local SEO Statement */}
      <section className="border-y border-black/5 bg-[#f8f6f0] py-10 sm:py-16 md:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-4 sm:space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[11px] sm:text-xs font-bold text-neutral-800 border border-black/10 shadow-2xs">
            <MapPin className="h-3.5 w-3.5 text-amber-600" aria-hidden />
            <span>BTM 2nd Stage, Bengaluru · Opp. Metro Pillar 154 · Est. 2018</span>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#131110]">
            Fast Prints — Your Trusted Print Shop in BTM Layout, Bangalore
          </h1>

          <p className="text-xs sm:text-base leading-relaxed text-neutral-600">
            Located on 20th Main Road in BTM 2nd Stage, Fast Prints is Bengaluru&apos;s one-stop
            digital, offset, and large-format printing hub. From crisp 300GSM visiting cards,
            die-cut stickers, roll-up standees, PVC ID cards, and 20mm multicolor lanyards to
            invitations, 2027 calendars, corporate diaries, custom t-shirts, and flex banners — we
            serve startups, retail stores, schools, and businesses across BTM Layout, Koramangala,
            HSR Layout, JP Nagar, Jayanagar, and all of Bangalore with GST invoicing and fast
            turnaround.
          </p>

          <div className="pt-1 sm:pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[#131110] hover:bg-neutral-800 text-white px-5 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm font-bold shadow-sm transition-all"
            >
              <span>Explore All Products</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-[#131110] px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold shadow-2xs transition-all"
            >
              <MapPin className="h-3.5 w-3.5 text-amber-600" />
              <span>Visit BTM Store</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. What Our Customers Say (Real Reviews) */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <section>
          <div className="mb-6 sm:mb-10 text-center">
            <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-[#131110]">
              What Our Customers Say
            </h2>
            <p className="mt-1 text-[11px] sm:text-sm text-neutral-500">
              Real reviews from businesses, startups, and creators across Bengaluru.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-3">
            {CUSTOMER_REVIEWS.map((review) => (
              <div
                key={review.name}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200/90 bg-white p-4 sm:p-7 shadow-2xs hover:shadow-md transition-all"
              >
                <div>
                  <div className="mb-2.5 sm:mb-3.5 flex gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber-500" />
                    ))}
                  </div>

                  <p className="mb-4 sm:mb-5 text-xs sm:text-sm leading-relaxed text-neutral-700 italic">
                    &ldquo;{review.text}&rdquo;
                  </p>
                </div>

                <div className="border-t border-neutral-100 pt-2.5 sm:pt-3">
                  <p className="font-bold text-xs sm:text-sm text-[#131110]">{review.name}</p>
                  <p className="text-[11px] sm:text-xs text-neutral-500">{review.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 7. The Fast Prints Guarantee */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <section className="rounded-2xl border border-neutral-200/90 bg-[#f8f6f0] p-5 sm:p-12 shadow-2xs">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[#131110] tracking-tight">
              The Fast Prints Guarantee
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-neutral-500">
              Trusted by startups, retail stores, corporations, and agencies across Bengaluru.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-white border border-neutral-200/80 shadow-2xs">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 mb-3.5">
                <Truck className="h-6 w-6" />
              </span>
              <h4 className="font-bold text-sm text-[#131110]">Fast Local Dispatch</h4>
              <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
                Same-day &amp; 24-hr turnaround with local courier or express counter collection.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-white border border-neutral-200/80 shadow-2xs">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 mb-3.5">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <h4 className="font-bold text-sm text-[#131110]">100% Quality Assurance</h4>
              <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
                Premium 300/350GSM card stocks, calibrated color profiles, and razor-sharp cuts.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-white border border-neutral-200/80 shadow-2xs">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 mb-3.5">
                <Printer className="h-6 w-6" />
              </span>
              <h4 className="font-bold text-sm text-[#131110]">Complimentary Prepress Check</h4>
              <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
                Our technicians inspect file resolution, cut bleed &amp; margins before printing.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-white border border-neutral-200/80 shadow-2xs">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 mb-3.5">
                <Award className="h-6 w-6" />
              </span>
              <h4 className="font-bold text-sm text-[#131110]">Corporate &amp; GST Invoicing</h4>
              <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
                Input tax credit on every order, dedicated account support, and bulk volume rates.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 8. Local Printing FAQs (SEO & Customer Answers) */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <HomeFaq faqs={localFaqs} />
      </div>
    </div>
  );
}
