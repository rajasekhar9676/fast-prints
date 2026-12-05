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

let seeding: Promise<void> | null = null;

export async function ensureDbSeeded(): Promise<void> {
  if (!seeding) {
    seeding = seedDatabaseIfEmpty().catch((err) => {
      seeding = null;
      throw err;
    });
  }
  await seeding;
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
  try {
    const productCount = await prisma.product.count();
    if (productCount > 0) return;
  } catch (err) {
    console.warn("[ensureDbSeeded] Pre-seed count check failed:", err instanceof Error ? err.message : err);
    throw err;
  }

  const [
    jsonProducts,
    jsonCategories,
    jsonServices,
    jsonSettings,
    jsonOrders,
    jsonHomepage,
    jsonTestimonials,
    jsonCorporate,
    jsonUsers,
  ] = await Promise.all([
    readJsonFile<typeof products>("products.json"),
    readJsonFile<typeof categories>("categories.json"),
    readJsonFile<typeof services>("services.json"),
    readJsonFile<SiteSettings>("settings.json"),
    readJsonFile<Order[]>("orders.json"),
    readJsonFile("homepage.json"),
    readJsonFile("testimonials.json"),
    readJsonFile("corporate.json"),
    readJsonFile<CustomerUser[]>("users.json"),
  ]);

  const seedProducts = jsonProducts ?? products;
  const seedCategories = jsonCategories ?? categories;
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
