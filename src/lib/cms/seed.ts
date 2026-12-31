import { categories } from "@/data/categories";
import { products } from "@/data/products";
import { services } from "@/data/services";
import type { SiteSettings } from "@/types/admin";
import type { Order } from "@/types/admin";
import type { CustomerUser } from "@/types/user";
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import {
  categoryToDb,
  orderToDb,
  productToDb,
  serviceToDb,
  settingsToDb,
} from "./mappers";
import {
  defaultCorporateContent,
  defaultHomepageContent,
  defaultTestimonialsContent,
} from "./default-content";

export const defaultSettings: SiteSettings = {
  businessName: "Fast Prints Bengaluru",
  phone: "+91 63669 12357",
  email: "fastprintsdigital@gmail.com",
  whatsapp: "+91 63669 12357",
  website: "www.fastprintsdigital.in",
  promoText: "Same day delivery in Bengaluru · Pickup at BTM 2nd Stage (10 AM – 7 PM) · +91 63669 12357",
  addressLines: [
    "Landmark: 15, 20th Main Rd,",
    "below Canara Bank, opp. Metro Pillar 154,",
    "BTM 2nd Stage, Kuvempu Nagar,",
    "BTM Layout, Bengaluru, Karnataka 560076",
  ],
  mapEmbedUrl:
    "https://www.google.com/maps?q=Landmark+15+20th+Main+Road+BTM+Layout+2nd+Stage+Bengaluru+560076&output=embed",
  parkingNote:
    "Located on 20th Main near Metro Pillar 154 — look for Landmark building below Canara Bank. Street parking is usually available off-peak; message us if you're carrying large rigid boards so we can keep holding space ready.",
};

const CMS_DIR = path.join(process.cwd(), "data", "cms");

const globalForSeeding = globalThis as unknown as {
  __fastprintsDbSeeding?: Promise<void> | null;
};

export async function ensureDbSeeded(): Promise<void> {
  if (!globalForSeeding.__fastprintsDbSeeding) {
    globalForSeeding.__fastprintsDbSeeding = seedDatabaseIfEmpty().catch((err) => {
      globalForSeeding.__fastprintsDbSeeding = null;
      throw err;
    });
  }
  await globalForSeeding.__fastprintsDbSeeding;
}

async function readJsonFile<T>(name: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(path.join(CMS_DIR, name), "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function seedDatabaseIfEmpty(): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  const productCount = await prisma.product.count();

  // Always keep canonical catalog products & categories synced (e.g. rounded/premium cards, Printo rates, removed 13x19 items)
  if (productCount > 0) {
    const [hasStdCard, hasRounded, hasPremium, hasTestItem, staleNormal, staleEasel, staleSunboard, hasSunboardOffice, staleLetterheads, staleEnvelopes, staleIdCards, staleCalendars, staleDiaries, hasTableTop3x6, hasA3WallCal, staleHolders, staleYoyo, staleLanyards, staleBillBooks, staleVoucherBooks, staleChallan, staleSelfInk, stalePamphlets, staleBrochure, stalePosters, staleWallPosters, staleCatalogue, staleTent, staleDangler, staleInvite, staleMagazines, staleNtStickers, staleGoldStickers, staleSilverStickers, staleTransparentStickers, staleMrpLabels, staleCatVisiting, stalePresEnv, staleBanner, staleVinylLarge, staleRollup, staleLuxuryRollup, staleCanopy, stalePromoTable, staleFrosted, stalePhotoFrames, hasFrame4x6, staleSatinKeychains, staleRoundBadges, staleMousePad, staleTshirt, staleNameBadges, staleCap, stalePillow, staleMugs, staleHomepageDoc, deprecatedItem] = await Promise.all([
      prisma.product.findUnique({ where: { slug: "visiting-cards" }, select: { options: true } }),
      prisma.product.findUnique({ where: { slug: "rounded-visiting-cards" }, select: { id: true, image: true, basePrice: true, turnaround: true } }),
      prisma.product.findUnique({ where: { slug: "premium-visiting-cards" }, select: { id: true, image: true, basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "test-payment-item" }, select: { id: true, basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "normal-stickers" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "easel-stands" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "sunboard-prints" }, select: { image: true, basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "sunboard-office-boards" }, select: { id: true, basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "letterheads" }, select: { basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "envelopes" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "id-cards-pvc" }, select: { name: true, gallery: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "table-calendars" }, select: { basePrice: true, gallery: true, options: true, shortDescription: true } }),
      prisma.product.findUnique({ where: { slug: "diaries-planners" }, select: { name: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "table-top-calendar-3x6" }, select: { id: true } }),
      prisma.product.findUnique({ where: { slug: "a3-wall-calendar" }, select: { id: true } }),
      prisma.product.findUnique({ where: { slug: "id-card-holders" }, select: { image: true, gallery: true, basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "yoyo-badge-clips" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "lanyard-tags" }, select: { basePrice: true, image: true, gallery: true } }),
      prisma.product.findUnique({ where: { slug: "bill-books" }, select: { name: true, image: true, gallery: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "voucher-books" }, select: { name: true, gallery: true, highlights: true } }),
      prisma.product.findUnique({ where: { slug: "delivery-challan-books" }, select: { options: true } }),
      prisma.product.findUnique({ where: { slug: "self-inking-seals" }, select: { gallery: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "pamphlets" }, select: { image: true } }),
      prisma.product.findUnique({ where: { slug: "brochures" }, select: { name: true, basePrice: true, image: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "posters" }, select: { image: true } }),
      prisma.product.findUnique({ where: { slug: "wall-posters" }, select: { image: true } }),
      prisma.product.findUnique({ where: { slug: "product-catalogue" }, select: { basePrice: true, image: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "tent-cards" }, select: { image: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "danglers" }, select: { image: true, basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "invitations" }, select: { basePrice: true, image: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "magazines" }, select: { basePrice: true, gallery: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "non-tearable-stickers-pvc" }, select: { name: true, basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "gold-stickers" }, select: { basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "silver-stickers" }, select: { image: true, basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "transparent-stickers" }, select: { basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "mrp-labels" }, select: { basePrice: true, options: true } }),
      prisma.category.findUnique({ where: { id: "visiting-cards" }, select: { image: true } }),
      prisma.product.findUnique({ where: { slug: "presentation-envelopes" }, select: { gallery: true } }),
      prisma.product.findUnique({ where: { slug: "flex-banners" }, select: { image: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "vinyl-stickers-large" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "rollup-standees" }, select: { name: true, basePrice: true, image: true, gallery: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "luxury-rollup-standees" }, select: { basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "canopy-tents" }, select: { basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "promo-table-stands" }, select: { image: true, basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "frosted-stickers" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "photo-frames" }, select: { image: true, name: true } }),
      prisma.product.findUnique({ where: { slug: "photo-frame-4x6" }, select: { id: true } }),
      prisma.product.findUnique({ where: { slug: "satin-keychains" }, select: { basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "round-pin-badges" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "mouse-pad-print" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "tshirt-printing" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "name-badges" }, select: { basePrice: true, options: true } }),
      prisma.product.findUnique({ where: { slug: "cap-printing" }, select: { basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "pillow-print" }, select: { basePrice: true } }),
      prisma.product.findUnique({ where: { slug: "ceramic-mug-print" }, select: { image: true, options: true } }),
      prisma.cmsDocument.findUnique({ where: { id: "homepage" }, select: { content: true } }),
      prisma.product.findFirst({
        where: {
          OR: [
            {
              slug: {
                in: [
                  "13x19-digital-print",
                  "sheet-prints-13x19",
                  "13x19-sheet-prints",
                  "13x19-sticker-sheets",
                  "lamination-13x19",
                  "texture-sheet-prints-13x19",
                  "acrylic-office-name-boards",
                  "register-books",
                  "sunpack-prints",
                  "one-way-vision-stickers",
                  "engraving-services",
                  "rubber-stamps",
                  "wall-calendars",
                  "2d-boards",
                  "3d-led-boards",
                  "metal-keychains",
                  "acrylic-keychains",
                  "alphabet-keychains",
                ],
              },
            },
            { name: { contains: "13 x 19 Size Sheet" } },
          ],
        },
        select: { id: true },
      }),
    ]);

    const stdSizes = (hasStdCard?.options as { sizes?: string[] } | null)?.sizes ?? [];
    const needsSync =
      stdSizes.some((s) => /square|mini/i.test(s)) ||
      !hasRounded ||
      !hasPremium ||
      !hasTestItem ||
      hasTestItem.basePrice !== 1 ||
      hasRounded.image !== "/images/products/rounded-visiting-cards-studio.jpg" ||
      hasPremium.image !== "/images/products/premium-visiting-cards-studio.jpg" ||
      staleNormal?.basePrice !== 354 ||
      ((staleNormal?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /Kraft|80GSM/i.test(f)) ||
      /₹/.test(staleCalendars?.shortDescription ?? "") ||
      staleEasel?.basePrice !== 1298 ||
      !((staleEasel?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => s.includes("4 x 3")) ||
      ((staleEasel?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(100) ||
      staleSunboard?.image !== "/images/products/sunboard-display-pro.jpg" ||
      staleSunboard?.basePrice !== 251 ||
      !((staleSunboard?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => s.includes("20 x 30")) ||
      ((staleSunboard?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /24 x 36|custom/i.test(s)) ||
      !hasSunboardOffice ||
      hasSunboardOffice.basePrice !== 1416 ||
      ((stalePresEnv?.gallery as string[] | null) ?? []).includes("/images/products/envelope-size-chart-mm.png") ||
      staleBanner?.image !== "/images/products/banners-eyelets-pro.jpg" ||
      ((staleBanner?.options as { finishes?: string[]; sizes?: string[] } | null)?.finishes ?? []).some((f) => /Fabric/i.test(f)) ||
      ((staleBanner?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /custom/i.test(s)) ||
      staleVinylLarge?.basePrice !== 1062 ||
      ((staleVinylLarge?.options as { sizes?: string[]; quantities?: number[] } | null)?.sizes ?? []).some((s) => /custom/i.test(s)) ||
      ((staleVinylLarge?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(100) ||
      stalePromoTable?.image !== "/images/products/promo-table-stand-pro.jpg" ||
      stalePromoTable?.basePrice !== 3540 ||
      staleCanopy?.basePrice !== 7670 ||
      staleFrosted?.basePrice !== 1062 ||
      ((staleFrosted?.options as { sizes?: string[]; bindings?: string[]; quantities?: number[] } | null)?.sizes ?? []).some((s) => /6 x 4 in|custom/i.test(s)) ||
      ((staleFrosted?.options as { bindings?: string[] } | null)?.bindings ?? []).some((b) => /custom/i.test(b)) ||
      ((staleFrosted?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(100) ||
      hasRounded.basePrice !== 378 ||
      staleLetterheads?.basePrice !== 236 ||
      staleEnvelopes?.basePrice !== 561 ||
      staleCalendars?.basePrice !== 325 ||
      ((staleCalendars?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /12 Page/i.test(s)) ||
      ((staleDiaries?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /Hardbound/i.test(s)) ||
      ((staleEnvelopes?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /A4|C4/i.test(s)) ||
      !((staleCalendars?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(3) ||
      !hasA3WallCal ||
      staleLanyards?.basePrice !== 407 ||
      staleLanyards?.image !== "/images/products/lanyard-satin-trio-pro.jpg" ||
      ((staleLanyards?.gallery as string[] | null) ?? []).includes("/images/products/lanyard-widths-chart.png") ||
      ((staleIdCards?.gallery as string[] | null) ?? []).includes("/images/products/id-card-holders-pro.jpg") ||
      ((staleEnvelopes?.options as { sizes?: string[]; quantities?: number[] } | null)?.sizes ?? []).some((s) => /Half-A4/i.test(s)) ||
      !((staleEnvelopes?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(200) ||
      /800 Micron|Teslin/i.test(staleIdCards?.name ?? "") ||
      !((staleIdCards?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(3) ||
      ((staleIdCards?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /800 Micron|Teslin/i.test(f)) ||
      !((staleCalendars?.gallery as string[] | null) ?? []).includes("/images/products/table-calendar-corporate-2027.jpg") ||
      ((staleCalendars?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /3"\s*x\s*6"/i.test(s)) ||
      !hasTableTop3x6 ||
      staleHolders?.image !== "/images/products/id-card-holders-pro.jpg" ||
      !((staleHolders?.gallery as string[] | null) ?? []).includes("/images/products/id-holder-clear-mockup.png") ||
      staleHolders?.basePrice !== 118 ||
      ((staleMrpLabels?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /Kraft/i.test(f)) ||
      staleMrpLabels?.basePrice !== 354 ||
      staleCatVisiting?.image !== "/images/products/visiting-cards-stack.jpg" ||
      staleYoyo?.basePrice !== 897 ||
      !((staleYoyo?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(500) ||
      staleBillBooks?.name !== "Bill Books" ||
      staleBillBooks?.image !== "/images/products/bill-book-yellow-duplicate-pro.png" ||
      ((staleBillBooks?.gallery as string[] | null) ?? []).includes("/images/products/bill-book-1-6-size.jpg") ||
      staleVoucherBooks?.name !== "Voucher Books" ||
      ((staleVoucherBooks?.gallery as string[] | null) ?? []).length > 1 ||
      ((staleVoucherBooks?.highlights as string[] | null) ?? []).some((h) => /Receipt/i.test(h)) ||
      ((staleSelfInk?.gallery as string[] | null) ?? []).includes("/images/products/stamp-seals.jpg") ||
      !((staleBillBooks?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => s.includes("200 x 287")) ||
      !((staleChallan?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /Wrapper Binding/i.test(f)) ||
      !((staleSelfInk?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => s.includes("28mm")) ||
      !((staleSelfInk?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => s.includes("20mm")) ||
      stalePamphlets?.image !== "/images/products/pamphlets-showcase-studio.jpg" ||
      staleBrochure?.name !== "Folded Brochures" ||
      staleBrochure?.basePrice !== 310 ||
      staleBrochure?.image !== "/images/products/tri-fold-brouchers.jpg" ||
      stalePosters?.image !== "/images/products/posters-promotional-studio.jpg" ||
      staleWallPosters?.image !== "/images/products/wall-posters-interior-studio.jpg" ||
      ((staleBrochure?.options as { bindings?: string[] } | null)?.bindings ?? []).some((b) => /Roll Fold/i.test(b)) ||
      staleCatalogue?.basePrice !== 104 ||
      staleCatalogue?.image !== "/images/products/product-catalogue-studio.jpg" ||
      !((staleCatalogue?.options as { pages?: string[] } | null)?.pages ?? []).includes("4 Pages") ||
      ((staleCatalogue?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(1000) ||
      staleTent?.image !== "/images/products/tent-cards-tabletop-pro.jpg" ||
      staleDangler?.image !== "/images/products/danglers-collection-pro.jpg" ||
      staleDangler?.basePrice !== 26 ||
      ((staleDangler?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /rope/i.test(f)) ||
      staleInvite?.image !== "/images/products/invitation-cards.png" ||
      staleInvite?.basePrice !== 496 ||
      ((staleInvite?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(10) ||
      !((staleInvite?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(12) ||
      !((staleInvite?.options as { bindings?: string[] } | null)?.bindings?.length) ||
      staleMagazines?.basePrice !== 135 ||
      !((staleMagazines?.gallery as string[] | null) ?? []).includes("/images/products/magazines-booklets-open.jpg") ||
      ((staleMagazines?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(1000) ||
      !((staleMagazines?.options as { bindings?: string[] } | null)?.bindings?.length) ||
      staleSilverStickers?.image !== "/images/products/silver-metallic-stickers-pro.jpg" ||
      staleSilverStickers?.basePrice !== 472 ||
      staleGoldStickers?.basePrice !== 472 ||
      staleTransparentStickers?.basePrice !== 413 ||
      staleRollup?.image !== "/images/products/rollup-standees-pro.jpg" ||
      staleRollup?.name !== "Event Standees (Roll-Up 6×3 ft, 5×2 ft)" ||
      staleRollup?.basePrice !== 1805 ||
      !((staleRollup?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /Photomatt PP Film \(180gsm\)/i.test(f)) ||
      ((staleRollup?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /Standard Chrome/i.test(f)) ||
      ((staleRollup?.options as { quantities?: number[] } | null)?.quantities ?? []).includes(100) ||
      ((staleRollup?.gallery as string[] | null) ?? []).includes("/images/products/roll-up-standy.jpg") ||
      staleLuxuryRollup?.basePrice !== 8207 ||
      /N\.T\./i.test(staleNtStickers?.name ?? "") ||
      staleNtStickers?.basePrice !== 413 ||
      stalePhotoFrames?.image !== "/images/products/photo-frame-4x4-single.jpg" ||
      !hasFrame4x6 ||
      staleSatinKeychains?.basePrice !== 2950 ||
      staleRoundBadges?.basePrice !== 500 ||
      ((staleRoundBadges?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /44mm|70mm/i.test(s)) ||
      staleMousePad?.basePrice !== 295 ||
      ((staleMousePad?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /Large/i.test(s)) ||
      ((staleMousePad?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /Stitched/i.test(f)) ||
      staleTshirt?.basePrice !== 8260 ||
      !((staleTshirt?.options as { bindings?: string[] } | null)?.bindings?.length) ||
      ((staleNameBadges?.options as { sizes?: string[] } | null)?.sizes ?? []).some((s) => /75 x 30/i.test(s)) ||
      staleCap?.basePrice !== 354 ||
      stalePillow?.basePrice !== 531 ||
      ((staleMugs?.options as { finishes?: string[] } | null)?.finishes ?? []).some((f) => /Frosted/i.test(f)) ||
      staleMugs?.image !== "/images/products/gift-mugs-luxury.jpg" ||
      hasRounded.turnaround !== "Same-day" ||
      JSON.stringify((staleHomepageDoc?.content as { shopNeeds?: unknown } | null)?.shopNeeds ?? []).includes("need-startup.jpg") ||
      Boolean(deprecatedItem);

    if (!needsSync) return;

    await prisma.$transaction(
      async (tx) => {
        for (const cat of categories) {
          const data = categoryToDb(cat);
          await tx.category.upsert({
            where: { id: cat.id },
            create: data,
            update: { name: data.name, tagline: data.tagline, image: data.image, iconColor: data.iconColor },
          });
        }
        await tx.product.deleteMany({
          where: {
            OR: [
              {
                slug: {
                  in: [
                    "13x19-digital-print",
                    "sheet-prints-13x19",
                    "13x19-sheet-prints",
                    "13x19-sticker-sheets",
                    "lamination-13x19",
                    "texture-sheet-prints-13x19",
                    "acrylic-office-name-boards",
                    "register-books",
                    "sunpack-prints",
                    "one-way-vision-stickers",
                    "engraving-services",
                    "rubber-stamps",
                    "wall-calendars",
                    "2d-boards",
                    "3d-led-boards",
                    "metal-keychains",
                    "acrylic-keychains",
                    "alphabet-keychains",
                  ],
                },
              },
              { name: { contains: "13 x 19 Size Sheet" } },
            ],
          },
        });
        for (const prod of products) {
          const existingRow = await tx.product.findUnique({
            where: { slug: prod.slug },
            select: { options: true },
          });
          const existingPricing = (existingRow?.options as { pricing?: unknown } | null)?.pricing;
          const mergedProd = existingPricing
            ? { ...prod, options: { ...prod.options, pricing: existingPricing as typeof prod.options.pricing } }
            : prod;
          const data = productToDb(mergedProd);
          const { id: _id, ...updateFields } = data;
          await tx.product.upsert({
            where: { slug: prod.slug },
            create: data,
            update: updateFields,
          });
        }
        if (
          JSON.stringify((staleHomepageDoc?.content as { shopNeeds?: unknown } | null)?.shopNeeds ?? []).includes("need-startup.jpg")
        ) {
          const currentHome = (staleHomepageDoc?.content as Record<string, unknown> | null) ?? defaultHomepageContent;
          await tx.cmsDocument.upsert({
            where: { id: "homepage" },
            create: { id: "homepage", content: defaultHomepageContent },
            update: { content: { ...currentHome, shopNeeds: defaultHomepageContent.shopNeeds } },
          });
        }
      },
      { maxWait: 10000, timeout: 60000 },
    );
    return;
  }

  const [
    jsonServices,
    jsonSettings,
    jsonOrders,
    jsonHomepage,
    jsonTestimonials,
    jsonCorporate,
    jsonUsers,
  ] = await Promise.all([
    readJsonFile<typeof services>("services.json"),
    readJsonFile<SiteSettings>("settings.json"),
    readJsonFile<Order[]>("orders.json"),
    readJsonFile("homepage.json"),
    readJsonFile("testimonials.json"),
    readJsonFile("corporate.json"),
    readJsonFile<CustomerUser[]>("users.json"),
  ]);

  const seedProducts = products;
  const seedCategories = categories;
  const seedServices = jsonServices ?? services;
  const seedSettings = jsonSettings ?? defaultSettings;

  await prisma.$transaction(
    async (tx) => {
      if (seedCategories.length > 0) {
        await tx.category.createMany({
          data: seedCategories.map(categoryToDb),
          skipDuplicates: true,
        });
      }

      if (seedProducts.length > 0) {
        await tx.product.createMany({
          data: seedProducts.map(productToDb),
          skipDuplicates: true,
        });
      }

      if (seedServices.length > 0) {
        await tx.service.createMany({
          data: seedServices.map(serviceToDb),
          skipDuplicates: true,
        });
      }

      await tx.siteSettings.upsert({
        where: { id: "default" },
        create: settingsToDb(seedSettings),
        update: {},
      });

      await tx.cmsDocument.createMany({
        data: [
          { id: "homepage", content: jsonHomepage ?? defaultHomepageContent },
          { id: "testimonials", content: jsonTestimonials ?? defaultTestimonialsContent },
          { id: "corporate", content: jsonCorporate ?? defaultCorporateContent },
        ],
        skipDuplicates: true,
      });

      if (jsonUsers && jsonUsers.length > 0) {
        await tx.user.createMany({
          data: jsonUsers.map((user) => ({
            id: user.id,
            name: user.name,
            email: user.email.toLowerCase(),
            phone: user.phone,
            address: user.address,
            passwordHash: user.passwordHash,
            createdAt: new Date(user.createdAt),
          })),
          skipDuplicates: true,
        });
      }

      for (const order of jsonOrders ?? []) {
        const exists = await tx.order.findUnique({ where: { id: order.id }, select: { id: true } });
        if (!exists) {
          await tx.order.create({ data: orderToDb(order) });
        }
      }
    },
    { maxWait: 10000, timeout: 60000 },
  );
}

/** @deprecated use ensureDbSeeded */
export const ensureCmsSeeded = ensureDbSeeded;
