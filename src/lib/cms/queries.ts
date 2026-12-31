import type { Order, SiteSettings } from "@/types/admin";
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

type GlobalDbState = {
  healthy: boolean;
  lastCheck: number;
  lastError: string | null;
  warnedOutage: boolean;
};

const globalForCmsDb = globalThis as unknown as {
  __fastprintsCmsDbState?: GlobalDbState;
};

const dbState: GlobalDbState =
  globalForCmsDb.__fastprintsCmsDbState ??
  (globalForCmsDb.__fastprintsCmsDbState = {
    healthy: true,
    lastCheck: 0,
    lastError: null,
    warnedOutage: false,
  });

const DB_RETRY_COOLDOWN_MS = process.env.NODE_ENV === "development" ? 120_000 : 30_000;

function isDbReachabilityError(msg: string): boolean {
  return /Can't reach database server|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|P1001/i.test(msg);
}

function markDbFailed(err?: unknown, silent = false) {
  dbState.healthy = false;
  dbState.lastCheck = Date.now();
  const msg = err instanceof Error ? err.message : err ? String(err) : "Unknown DB error";
  dbState.lastError = msg;

  if (silent) return;

  if (isDbReachabilityError(msg)) {
    // Log a single concise warning instead of console.error so Next.js Dev
    // does not block rendering with a Console Error overlay while JSON fallback is active.
    if (!dbState.warnedOutage) {
      dbState.warnedOutage = true;
      console.warn("[CMS DB FALLBACK]: Database unreachable — serving from local data/cms JSON files.");
    }
    return;
  }

  console.error("[CMS DB ERROR]:", msg);
}

function hasDb() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL;
  if (!url) return false;
  if (!dbState.healthy && Date.now() - dbState.lastCheck < DB_RETRY_COOLDOWN_MS) {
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
    dbState.healthy = true;
    dbState.lastError = null;
    dbState.warnedOutage = false;
    return {
      connected: true,
      hasEnvUrl: true,
      maskedHost,
      error: null,
      counts: { products, orders, users },
    };
  } catch (err) {
    markDbFailed(err, true);
    return {
      connected: false,
      hasEnvUrl: true,
      maskedHost,
      error: dbState.lastError,
    };
  }
}

const orderInclude = { items: true } as const;

const DEPRECATED_PRODUCT_SLUGS = new Set([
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
  "barcode-stickers",
  "mrp-labels",
]);

function isDeprecatedCatalogProduct(product: Pick<Product, "slug" | "name">): boolean {
  if (DEPRECATED_PRODUCT_SLUGS.has((product.slug || "").toLowerCase())) return true;
  if (/13\s*[x×*]\s*19.*sheet\s*print/i.test(product.name || "")) return true;
  return false;
}

function normalizeCatalogProduct(product: Product): Product {
  return product;
}

export async function getProducts(): Promise<Product[]> {
  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const rows = await prisma.product.findMany({ orderBy: { name: "asc" } });
      if (rows.length > 0) {
        return rows
          .map((row) => normalizeCatalogProduct(toProduct(row)))
          .filter((p) => !isDeprecatedCatalogProduct(p));
      }
    } catch (err) {
      markDbFailed(err);
      // fallback to JSON
    }
  }
  const json = await readCmsJson<Product[]>(cmsFiles.products);
  return (json ?? staticProducts)
    .map(normalizeCatalogProduct)
    .filter((p) => !isDeprecatedCatalogProduct(p));
}

const PRODUCT_SLUG_ALIASES: Record<string, string> = {
  "photo-print": "photo-frames",
  "photo-prints": "photo-frames",
  "wall-signage-printing": "sunboard-office-boards",
  "signage": "sunboard-office-boards",
  "metal-keychains": "satin-keychains",
  "acrylic-keychains": "satin-keychains",
  "alphabet-keychains": "satin-keychains",
  "barcode-stickers": "normal-stickers",
  "mrp-labels": "normal-stickers",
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
  "stamps": "self-inking-seals",
  "self-ink-stamps": "self-inking-seals",
  "lamination": "certificates",
  "calendars": "table-calendars",
  "desk-calendars": "table-calendars",
  "table-top-calendar": "table-top-calendar-3x6",
  "3x6-calendar": "table-top-calendar-3x6",
  "diaries": "diaries-planners",
  "corporate-diaries": "diaries-planners",
  "tshirts": "tshirt-printing",
  "t-shirts": "tshirt-printing",
  "rollup-standee": "rollup-standees",
};

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const all = await getProducts();
  const targetSlug = PRODUCT_SLUG_ALIASES[slug.toLowerCase()] || slug;
  if (DEPRECATED_PRODUCT_SLUGS.has(targetSlug.toLowerCase())) return undefined;
  const found = all.find((p) => p.slug === targetSlug || p.slug === slug || p.id === slug);
  if (found) return found;
  const fallback = staticProducts.find((p) => p.slug === targetSlug || p.slug === slug || p.id === slug);
  return fallback && !isDeprecatedCatalogProduct(fallback) ? fallback : undefined;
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
  let baseSettings: SiteSettings = defaultSettings;
  let deliveryCharge: number | undefined;

  if (hasDb()) {
    try {
      await ensureDbSeeded();
      const [row, pricingDoc] = await Promise.all([
        prisma.siteSettings.findUnique({ where: { id: "default" } }),
        prisma.cmsDocument.findUnique({ where: { id: "pricing-settings" } }),
      ]);
      if (row) baseSettings = toSiteSettings(row);
      const docContent = pricingDoc?.content as { standardDeliveryCharge?: unknown } | null;
      if (typeof docContent?.standardDeliveryCharge === "number") {
        deliveryCharge = docContent.standardDeliveryCharge;
      }
      const json = await readCmsJson<SiteSettings>(cmsFiles.settings);
      return {
        ...baseSettings,
        standardDeliveryCharge:
          deliveryCharge ??
          (typeof json?.standardDeliveryCharge === "number" ? json.standardDeliveryCharge : 150),
      };
    } catch (err) {
      markDbFailed(err);
      // fallback to JSON
    }
  }
  const json = await readCmsJson<SiteSettings>(cmsFiles.settings);
  return {
    ...(json ?? defaultSettings),
    standardDeliveryCharge:
      typeof json?.standardDeliveryCharge === "number" ? json.standardDeliveryCharge : 150,
  };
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
      markDbFailed(err);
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

export async function upsertSingleProduct(product: Product): Promise<void> {
  const existing = await getProducts();
  const idx = existing.findIndex((p) => p.id === product.id);
  const next =
    idx === -1 ? [...existing, product] : existing.map((p) => (p.id === product.id ? product : p));
  await writeCmsJson(cmsFiles.products, next);
  if (!hasDb()) return;
  try {
    await prisma.product.upsert({
      where: { id: product.id },
      create: productToDb(product),
      update: productToDb(product),
    });
  } catch (err) {
    markDbFailed(err);
  }
}

export async function deleteSingleProduct(id: string): Promise<boolean> {
  const existing = await getProducts();
  const next = existing.filter((p) => p.id !== id);
  if (next.length === existing.length) return false;
  await writeCmsJson(cmsFiles.products, next);
  if (!hasDb()) return true;
  try {
    await prisma.product.deleteMany({ where: { id } });
  } catch (err) {
    markDbFailed(err);
  }
  return true;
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
  if (!hasDb()) return;
  try {
    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: settingsToDb(settings),
      update: settingsToDb(settings),
    });
    if (typeof settings.standardDeliveryCharge === "number") {
      await prisma.cmsDocument.upsert({
        where: { id: "pricing-settings" },
        create: {
          id: "pricing-settings",
          content: { standardDeliveryCharge: settings.standardDeliveryCharge },
        },
        update: {
          content: { standardDeliveryCharge: settings.standardDeliveryCharge },
        },
      });
    }
  } catch (err) {
    markDbFailed(err);
  }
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
    markDbFailed(err);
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
      markDbFailed(err);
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
    markDbFailed(err);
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
