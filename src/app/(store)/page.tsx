import { EcommerceHeroBanners } from "@/components/ecommerce-hero-banners";
import { HomeFaq } from "@/components/home-faq";
import { Press3dShowcase } from "@/components/press-3d-showcase";
import { ShopByNeedRail } from "@/components/shop-by-need-rail";
import { getHomepageContent } from "@/lib/cms/queries";
import { buildFaqJsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Gift,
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
    "Fast Prints is a top-rated digital & offset print shop in BTM 2nd Stage, Bengaluru (opp. Metro Pillar 154). Order 350GSM visiting cards, rounded cards, stickers, roll-up standees, PVC ID cards, 20mm lanyards, invitations, calendars, diaries, personalised gifts & flex banners with same-day pickup or Bangalore delivery.",
  alternates: {
    canonical: "/",
  },
};

const QUICK_CATEGORY_CHIPS = [
  { label: "Same-Day Delivery", href: "/same-day-delivery", highlight: true },
  { label: "Calendars & Diaries · Sale", href: "/calendars-diaries", highlight: true },
  { label: "Standard Visiting Cards", href: "/visiting-cards" },
  { label: "Rounded Cards", href: "/rounded-visiting-cards" },
  { label: "Premium Cards", href: "/premium-visiting-cards" },
  { label: "Office Stationery", href: "/office-stationery" },
  { label: "Flyers & Brochures", href: "/flyers-brochures" },
  { label: "Stickers & Labels", href: "/stickers-labels" },
  { label: "Banners & Standees", href: "/banners-standees" },
  { label: "Boards & Signs", href: "/boards-signs" },
  { label: "Bill Books & Registers", href: "/bill-books-registers" },
  { label: "Personalised Gifts", href: "/personalised-gifts" },
  { label: "Stamps & Seals", href: "/stamps" },
];

const GIFT_TILES = [
  {
    name: "Custom T-Shirts",
    tag: "Cotton & Polo · Events",
    price: "From ₹250",
    href: "/tshirt-printing",
    image: "/images/products/printed-t-shirt.jpg",
  },
  {
    name: "Printed Caps",
    tag: "Corporate & Promotions",
    price: "From ₹180",
    href: "/cap-printing",
    image: "/images/products/printed-cap.jpg",
  },
  {
    name: "Photo Cushions",
    tag: "Full-Color Pillow Print",
    price: "From ₹350",
    href: "/pillow-print",
    image: "/images/products/printed-pillow.jpg",
  },
  {
    name: "Mouse Pads & Gifts",
    tag: "Desk & Keychain Merch",
    price: "From ₹150",
    href: "/mouse-pad-print",
    image: "/images/products/printed-mouse-pad.jpg",
  },
];

const DEPARTMENT_RUNWAY = [
  {
    name: "Visiting Cards Studio",
    subtitle: "Standard 350GSM · Smooth Rounded · Needle, Linen & Gold/Silver Metallic",
    href: "/category/visiting-cards",
    badge: "Bestseller",
    image: "/images/products/premium-visiting-cards-studio.jpg",
  },
  {
    name: "Stationery, Bills & Stamps",
    subtitle: "Letterheads, 9×4 & A4 Envelopes, 1/4 & 1/8 Bill Books, IDs & Seals",
    href: "/office-stationery",
    badge: "Same-Day",
    image: "/images/products/letterhead-stationery-desk-pro.jpg",
  },
  {
    name: "N.T. Stickers & Brochures",
    subtitle: "White PVC, Transparent, Gold/Silver N.T. Labels (1×1 to 6×6) & Booklets",
    href: "/stickers-labels",
    badge: "Precision Cut",
    image: "/images/products/non-tearable-pvc-stickers.jpg",
  },
  {
    name: "Banners, Standees & Boards",
    subtitle: "Flex Banners, 6×3ft Roll-Up Standees, Sunboards & 2D/3D Illuminated Signs",
    href: "/banners-signages",
    badge: "Large Format",
    image: "/images/products/rollup-standees-twin-pro.jpg",
  },
];

const FEATURED_HIGHLIGHT_ROWS = [
  {
    title: "Rounded Corner Visiting Cards",
    meta: "350GSM Die-Cut Smooth Corners · Matt, Glossy or Plain · ₹2.5 S/S (1,000)",
    href: "/rounded-visiting-cards",
    image: "/images/products/rounded-visiting-cards-studio.jpg",
  },
  {
    title: "Premium Texture & Metallic Cards",
    meta: "Needle, Linen White/Cream, Canvas & Gold/Silver Foil Cards",
    href: "/premium-visiting-cards",
    image: "/images/products/premium-visiting-cards-navy-linen.jpg",
  },
  {
    title: "2027 Desk & Wall Calendars",
    meta: "A5 6/12-Page Table Calendars & 12×18 / 18×24 Wall Calendars · Sale of the Month",
    href: "/calendars-diaries",
    image: "/images/products/table-calender.jpg",
  },
  {
    title: "Photo Frames & Corporate Merch",
    meta: "Custom Framing, Satin Keychains, Diaries & Branded Pens",
    href: "/photo-frames",
    image: "/images/products/photo-frames.jpg",
  },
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
  const homepage = await getHomepageContent();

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
    <div className="w-full bg-white space-y-12 sm:space-y-16 md:space-y-20 pb-16 sm:pb-20 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* 1. Hero Showcase */}
      <EcommerceHeroBanners />

      {/* 2. Shop By Business Need (Luxury Dark Cards Rail) */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <ShopByNeedRail needs={homepage.shopNeeds} />
      </div>

      {/* 3. Personalised Gifts & Custom Merchandise — Clean Editorial Bento Showcase */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <section>
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 border-b border-ink-200/80 pb-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
                <Gift className="h-3.5 w-3.5" aria-hidden />
                <span>Customised Keepsakes &amp; Corporate Merch</span>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[#131110] tracking-tight">
                Personalised Gifts Studio
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-neutral-500">
                Custom printed ceramic &amp; magic mugs, photo frames, corporate t-shirts, caps, cushions, and desk accessories.
              </p>
            </div>
            <Link
              href="/personalised-gifts"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#131110] hover:text-amber-600 transition-colors shrink-0"
            >
              <span>Shop Personalised Gifts</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            {/* Hero Spotlight Tile */}
            <Link
              href="/ceramic-mug-print"
              className="group relative lg:col-span-6 min-h-[280px] sm:min-h-[380px] overflow-hidden rounded-3xl bg-[#141210]"
            >
              <Image
                src="/images/products/ceramic-mug.jpg"
                alt="Custom Ceramic and Magic Mugs"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <span className="absolute top-4 left-4 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-ink-950">
                Most Gifted · Same-Day Ready
              </span>
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold text-white">
                    Ceramic Mugs &amp; Photo Gifts
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-neutral-200">
                    Sublimation crisp photo wrap mugs, magic color-reveal mugs &amp; custom wall frames starting at ₹180.
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink-950 transition-transform group-hover:translate-x-1">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>

            {/* Right 2x2 Full-Bleed Photography Grid (Zero Nested Boxes) */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-5">
              {GIFT_TILES.map((gift) => (
                <Link
                  key={gift.href}
                  href={gift.href}
                  className="group relative min-h-[165px] sm:min-h-[180px] overflow-hidden rounded-2xl bg-[#181614]"
                >
                  <Image
                    src={gift.image}
                    alt={gift.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300 truncate">
                        {gift.tag}
                      </p>
                      <h3 className="text-sm sm:text-base font-extrabold text-white truncate">
                        {gift.name}
                      </h3>
                      <p className="text-[11px] font-semibold text-neutral-300">{gift.price}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-white/80 transition-transform group-hover:translate-x-1 group-hover:text-amber-300" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Creative Interactive 3D Section — Live Digital Press Machine */}
      <Press3dShowcase />

      {/* 4. Explore Printing Solutions — Clean Runway Showcase (No Cluttered Nested Boxes) */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 border-b border-ink-200/80 pb-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                <span>Curated Print Solutions</span>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[#131110] tracking-tight">
                Everything Your Business Prints
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-neutral-500">
                Jump straight to clean, calibrated printing across visiting cards, office stationery, stickers, calendars &amp; signage.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#131110] hover:text-amber-600 transition-colors shrink-0"
            >
              <span>View all categories</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* 4 Full-Bleed Vertical Editorial Runway Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {DEPARTMENT_RUNWAY.map((dept) => (
              <Link
                key={dept.href}
                href={dept.href}
                className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#141210]"
              >
                <Image
                  src={dept.image}
                  alt={dept.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />
                <span className="absolute top-3.5 left-3.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-ink-950 backdrop-blur-xs">
                  {dept.badge}
                </span>
                <div className="absolute bottom-4 left-4 right-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-white">
                      {dept.name}
                    </h3>
                    <ArrowRight className="h-4 w-4 shrink-0 text-amber-400 transition-transform group-hover:translate-x-1" />
                  </div>
                  <p className="text-[11px] sm:text-xs text-neutral-300 leading-snug line-clamp-2">
                    {dept.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Clean Spec Directory Strip (Zero Heavy Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 border-t border-b border-ink-200/80 py-3">
            {FEATURED_HIGHLIGHT_ROWS.map((row) => (
              <Link
                key={row.href}
                href={row.href}
                className="group flex items-center gap-4 rounded-2xl p-2.5 transition hover:bg-[#faf8f4]"
              >
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-ink-100">
                  <Image
                    src={row.image}
                    alt={row.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-ink-950 group-hover:text-brand-700 transition-colors truncate">
                    {row.title}
                  </h4>
                  <p className="text-xs text-ink-500 truncate">{row.meta}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-brand-700" />
              </Link>
            ))}
          </div>

          {/* Quick Category Pills */}
          <div className="flex flex-wrap gap-2">
            {QUICK_CATEGORY_CHIPS.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className={`inline-flex items-center rounded-full px-4 py-2 text-xs font-bold transition-all shadow-2xs ${
                  chip.highlight
                    ? "border border-amber-400/50 bg-[#131110] text-amber-400 hover:bg-neutral-800"
                    : "border border-neutral-200 bg-white text-neutral-800 hover:border-amber-400 hover:bg-amber-50/40"
                }`}
              >
                {chip.label}
              </Link>
            ))}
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
            digital, offset, and large-format printing hub. From crisp 350GSM visiting cards,
            rounded corner cards, N.T. stickers, roll-up standees, PVC ID cards, and 20mm lanyards to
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

      {/* 6. What Our Customers Say */}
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
                Premium 350GSM card stocks, calibrated color profiles, and razor-sharp cuts.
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
              <h4 className="font-bold text-sm text-[#131110]">Bulk &amp; Corporate Orders</h4>
              <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
                Dedicated account support, wholesale slab rates, and fast turnaround for bulk orders.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 8. Local Printing FAQs */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <HomeFaq faqs={localFaqs} />
      </div>
    </div>
  );
}
