import type { Order, PaymentSettings, SiteSettings } from "@/types/admin";
import type { CorporateContent, HomepageContent, TestimonialsContent } from "@/types/cms-content";
import type { Product, ProductCategory, Service } from "@/types/product";
import type { CustomerUser } from "@/types/user";
import { prisma } from "@/lib/db";
import { readCmsJson, writeCmsJson, cmsFiles } from "./store";
import { products as staticProducts } from "@/data/products";
import { categories as staticCategories } from "@/data/categories";
import { services as staticServices } from "@/data/services";
import {
  categoryToDb,
  orderToDb,
  productToDb,
  serviceToDb,
  settingsToDb,
  toCategory,
  toCorporateContent,
  toHomepageContent,
  toOrder,
  toProduct,
  toService,
  toSiteSettings,
  toTestimonialsContent,
  toUser,
} from "./mappers";
import {
  defaultCorporateContent,
  defaultHomepageContent,
  defaultTestimonialsContent,
} from "./default-content";
import { defaultSettings, ensureDbSeeded } from "./seed";
import { getMasterCategory, isProductInMasterCategory } from "@/data/master-categories";

let dbHealthy = true;
let lastDbCheck = 0;
let lastDbError: string | null = null;

function markDbFailed(err?: unknown) {
  dbHealthy = false;
  lastDbCheck = Date.now();
  const msg = err instanceof Error ? err.message : err ? String(err) : "Unknown DB error";
  lastDbError = msg;
  console.error("[CMS DB ERROR]:", msg);
}

function hasDb() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL;
  if (!url) return false;
  if (!dbHealthy && Date.now() - lastDbCheck < 10000) {
    return false;
  }
  return true;
}

export type DbDiagnostics = {
  connected: boolean;
  hasEnvUrl: boolean;
  maskedHost: string | null;
  error: string | null;
  counts?: {
    products: number;
    orders: number;
    users: number;
  };
};

export async function getDbDiagnostics(): Promise<DbDiagnostics> {
  const rawUrl = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL;
  if (!rawUrl) {
    return {
      connected: false,
      hasEnvUrl: false,
      maskedHost: null,
      error: "DATABASE_URL environment variable is not set in this runtime environment.",
    };
  }
  const maskedHost = rawUrl.replace(/^[^:]+:\/\/([^:@]+:)?[^@]+@/, "");
  try {
    await prisma.$queryRaw`SELECT 1`;
    const [products, orders, users] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.user.count(),
    ]);
    dbHealthy = true;
    lastDbError = null;
    return {
      connected: true,
      hasEnvUrl: true,
      maskedHost,
      error: null,
      counts: { products, orders, users },
    };
  } catch (err) {
    markDbFailed(err);
    return {
      connected: false,
      hasEnvUrl: true,
      maskedHost,
      error: lastDbError,
    };
  }
}

const orderInclude = { items: true } as const;

function normalizeCatalogProduct(product: Product): Product {
  if (product.slug === "visiting-cards") {
    const requiredQuantities = [100, 200, 300, 400, 500, 1000, 1500, 2000];
    const existing = new Set(product.options.quantities || []);
    const merged = Array.from(new Set([...requiredQuantities, ...existing])).sort((a, b) => a - b);
    return {
      ...product,
      options: {
        ...product.options,
        quantities: merged,
      },
    };
  }
  if (product.slug === "lanyard-tags") {
    const quantities = (product.options.quantities || []).filter((q) => q >= 50);
    const sizes = product.options.sizes?.some((s) => s.includes("20mm"))
      ? product.options.sizes
      : ["20mm Multicolor Print (Standard)", "16mm Multicolor Print (Slim)", "10mm Multicolor Print"];
    return {
      ...product,
      turnaround:
        !product.turnaround || product.turnaround.includes("24–48") || product.turnaround.includes("24-48")
          ? "3 Days Delivery Time"
          : product.turnaround,
      options: {
        ...product.options,
        sizes,
        quantities: quantities.length > 0 ? quantities : [50, 100, 250, 500, 1000],
      },
    };
  }
  if (product.slug === "id-card-holders") {
    const quantities = (product.options.quantities || []).filter((q) => q >= 10);
    return {
      ...product,
      options: {
        ...product.options,
        quantities: quantities.length > 0 ? quantities : [10, 25, 50, 100, 250],
      },
    };
  }
  if (product.slug === "table-calendars" || product.slug === "wall-calendars") {
    return {
      ...product,
      turnaround:
        !product.turnaround || product.turnaround.includes("24–48") || product.turnaround.includes("2–3")
          ? "2 Days minimum"
          : product.turnaround,
    };
  }
  return product;
}

export async function getProducts(): Promise<Product[]> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const rows = await prisma.product.findMany({ orderBy: { name: "asc" } });
      if (rows.length > 0) return rows.map((row) => normalizeCatalogProduct(toProduct(row)));
    } catch (err) {
      markDbFailed(err);
      // fallback to JSON
    }
  }
  const json = await readCmsJson<Product[]>(cmsFiles.products);
  return (json ?? staticProducts).map(normalizeCatalogProduct);
}

const PRODUCT_SLUG_ALIASES: Record<string, string> = {
  "photo-print": "photo-frames",
  "photo-prints": "photo-frames",
  "wall-signage-printing": "3d-led-boards",
  "signage": "3d-led-boards",
  "id-card-lanyard-combo": "id-cards-pvc",
  "lanyards": "lanyard-tags",
  "tags": "lanyard-tags",
  "holders": "id-card-holders",
  "labels-packaging": "normal-stickers",
  "sticker-sheets": "normal-stickers",
  "stickers": "normal-stickers",
  "stickers-labels": "normal-stickers",
  "digital-print": "visiting-cards",
  "standard-visiting-cards": "visiting-cards",
  "rounded-cards": "rounded-visiting-cards",
  "rounded-corner-visiting-cards": "rounded-visiting-cards",
  "premium-cards": "premium-visiting-cards",
  "bill-books": "bill-books",
  "mugs": "ceramic-mug-print",
  "magic-mugs": "ceramic-mug-print",
  "badges": "round-pin-badges",
  "banners": "flex-banners",
  "stamps": "rubber-stamps",
  "self-ink-stamps": "self-inking-seals",
  "lamination": "certificates",
  "calendars": "table-calendars",
  "desk-calendars": "table-calendars",
  "diaries": "diaries-planners",
  "corporate-diaries": "diaries-planners",
  "tshirts": "tshirt-printing",
  "t-shirts": "tshirt-printing",
  "rollup-standee": "rollup-standees",
};

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const all = await getProducts();
  const targetSlug = PRODUCT_SLUG_ALIASES[slug.toLowerCase()] || slug;
  const found = all.find((p) => p.slug === targetSlug || p.slug === slug || p.id === slug);
  if (found) return found;
  return staticProducts.find((p) => p.slug === targetSlug || p.slug === slug || p.id === slug);
}

export async function getCategories(): Promise<ProductCategory[]> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const rows = await prisma.category.findMany({ orderBy: { name: "asc" } });
      if (rows.length > 0) return rows.map(toCategory);
    } catch (err) {
      markDbFailed(err);
      // fallback to JSON
    }
  }
  const json = await readCmsJson<ProductCategory[]>(cmsFiles.categories);
  return json ?? staticCategories;
}

export async function getServices(): Promise<Service[]> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const rows = await prisma.service.findMany({ orderBy: { name: "asc" } });
      if (rows.length > 0) return rows.map(toService);
    } catch (err) {
      markDbFailed(err);
      // fallback to JSON
    }
  }
  const json = await readCmsJson<Service[]>(cmsFiles.services);
  return json ?? staticServices;
}

export async function getSettings(): Promise<SiteSettings> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
      if (row) return toSiteSettings(row);
    } catch (err) {
      markDbFailed(err);
      // fallback to JSON
    }
  }
  const json = await readCmsJson<SiteSettings>(cmsFiles.settings);
  return json ?? defaultSettings;
}

const memoryOrdersCache: Order[] = [];

export async function getOrders(): Promise<Order[]> {
  let dbOrders: Order[] = [];
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const rows = await prisma.order.findMany({
        include: orderInclude,
        orderBy: { createdAt: "desc" },
      });
      dbOrders = rows.map(toOrder);
    } catch (err) {
      console.error("[getOrders] Database fetch error:", err);
      markDbFailed();
    }
  }
  const json = await readCmsJson<Order[]>(cmsFiles.orders);
  const fileOrders = json ?? [];

  const map = new Map<string, Order>();
  for (const o of dbOrders) {
    map.set(o.id, o);
  }
  for (const o of memoryOrdersCache) {
    if (!map.has(o.id)) {
      map.set(o.id, o);
    }
  }
  for (const o of fileOrders) {
    if (!map.has(o.id)) {
      map.set(o.id, o);
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function saveProducts(products: Product[]): Promise<void> {
  await writeCmsJson(cmsFiles.products, products);
  if (!hasDb()) return;
  try {
    await prisma.$transaction(async (tx) => {
      const ids = products.map((p) => p.id);
      await tx.product.deleteMany({ where: { id: { notIn: ids } } });
      for (const product of products) {
        await tx.product.upsert({
          where: { id: product.id },
          create: productToDb(product),
          update: productToDb(product),
        });
      }
    });
  } catch (err) {
    markDbFailed(err);
  }
}

export async function saveCategories(categories: ProductCategory[]): Promise<void> {
  await writeCmsJson(cmsFiles.categories, categories);
  if (!hasDb()) return;
  try {
    await prisma.$transaction(async (tx) => {
      const ids = categories.map((c) => c.id);
      await tx.category.deleteMany({ where: { id: { notIn: ids } } });
      for (const category of categories) {
        await tx.category.upsert({
          where: { id: category.id },
          create: categoryToDb(category),
          update: categoryToDb(category),
        });
      }
    });
  } catch (err) {
    markDbFailed(err);
  }
}

export async function saveServices(services: Service[]): Promise<void> {
  await writeCmsJson(cmsFiles.services, services);
  if (!hasDb()) return;
  try {
    await prisma.$transaction(async (tx) => {
      const ids = services.map((s) => s.id);
      await tx.service.deleteMany({ where: { id: { notIn: ids } } });
      for (const service of services) {
        await tx.service.upsert({
          where: { id: service.id },
          create: serviceToDb(service),
          update: serviceToDb(service),
        });
      }
    });
  } catch (err) {
    markDbFailed(err);
  }
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  await writeCmsJson(cmsFiles.settings, settings);
  if (!process.env.DATABASE_URL) return;
  try {
    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: settingsToDb(settings),
      update: settingsToDb(settings),
    });
  } catch { }
}

export async function getHomepageContent(): Promise<HomepageContent> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const doc = await prisma.cmsDocument.findUnique({ where: { id: "homepage" } });
      if (doc) return toHomepageContent(doc.content);
    } catch (err) {
      markDbFailed(err);
    }
  }
  const json = await readCmsJson<HomepageContent>(cmsFiles.homepage);
  return json ?? defaultHomepageContent;
}

export async function saveHomepageContent(content: HomepageContent): Promise<void> {
  await writeCmsJson(cmsFiles.homepage, content);
  if (!hasDb()) return;
  try {
    await prisma.cmsDocument.upsert({
      where: { id: "homepage" },
      create: { id: "homepage", content },
      update: { content },
    });
  } catch (err) {
    markDbFailed(err);
  }
}

export async function getTestimonialsContent(): Promise<TestimonialsContent> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const doc = await prisma.cmsDocument.findUnique({ where: { id: "testimonials" } });
      if (doc) return toTestimonialsContent(doc.content);
    } catch (err) {
      markDbFailed(err);
    }
  }
  const json = await readCmsJson<TestimonialsContent>(cmsFiles.testimonials);
  return json ?? defaultTestimonialsContent;
}

export async function saveTestimonialsContent(content: TestimonialsContent): Promise<void> {
  await writeCmsJson(cmsFiles.testimonials, content);
  if (!hasDb()) return;
  try {
    await prisma.cmsDocument.upsert({
      where: { id: "testimonials" },
      create: { id: "testimonials", content },
      update: { content },
    });
  } catch (err) {
    markDbFailed(err);
  }
}

export async function getCorporateContent(): Promise<CorporateContent> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const doc = await prisma.cmsDocument.findUnique({ where: { id: "corporate" } });
      if (doc) return toCorporateContent(doc.content);
    } catch (err) {
      markDbFailed(err);
    }
  }
  const json = await readCmsJson<CorporateContent>(cmsFiles.corporate);
  return json ?? defaultCorporateContent;
}

export async function saveCorporateContent(content: CorporateContent): Promise<void> {
  await writeCmsJson(cmsFiles.corporate, content);
  if (!hasDb()) return;
  try {
    await prisma.cmsDocument.upsert({
      where: { id: "corporate" },
      create: { id: "corporate", content },
      update: { content },
    });
  } catch (err) {
    markDbFailed(err);
  }
}

const defaultPaymentSettings: PaymentSettings = {
  razorpayEnabled: false,
  keyId: "",
  keySecret: "",
  webhookSecret: "",
};

function normalizePaymentSettings(raw: unknown): PaymentSettings {
  if (!raw || typeof raw !== "object") {
    return { ...defaultPaymentSettings };
  }
  const obj = raw as Record<string, unknown>;
  return {
    razorpayEnabled: Boolean(obj.razorpayEnabled),
    keyId: typeof obj.keyId === "string" ? obj.keyId.trim() : "",
    keySecret: typeof obj.keySecret === "string" ? obj.keySecret.trim() : "",
    webhookSecret: typeof obj.webhookSecret === "string" ? obj.webhookSecret.trim() : "",
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : undefined,
  };
}

/** Reads stored Razorpay gateway settings from DB CmsDocument or local JSON fallback. */
export async function getPaymentSettings(): Promise<PaymentSettings> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const doc = await prisma.cmsDocument.findUnique({ where: { id: "payment-settings" } });
      if (doc) return normalizePaymentSettings(doc.content);
    } catch (err) {
      markDbFailed(err);
    }
  }
  const json = await readCmsJson<PaymentSettings>(cmsFiles.paymentSettings);
  return normalizePaymentSettings(json);
}

/** Persists Razorpay gateway settings to local JSON fallback and MySQL CmsDocument. */
export async function savePaymentSettings(settings: PaymentSettings): Promise<void> {
  const normalized: PaymentSettings = {
    razorpayEnabled: Boolean(settings.razorpayEnabled),
    keyId: settings.keyId.trim(),
    keySecret: settings.keySecret.trim(),
    webhookSecret: settings.webhookSecret.trim(),
    updatedAt: settings.updatedAt ?? new Date().toISOString(),
  };
  await writeCmsJson(cmsFiles.paymentSettings, normalized);
  if (!hasDb()) return;
  try {
    await prisma.cmsDocument.upsert({
      where: { id: "payment-settings" },
      create: { id: "payment-settings", content: normalized },
      update: { content: normalized },
    });
  } catch (err) {
    markDbFailed(err);
  }
}

export async function saveOrders(orders: Order[]): Promise<void> {
  await writeCmsJson(cmsFiles.orders, orders);
  if (!hasDb()) return;
  try {
    await prisma.$transaction(async (tx) => {
      const ids = orders.map((o) => o.id);
      await tx.orderItem.deleteMany({ where: { orderId: { notIn: ids } } });
      await tx.order.deleteMany({ where: { id: { notIn: ids } } });
      for (const order of orders) {
        const data = orderToDb(order);
        await tx.order.upsert({
          where: { id: order.id },
          create: data,
          update: {
            orderNumber: data.orderNumber,
            createdAt: data.createdAt,
            status: data.status,
            paymentStatus: data.paymentStatus,
            userId: data.userId,
            razorpayOrderId: data.razorpayOrderId,
            razorpayPaymentId: data.razorpayPaymentId,
            paidAt: data.paidAt,
            customerName: data.customerName,
            customerEmail: data.customerEmail,
            customerPhone: data.customerPhone,
            customerAddress: data.customerAddress,
            notes: data.notes,
            subtotal: data.subtotal,
          },
        });
        await tx.orderItem.deleteMany({ where: { orderId: order.id } });
        if (order.items.length) {
          await tx.orderItem.createMany({
            data: order.items.map((item) => ({
              orderId: order.id,
              productId: item.productId,
              productName: item.productName,
              productSlug: item.productSlug,
              quantity: item.quantity,
              selectedSize: item.selectedSize,
              selectedFinish: item.selectedFinish,
              selectedUnits: item.selectedUnits,
              unitPrice: item.unitPrice,
              lineTotal: item.lineTotal,
            })),
          });
        }
      }
    });
  } catch { }
}

export async function addOrder(order: Order): Promise<void> {
  const existingIdx = memoryOrdersCache.findIndex((o) => o.id === order.id);
  if (existingIdx >= 0) {
    memoryOrdersCache[existingIdx] = order;
  } else {
    memoryOrdersCache.unshift(order);
  }

  try {
    const fileOrders = (await readCmsJson<Order[]>(cmsFiles.orders)) || [];
    const updated = [order, ...fileOrders.filter((o) => o.id !== order.id)];
    await writeCmsJson(cmsFiles.orders, updated);
  } catch (err) {
    console.error("[addOrder] Failed to save order to JSON fallback:", err);
  }

  if (!hasDb()) return;
  try {
    let validUserId: string | null = null;
    if (order.userId) {
      try {
        const userExists = await prisma.user.findUnique({ where: { id: order.userId } });
        if (userExists) {
          validUserId = order.userId;
        } else {
          console.warn(`[addOrder] User ${order.userId} not found in DB. Setting null userId for foreign key integrity.`);
        }
      } catch {
        validUserId = null;
      }
    }

    const dbData = orderToDb({ ...order, userId: validUserId ?? undefined });
    await prisma.order.create({ data: dbData });
    console.log(`[addOrder] Successfully created order ${order.orderNumber} in database.`);
  } catch (err) {
    console.error("[addOrder] Failed to save order to database:", err);
    markDbFailed();
  }
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const all = await getOrders();
  return all.find((o) => o.id === id);
}

export async function updateOrder(id: string, patch: Partial<Order>): Promise<Order | null> {
  const all = await getOrders();
  const index = all.findIndex((o) => o.id === id);
  if (index === -1) return null;

  const updated: Order = {
    ...all[index],
    ...patch,
    customer: patch.customer ? { ...all[index].customer, ...patch.customer } : all[index].customer,
  };

  const memIdx = memoryOrdersCache.findIndex((o) => o.id === id);
  if (memIdx >= 0) {
    memoryOrdersCache[memIdx] = updated;
  } else {
    memoryOrdersCache.unshift(updated);
  }

  try {
    const fileOrders = (await readCmsJson<Order[]>(cmsFiles.orders)) || [];
    const fIdx = fileOrders.findIndex((o) => o.id === id);
    if (fIdx >= 0) {
      fileOrders[fIdx] = updated;
    } else {
      fileOrders.unshift(updated);
    }
    await writeCmsJson(cmsFiles.orders, fileOrders);
  } catch (err) {
    console.error("[updateOrder] File write error:", err);
  }

  if (hasDb()) {
    try {
      await prisma.order.update({
        where: { id },
        data: {
          status: updated.status,
          paymentStatus: updated.paymentStatus,
          razorpayOrderId: updated.razorpayOrderId ?? null,
          razorpayPaymentId: updated.razorpayPaymentId ?? null,
          paidAt: updated.paidAt ? new Date(updated.paidAt) : null,
          customerName: updated.customer.name,
          customerEmail: updated.customer.email,
          customerPhone: updated.customer.phone,
          customerAddress: updated.customer.address,
          notes: updated.notes ?? null,
          subtotal: updated.subtotal,
        },
      });
      console.log(`[updateOrder] Order ${id} updated in database.`);
    } catch (err) {
      console.error(`[updateOrder] DB update error for order ${id}:`, err);
    }
  }

  return updated;
}

const memoryUsersCache: CustomerUser[] = [];

export async function getUsers(): Promise<CustomerUser[]> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const rows = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
      if (rows.length > 0) return rows.map(toUser);
    } catch (err) {
      markDbFailed(err);
    }
  }
  const json = await readCmsJson<CustomerUser[]>(cmsFiles.users);
  const fileUsers = json ?? [];

  // Combine file users with memory cache for serverless environments
  const combined = [...memoryUsersCache];
  for (const u of fileUsers) {
    if (!combined.some((m) => m.id === u.id)) {
      combined.push(u);
    }
  }
  return combined;
}

export async function getUserById(id: string): Promise<CustomerUser | undefined> {
  const all = await getUsers();
  return all.find((u) => u.id === id);
}

export async function getUserByEmail(email: string): Promise<CustomerUser | undefined> {
  const all = await getUsers();
  return all.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
}

export async function createUser(user: CustomerUser): Promise<void> {
  const memIdx = memoryUsersCache.findIndex((u) => u.id === user.id);
  if (memIdx >= 0) {
    memoryUsersCache[memIdx] = user;
  } else {
    memoryUsersCache.unshift(user);
  }

  try {
    const fileUsers = (await readCmsJson<CustomerUser[]>(cmsFiles.users)) || [];
    const updated = [user, ...fileUsers.filter((u) => u.id !== user.id)];
    await writeCmsJson(cmsFiles.users, updated);
  } catch (err) {
    console.error("[createUser] Failed to save user to JSON:", err);
  }

  if (!hasDb()) return;
  try {
    await prisma.user.upsert({
      where: { id: user.id },
      create: {
        id: user.id,
        name: user.name,
        email: user.email.toLowerCase(),
        phone: user.phone,
        address: user.address,
        passwordHash: user.passwordHash,
        createdAt: new Date(user.createdAt),
      },
      update: {
        name: user.name,
        email: user.email.toLowerCase(),
        phone: user.phone,
        address: user.address,
        passwordHash: user.passwordHash,
      },
    });
  } catch (err) {
    console.error("[createUser] DB upsert error:", err);
    markDbFailed();
  }
}

export async function updateUser(
  id: string,
  patch: Partial<Omit<CustomerUser, "id" | "createdAt">>,
): Promise<CustomerUser | null> {
  const all = await getUsers();
  const index = all.findIndex((u) => u.id === id);
  if (index === -1) return null;

  const updated: CustomerUser = {
    ...all[index],
    ...patch,
  };
  all[index] = updated;

  const memIdx = memoryUsersCache.findIndex((u) => u.id === id);
  if (memIdx >= 0) memoryUsersCache[memIdx] = updated;

  await writeCmsJson(cmsFiles.users, all);

  if (hasDb()) {
    try {
      await prisma.user.update({
        where: { id },
        data: {
          name: updated.name,
          phone: updated.phone,
          address: updated.address,
        },
      });
    } catch (err) {
      markDbFailed(err);
    }
  }
  return updated;
}

export async function getOrdersForUser(userId: string): Promise<Order[]> {
  const all = await getOrders();
  return all.filter((o) => o.userId === userId);
}

export function filterProductsList(
  products: Product[],
  categories: ProductCategory[],
  category?: string | null,
  q?: string | null,
  budget?: string | null,
) {
  let list = [...products];
  const categoryIds = new Set(categories.map((c) => c.id));

  if (category) {
    const master = getMasterCategory(category);
    if (master) {
      list = list.filter((p) => isProductInMasterCategory(p, master.id));
    } else if (categoryIds.has(category as ProductCategory["id"])) {
      list = list.filter((p) => p.category === category);
    }
  }

  if (budget) {
    const [minRaw, maxRaw] = budget.split("-");
    const min = Number(minRaw);
    const max = Number(maxRaw);
    if (!Number.isNaN(min) && !Number.isNaN(max)) {
      list = list.filter((p) => p.basePrice >= min && p.basePrice <= max);
    }
  }

  const needle = q?.trim().toLowerCase();
  if (needle) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.shortDescription.toLowerCase().includes(needle) ||
        p.description.toLowerCase().includes(needle),
    );
  }

  return list;
}

export function categoryLabelFromList(categories: ProductCategory[], id: string) {
  return categories.find((c) => c.id === id)?.name ?? id;
}
