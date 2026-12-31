import { EcommerceHeroBanners } from "@/components/ecommerce-hero-banners";
import { HomeFaq } from "@/components/home-faq";
import { Press3dShowcase } from "@/components/press-3d-showcase";
import { ShopByNeedRail } from "@/components/shop-by-need-rail";
import { getHomepageContent } from "@/lib/cms/queries";
import { buildFaqJsonLd } from "@/lib/seo";
import { resolvePageMetadata } from "@/lib/seo-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Clock,
  Gift,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    path: "/",
    defaultTitle:
      "Best Print Shop in BTM Layout, Bangalore | Visiting Cards, Lanyards, Stickers & Banners",
    defaultDescription:
      "Fast Prints is a top-rated digital & offset print shop in BTM 2nd Stage, Bengaluru (opp. Metro Pillar 154). Order 350GSM visiting cards, rounded cards, stickers, roll-up standees, PVC ID cards, 20mm lanyards, invitations, calendars, diaries, personalised gifts & flex banners with same-day pickup or Bangalore delivery.",
  });
}

const GIFT_TILES = [
  {
    name: "Mixed Photo Frames",
    tag: "4×4, 6×8 & 12×18 Collage",
    price: "From ₹408",
    href: "/photo-frames",
    image: "/images/products/gift-mixed-frames.jpg",
  },
  {
    name: "Photo Pillows & Cushions",
    tag: "Full-Color Satin Cushion",
    price: "From ₹450 + GST",
    href: "/pillow-print",
    image: "/images/products/printed-pillow.jpg",
  },
  {
    name: "Printed Caps",
    tag: "Embroidered & Printed · Black Only",
    price: "From ₹300 + GST",
    href: "/cap-printing",
    image: "/images/products/gift-caps-luxury.jpg",
  },
  {
    name: "Satin Keychains",
    tag: "6-Inch Full-Colour Ribbon",
    price: "From ₹25 + GST",
    href: "/satin-keychains",
    image: "/images/products/satin-keychain.jpg",
  },
];

const DEPARTMENT_RUNWAY = [
  {
    name: "Visiting Cards Studio",
    subtitle: "Standard 350GSM · Smooth Rounded · Needle, Linen & Gold/Silver Metallic",
    href: "/category/visiting-cards",
    badge: "Bestseller",
    image: "/images/products/runway-visiting-cards-luxury.jpg",
  },
  {
    name: "Stationery, Bills & Stamps",
    subtitle: "Letterheads, A4 & DL Envelopes, Wrapper Bill Books, IDs & Seals",
    href: "/office-stationery",
    badge: "Same-Day",
    image: "/images/products/runway-stationery-luxury.jpg",
  },
  {
    name: "Stickers, Labels & Brochures",
    subtitle: "13×19\" Sticker Sheets, Bottle & Jar Labels, Clear PVC, Gold/Silver Foil & Booklets",
    href: "/stickers-labels",
    badge: "Precision Cut",
    image: "/images/products/stickers-packaging-counter.jpg",
  },
  {
    name: "Banners, Standees & Boards",
    subtitle: "Flex Banners, 6×3ft Roll-Up Standees, Sunboards & 2D/3D Illuminated Signs",
    href: "/banners-signages",
    badge: "Large Format",
    image: "/images/products/acrylic-led-signage-studio.jpg",
  },
];

const FEATURED_HIGHLIGHT_ROWS = [
  {
    badge: "Rounded 350GSM",
    title: "Rounded Corner Visiting Cards",
    meta: "350 GSM Ninbo Star Art · Smooth 0.6 cm Corners · Starts ₹378",
    href: "/rounded-visiting-cards",
    image: "/images/products/rounded-visiting-cards-studio.jpg",
  },
  {
    badge: "Textured & Foil",
    title: "Texture & Gold Metallic Cards",
    meta: "Needle, Linen White/Cream, Canvas & Shimmer Metallic",
    href: "/premium-visiting-cards",
    image: "/images/products/premium-visiting-cards-navy-linen.jpg",
  },
  {
    badge: "Sale of the Month",
    title: "2027 Desk & Wall Calendars",
    meta: "A5 Wiro Desk (₹325+) & A3/12×18 Wall Calendars",
    href: "/calendars-diaries",
    image: "/images/products/table-calendar-corporate-2027.jpg",
  },
  {
    badge: "Framing & Gifts",
    title: "Photo Frames & Custom Merch",
    meta: "4×4 to 12×18 Acrylic Framing, Metal Keychains & Diaries",
    href: "/photo-frames",
    image: "/images/products/photo-frame-4x6-single.jpg",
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
              className="group relative lg:col-span-6 min-h-[290px] sm:min-h-[390px] overflow-hidden rounded-3xl bg-[#141210] ring-1 ring-black/5 shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <Image
                src="/images/products/gift-mugs-luxury.jpg"
                alt="Custom Ceramic and Magic Mugs"
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <span className="absolute top-4 left-4 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-ink-950 shadow-sm">
                Most Gifted · Same-Day Ready
              </span>
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold text-white drop-shadow-sm">
                    Ceramic Mugs &amp; Photo Gifts
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-neutral-200 max-w-md">
                    Glossy 11oz, Two-Tone, Heat-Sensitive Magic Mugs &amp; Glass Beer Mugs starting at ₹315.
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink-950 shadow-md transition-transform group-hover:translate-x-1 group-hover:bg-amber-400">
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
                  className="group relative min-h-[175px] sm:min-h-[185px] overflow-hidden rounded-2xl bg-[#181614] ring-1 ring-black/5 shadow-sm hover:shadow-lg transition-all duration-300"
                >
                  <Image
                    src={gift.image}
                    alt={gift.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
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
                className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#141210] ring-1 ring-black/10 shadow-md hover:-translate-y-1 hover:shadow-2xl transition-all duration-300"
              >
                <Image
                  src={dept.image}
                  alt={dept.name}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                <span className="absolute top-3.5 left-3.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-ink-950 shadow-xs backdrop-blur-xs">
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

          {/* 4 Signature Spotlight Cards (Visual Showcase Strip) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURED_HIGHLIGHT_ROWS.map((row) => (
              <Link
                key={row.href}
                href={row.href}
                className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-[#faf8f4] hover:bg-white hover:border-amber-300 hover:shadow-lg transition-all duration-300"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-100">
                  <Image
                    src={row.image}
                    alt={row.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-ink-950/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur-xs">
                    {row.badge}
                  </span>
                </div>
                <div className="flex flex-1 items-center justify-between gap-2 p-3.5 sm:p-4">
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold text-ink-950 group-hover:text-amber-700 transition-colors truncate">
                      {row.title}
                    </h4>
                    <p className="mt-0.5 text-[11px] text-ink-500 line-clamp-1">{row.meta}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-amber-600" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 5. Architectural Flagship Production Hub & BTM Local Store */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#12100e] text-white p-6 sm:p-10 lg:p-12 shadow-xl border border-white/10">
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                <span>BTM 2nd Stage · Bengaluru · Est. 2018</span>
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Precision Digital &amp; Offset Printing Under One Roof
              </h1>

              <p className="text-xs sm:text-sm md:text-base leading-relaxed text-neutral-300 max-w-2xl">
                Serving startups, retail stores, schools, and corporates across BTM Layout,
                Koramangala, HSR Layout, JP Nagar, Jayanagar, and Bengaluru — from 350GSM visiting
                cards and waterproof labels to roll-up standees, ID cards, bill books, and custom
                corporate gifting with B2B GST tax invoices.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  "Same-Day Express Dispatch",
                  "2400 DPI Calibrated Print",
                  "18% GST B2B Invoices",
                  "Free Prepress File Audit",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-neutral-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-extrabold shadow-md transition-all"
                >
                  <span>Explore All Products</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold transition-all"
                >
                  <MapPin className="h-4 w-4 text-amber-400" />
                  <span>Visit BTM Store</span>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#1b1916] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-400">
                    Walk-In Counter &amp; Dispatch
                  </p>
                  <p className="text-base font-extrabold text-white mt-0.5">
                    Fast Prints Bengaluru
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  Open Mon–Sat
                </span>
              </div>

              <div className="space-y-2.5 text-xs text-neutral-300">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden />
                  <p className="leading-relaxed">
                    Landmark 15, 20th Main Rd, below Canara Bank, opp. Metro Pillar 154, BTM 2nd
                    Stage, Bengaluru 560076
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-amber-400 shrink-0" aria-hidden />
                  <p>10:00 AM – 7:00 PM (Same-Day Cutoff: 2:00 PM)</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-amber-400 shrink-0" aria-hidden />
                  <a href="tel:+916366912357" className="font-bold text-white hover:text-amber-300">
                    +91 63669 12357
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
                <div className="rounded-xl bg-black/30 p-2.5">
                  <p className="text-base sm:text-lg font-black text-amber-300">15+ Yrs</p>
                  <p className="text-[10px] text-neutral-400">Print Craft</p>
                </div>
                <div className="rounded-xl bg-black/30 p-2.5">
                  <p className="text-base sm:text-lg font-black text-white">65+</p>
                  <p className="text-[10px] text-neutral-400">Custom Lines</p>
                </div>
                <div className="rounded-xl bg-black/30 p-2.5">
                  <p className="text-base sm:text-lg font-black text-emerald-300">4–6 Hrs</p>
                  <p className="text-[10px] text-neutral-400">Express Pickup</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Studio Standards & Verified Bengaluru Reviews */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8 space-y-10 sm:space-y-12">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Truck,
              title: "4–6 Hr Express Dispatch",
              desc: "Same-day pickup at BTM 2nd Stage or swift courier delivery across Bengaluru.",
              tone: "text-amber-600 bg-amber-50",
            },
            {
              icon: ShieldCheck,
              title: "350GSM & CMYK Precision",
              desc: "Heavy textured boards, calibrated press profiles, and razor-sharp die cuts.",
              tone: "text-emerald-600 bg-emerald-50",
            },
            {
              icon: Printer,
              title: "Free Prepress Audit",
              desc: "Designers inspect resolution, bleed, and safe margins before every print run.",
              tone: "text-sky-600 bg-sky-50",
            },
            {
              icon: Award,
              title: "Corporate & GST Ready",
              desc: "Wholesale volume slabs with automated 18% GST tax invoices for every order.",
              tone: "text-violet-600 bg-violet-50",
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-2xs hover:border-amber-300 hover:shadow-md transition-all"
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 ${pillar.tone}`}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="font-[family-name:var(--font-display)] text-sm sm:text-base font-extrabold text-ink-950">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-xs text-ink-500 leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </section>

        <section>
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-ink-200/80 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-600">
                Verified Client Feedback
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-950">
                Trusted by Bengaluru Businesses
              </h2>
            </div>
            <Link
              href="/testimonials"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-ink-900 hover:text-amber-600 transition-colors"
            >
              <span>Read more reviews</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-3">
            {CUSTOMER_REVIEWS.map((review) => (
              <div
                key={review.name}
                className="flex flex-col justify-between rounded-2xl border border-ink-200/80 bg-[#faf8f4] p-5 sm:p-6 transition hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="mb-4 text-xs sm:text-sm leading-relaxed text-ink-700">
                    &ldquo;{review.text}&rdquo;
                  </p>
                </div>

                <div className="border-t border-ink-200/70 pt-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-xs sm:text-sm text-ink-950">{review.name}</p>
                    <p className="text-[11px] text-ink-500">{review.role}</p>
                  </div>
                  <span className="rounded-full bg-white border border-ink-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 7. Interactive Click-to-Expand FAQs */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 md:px-8">
        <HomeFaq faqs={localFaqs} />
      </div>
    </div>
  );
}
