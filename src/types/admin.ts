import type { Product, ProductCategory, Service } from "@/types/product";

export type PaymentStatus = "pending" | "paid" | "failed";

export type OrderStatus =
  | "pending_payment"
  | "pending"
  | "confirmed"
  | "in_production"
  | "ready"
  | "delivered"
  | "cancelled";

export type OrderItem = {
  productId: string;
  productName: string;
  productSlug: string;
  quantity: number;
  selectedSize: string;
  selectedFinish: string;
  selectedUnits: number;
  unitPrice: number;
  lineTotal: number;
  designFileName?: string;
  designFileUrl?: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  userId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    postcode?: string;
    wantsGstBill?: boolean;
    companyName?: string;
    gstNumber?: string;
  };
  notes?: string;
  items: OrderItem[];
  subtotal: number;
};

export type SiteSettings = {
  businessName: string;
  phone: string;
  email: string;
  whatsapp: string;
  website: string;
  promoText: string;
  addressLines: string[];
  mapEmbedUrl: string;
  parkingNote: string;
};

export type PaymentSettings = {
  razorpayEnabled: boolean;
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  updatedAt?: string;
};

export type AdminPaymentSettingsView = {
  razorpayEnabled: boolean;
  keyId: string;
  hasKeySecret: boolean;
  keySecretHint: string;
  hasWebhookSecret: boolean;
  webhookSecretHint: string;
  envConfigured: boolean;
  webhookUrl: string;
  updatedAt?: string;
};

export type CmsSnapshot = {
  products: Product[];
  categories: ProductCategory[];
  services: Service[];
  settings: SiteSettings;
  orders: Order[];
};

export type CreateOrderPayload = {
  customer: Order["customer"];
  notes?: string;
  items: Array<{
    product: { id: string; name: string; slug: string };
    quantity: number;
    selectedSize: string;
    selectedFinish: string;
    selectedUnits: number;
    unitPrice: number;
    designFileName?: string;
    designFileUrl?: string;
  }>;
  subtotal: number;
};
