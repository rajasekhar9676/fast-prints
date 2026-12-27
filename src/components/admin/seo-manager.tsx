"use client";

import type { CustomSeoPage, SeoInventoryItem, SeoSettings } from "@/types/seo";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type FilterTab = "all" | "custom_pages" | "core" | "category" | "product" | "needs_work" | "custom";

type ProductOption = { slug: string; name: string; basePrice: number };
type CategoryOption = { id: string; name: string };

type Props = {
  initialSettings: SeoSettings;
  initialInventory: SeoInventoryItem[];
  productOptions: ProductOption[];
  categoryOptions: CategoryOption[];
  siteUrl: string;
  initialQuery?: string;
};

type CustomPageTemplate = {
  label: string;
  slug: string;
  h1Title: string;
  targetArea: string;
  focusKeyword: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  bodyContent: string;
  highlights: string[];
  keywords: string[];
};

const QUICK_CUSTOM_TEMPLATES: CustomPageTemplate[] = [
  {
    label: "Best Printer Shop in Bangalore",
    slug: "best-printer-shop-in-bangalore",
    h1Title: "Best Printer Shop in Bangalore — Same-Day Digital & Offset Printing",
    targetArea: "Bangalore · BTM 2nd Stage",
    focusKeyword: "best printer shop in Bangalore",
    metaTitle: "Best Printer Shop in Bangalore | Fast Prints BTM 2nd Stage",
    metaDescription:
      "Looking for the best printer shop in Bangalore? Fast Prints BTM 2nd Stage offers 350GSM visiting cards, stickers, standees, PVC ID cards, 20mm lanyards & GST billing with same-day delivery.",
    intro:
      "Fast Prints is Bangalore's trusted digital and offset printing hub at BTM 2nd Stage (opp. Metro Pillar 154) with same-day pickup and city-wide delivery across Bengaluru.",
    bodyContent:
      "Businesses, startups, clinics, and event organizers choose Fast Prints as the best printer shop in Bangalore for color-calibrated 2400 DPI digital printing, crisp multicolor offset runs, waterproof stickers, corporate diaries, and 6x3 ft roll-up standees.\n\nEvery order includes a complimentary prepress artwork check, bulk corporate rate slabs, 18% GST tax invoices, and express delivery across BTM Layout, Koramangala, HSR Layout, JP Nagar, Jayanagar, and Indiranagar.",
    highlights: [
      "Same-Day Express Dispatch (Before 2 PM)",
      "18% GST B2B Tax Invoice",
      "Free Prepress File Audit",
      "BTM 2nd Stage Walk-In Counter",
    ],
    keywords: [
      "best printer shop in Bangalore",
      "best print shop in Bengaluru",
      "digital printing Bangalore",
      "same day printing Bengaluru",
      "Fast Prints Bangalore",
    ],
  },
  {
    label: "Best Printer Shop in BTM Layout",
    slug: "best-printer-shop-in-btm-layout",
    h1Title: "Best Printer Shop in BTM Layout, Bengaluru — Fast Prints",
    targetArea: "BTM Layout 2nd Stage",
    focusKeyword: "best printer shop in BTM Layout",
    metaTitle: "Best Printer Shop in BTM Layout, Bengaluru | Fast Prints",
    metaDescription:
      "Visit Fast Prints at 20th Main Rd, opp. Metro Pillar 154 — the top-rated printer shop in BTM Layout for visiting cards, stickers, PVC ID cards, lanyards, bill books & banners.",
    intro:
      "Conveniently located at Landmark 15, 20th Main Road, below Canara Bank, opposite Metro Pillar 154 in BTM 2nd Stage — walk in Monday to Saturday, 10 AM – 7 PM.",
    bodyContent:
      "If you searched for the best printer shop in BTM Layout, our in-house production floor handles everything from 100-card urgent visiting card batches to 10,000-flyer offset runs without outsourcing delays.\n\nWalk in with your artwork or upload print-ready PDF/CDR/AI files online for 4–6 hour pickup right opposite Metro Pillar 154.",
    highlights: [
      "Opp. Metro Pillar 154, BTM 2nd Stage",
      "4–6 Hr Same-Day Store Pickup",
      "350GSM Cards, Stickers & ID Kits",
      "WhatsApp Support +91 63669 12357",
    ],
    keywords: [
      "best printer shop in BTM Layout",
      "print shop near me BTM 2nd Stage",
      "visiting cards printing BTM Layout",
      "photocopy and digital print BTM Layout",
      "Fast Prints BTM",
    ],
  },
  {
    label: "Visiting Cards Printing Bangalore",
    slug: "visiting-cards-printing-in-bangalore",
    h1Title: "Visiting Cards Printing in Bangalore — 350GSM, Rounded & Metallic",
    targetArea: "Bengaluru Same-Day",
    focusKeyword: "visiting cards printing in Bangalore",
    metaTitle: "Visiting Cards Printing in Bangalore | From ₹2/Card · Fast Prints",
    metaDescription:
      "Order 350GSM matte, gloss, rounded-corner & gold metallic visiting cards printing in Bangalore with same-day pickup at BTM Layout and fast city delivery.",
    intro:
      "Sharp 350GSM art board, smooth 0.6 cm rounded corners, Linen & Needle textured boards, and gold/silver metallic visiting cards printed fresh in Bengaluru.",
    bodyContent:
      "Whether you need 100 urgent cards before a client pitch or 1,000 laminated cards for your sales team, Fast Prints prints and trims your visiting cards cleanly in-house.\n\nUpload your PDF or CorelDraw design online and choose store pickup or Bangalore courier delivery.",
    highlights: [
      "350GSM & Textured Needle/Linen Stock",
      "Single & Double-Sided Options",
      "Same-Day Ready Before 2 PM",
      "GST Invoice Included",
    ],
    keywords: [
      "visiting cards printing in Bangalore",
      "business cards BTM Layout",
      "350GSM visiting cards Bengaluru",
      "rounded corner business cards Bangalore",
    ],
  },
];

function sanitizeSlugLocal(raw: string): string {
  return (raw || "")
    .toLowerCase()
    .trim()
    .replace(/^\/+/, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function scoreBadgeClass(score: number): string {
  if (score >= 85) return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (score >= 60) return "bg-amber-100 text-amber-900 border-amber-200";
  return "bg-red-100 text-red-800 border-red-200";
}

function pageTypeBadge(type: SeoInventoryItem["pageType"]): string {
  if (type === "custom") return "bg-amber-100 text-amber-900 border-amber-300";
  if (type === "core") return "bg-sky-50 text-sky-800 border-sky-200";
  if (type === "category") return "bg-purple-50 text-purple-800 border-purple-200";
  return "bg-ink-100 text-ink-700 border-ink-200";
}

export function SeoManager({
  initialSettings,
  initialInventory,
  productOptions,
  categoryOptions,
  siteUrl,
  initialQuery = "",
}: Props) {
  const router = useRouter();
  const [settings, setSettings] = useState<SeoSettings>(initialSettings);
  const [inventory, setInventory] = useState<SeoInventoryItem[]>(initialInventory);
  const [tab, setTab] = useState<FilterTab>("all");
  const [query, setQuery] = useState(initialQuery);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  // Global Verification Form
  const [googleCode, setGoogleCode] = useState(initialSettings.googleVerification || "");
  const [bingCode, setBingCode] = useState(initialSettings.bingVerification || "");
  const [defaultOgImage, setDefaultOgImage] = useState(initialSettings.defaultOgImage || "");
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [globalMessage, setGlobalMessage] = useState("");

  // Quick Metadata Editor Modal (for any existing route)
  const [editingItem, setEditingItem] = useState<SeoInventoryItem | null>(null);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [canonicalPath, setCanonicalPath] = useState("");
  const [noIndex, setNoIndex] = useState(false);
  const [savingPage, setSavingPage] = useState(false);
  const [pageError, setPageError] = useState("");
  const [uploadingOg, setUploadingOg] = useState(false);

  // Custom SEO Landing Page Modal Builder (create & link new URLs!)
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editingCustomPreviousSlug, setEditingCustomPreviousSlug] = useState<string | undefined>(
    undefined,
  );
  const [customPageId, setCustomPageId] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [customSlugTouched, setCustomSlugTouched] = useState(false);
  const [customH1, setCustomH1] = useState("");
  const [customArea, setCustomArea] = useState("Bangalore · BTM 2nd Stage");
  const [customIntro, setCustomIntro] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [customHighlightsText, setCustomHighlightsText] = useState(
    "Same-Day Pickup (Before 2 PM), 18% GST Tax Invoice, Free Artwork Prepress Check",
  );
  const [customMetaTitle, setCustomMetaTitle] = useState("");
  const [customMetaDesc, setCustomMetaDesc] = useState("");
  const [customFocusKw, setCustomFocusKw] = useState("");
  const [customKeywordsText, setCustomKeywordsText] = useState("");
  const [customOgImg, setCustomOgImg] = useState("");
  const [customLinkedProducts, setCustomLinkedProducts] = useState<string[]>([]);
  const [customLinkedCategories, setCustomLinkedCategories] = useState<string[]>([]);
  const [customShowInFooter, setCustomShowInFooter] = useState(true);
  const [customNoIndex, setCustomNoIndex] = useState(false);
  const [productLinkSearch, setProductLinkSearch] = useState("");
  const [savingCustom, setSavingCustom] = useState(false);
  const [customError, setCustomError] = useState("");

  const customPagesList = settings.customPages || [];

  const stats = useMemo(() => {
    const total = inventory.length;
    const customCount = inventory.filter((i) => i.hasCustomOverride).length;
    const customUrlsCount = customPagesList.length;
    const avgScore = total
      ? Math.round(inventory.reduce((acc, item) => acc + item.score, 0) / total)
      : 0;
    const needsWorkCount = inventory.filter((i) => i.score < 85).length;
    return { total, customCount, customUrlsCount, avgScore, needsWorkCount };
  }, [inventory, customPagesList.length]);

  const filteredInventory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inventory.filter((item) => {
      if (tab === "custom_pages" && item.pageType !== "custom") return false;
      if (tab === "core" && item.pageType !== "core") return false;
      if (tab === "category" && item.pageType !== "category") return false;
      if (tab === "product" && item.pageType !== "product") return false;
      if (tab === "needs_work" && item.score >= 85) return false;
      if (tab === "custom" && !item.hasCustomOverride) return false;

      if (!q) return true;
      return [
        item.label,
        item.path,
        item.metaTitle,
        item.focusKeyword,
        item.keywords.join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [inventory, tab, query]);

  const filteredProductOptions = useMemo(() => {
    const q = productLinkSearch.trim().toLowerCase();
    if (!q) return productOptions;
    return productOptions.filter(
      (p) => p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q),
    );
  }, [productOptions, productLinkSearch]);

  function openNewCustomModal(template?: CustomPageTemplate) {
    setCustomModalOpen(true);
    setEditingCustomPreviousSlug(undefined);
    setCustomPageId("");
    setCustomError("");
    setProductLinkSearch("");
    if (template) {
      setCustomSlug(template.slug);
      setCustomSlugTouched(true);
      setCustomH1(template.h1Title);
      setCustomArea(template.targetArea);
      setCustomIntro(template.intro);
      setCustomBody(template.bodyContent);
      setCustomHighlightsText(template.highlights.join(", "));
      setCustomMetaTitle(template.metaTitle);
      setCustomMetaDesc(template.metaDescription);
      setCustomFocusKw(template.focusKeyword);
      setCustomKeywordsText(template.keywords.join(", "));
      setCustomOgImg("");
      setCustomLinkedProducts(
        productOptions
          .filter((p) =>
            ["visiting-cards", "rollup-standees", "normal-stickers", "id-cards-pvc"].includes(
              p.slug,
            ),
          )
          .map((p) => p.slug),
      );
      setCustomLinkedCategories(["visiting-cards", "stickers-labels", "office-stationery"]);
      setCustomShowInFooter(true);
      setCustomNoIndex(false);
    } else {
      setCustomSlug("");
      setCustomSlugTouched(false);
      setCustomH1("");
      setCustomArea("BTM Layout, Bengaluru");
      setCustomIntro("");
      setCustomBody("");
      setCustomHighlightsText(
        "Same-Day Express Pickup (Before 2 PM), 18% GST Tax Invoice, Free Artwork Check",
      );
      setCustomMetaTitle("");
      setCustomMetaDesc("");
      setCustomFocusKw("");
      setCustomKeywordsText("");
      setCustomOgImg("");
      setCustomLinkedProducts([]);
      setCustomLinkedCategories([]);
      setCustomShowInFooter(true);
      setCustomNoIndex(false);
    }
  }

  function openEditCustomModal(page: CustomSeoPage) {
    setCustomModalOpen(true);
    setEditingCustomPreviousSlug(page.slug);
    setCustomPageId(page.id);
    setCustomSlug(page.slug);
    setCustomSlugTouched(true);
    setCustomH1(page.h1Title);
    setCustomArea(page.targetArea);
    setCustomIntro(page.intro);
    setCustomBody(page.bodyContent);
    setCustomHighlightsText(page.highlights.join(", "));
    setCustomMetaTitle(page.metaTitle);
    setCustomMetaDesc(page.metaDescription);
    setCustomFocusKw(page.focusKeyword);
    setCustomKeywordsText(page.keywords.join(", "));
    setCustomOgImg(page.ogImage || "");
    setCustomLinkedProducts(page.linkedProductSlugs || []);
    setCustomLinkedCategories(page.linkedCategorySlugs || []);
    setCustomShowInFooter(page.showInFooter);
    setCustomNoIndex(Boolean(page.noIndex));
    setProductLinkSearch("");
    setCustomError("");
  }

  function handleCustomH1Change(nextH1: string) {
    setCustomH1(nextH1);
    if (!customSlugTouched && !editingCustomPreviousSlug) {
      setCustomSlug(sanitizeSlugLocal(nextH1));
    }
    if (!customMetaTitle) {
      setCustomMetaTitle(`${nextH1} | Fast Prints Bengaluru`.slice(0, 65));
    }
  }

  function toggleLinkedProduct(slug: string) {
    setCustomLinkedProducts((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  function toggleLinkedCategory(id: string) {
    setCustomLinkedCategories((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }

  async function handleSaveCustomPage() {
    const cleanSlug = sanitizeSlugLocal(customSlug || customH1);
    if (!cleanSlug) {
      setCustomError("Please enter a Custom URL Slug (e.g. best-printer-shop-in-bangalore).");
      return;
    }

    setSavingCustom(true);
    setCustomError("");
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customPage: {
            id: customPageId || undefined,
            previousSlug: editingCustomPreviousSlug,
            slug: cleanSlug,
            h1Title: customH1.trim() || cleanSlug.replace(/-/g, " "),
            targetArea: customArea.trim() || "Bengaluru",
            intro: customIntro.trim(),
            bodyContent: customBody.trim(),
            highlights: customHighlightsText
              .split(",")
              .map((h) => h.trim())
              .filter(Boolean),
            linkedProductSlugs: customLinkedProducts,
            linkedCategorySlugs: customLinkedCategories,
            metaTitle: customMetaTitle.trim() || customH1.trim(),
            metaDescription: customMetaDesc.trim() || customIntro.trim(),
            focusKeyword: customFocusKw.trim() || customH1.trim(),
            keywords: customKeywordsText
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean),
            ogImage: customOgImg.trim(),
            showInFooter: customShowInFooter,
            noIndex: customNoIndex,
          },
        }),
      });
      const data = (await res.json()) as {
        settings?: SeoSettings;
        inventory?: SeoInventoryItem[];
        error?: string;
      };
      if (!res.ok || !data.inventory) {
        setCustomError(data.error ?? "Could not save custom SEO page.");
        setSavingCustom(false);
        return;
      }
      if (data.settings) setSettings(data.settings);
      setInventory(data.inventory);
      setCustomModalOpen(false);
      router.refresh();
    } catch {
      setCustomError("Network error while saving custom SEO page.");
    } finally {
      setSavingCustom(false);
    }
  }

  async function handleDeleteCustomPage(slugToDelete: string) {
    setSavingCustom(true);
    setCustomError("");
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deleteCustomSlug: slugToDelete }),
      });
      const data = (await res.json()) as {
        settings?: SeoSettings;
        inventory?: SeoInventoryItem[];
      };
      if (res.ok && data.inventory) {
        if (data.settings) setSettings(data.settings);
        setInventory(data.inventory);
        setCustomModalOpen(false);
        router.refresh();
      }
    } finally {
      setSavingCustom(false);
    }
  }

  function openEditor(item: SeoInventoryItem) {
    if (item.pageType === "custom" && item.customSlug) {
      const found = customPagesList.find((p) => p.slug === item.customSlug);
      if (found) {
        openEditCustomModal(found);
        return;
      }
    }
    setEditingItem(item);
    setMetaTitle(item.metaTitle);
    setMetaDescription(item.metaDescription);
    setFocusKeyword(item.focusKeyword);
    setKeywordsText(item.keywords.join(", "));
    setOgImage(item.ogImage);
    setCanonicalPath(item.canonicalPath || item.path);
    setNoIndex(item.noIndex);
    setPageError("");
  }

  function handleCopyUrl(path: string) {
    const full = `${siteUrl}${path === "/" ? "" : path}`;
    navigator.clipboard?.writeText(full);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath((prev) => (prev === path ? null : prev)), 1800);
  }

  function handleAutoOptimize() {
    if (!editingItem) return;
    const cleanName = editingItem.label.replace(/^Category:\s*/i, "").trim();
    const fk = `${cleanName} Printing Bengaluru`;
    const priceNote =
      typeof editingItem.startingPrice === "number" && editingItem.startingPrice > 0
        ? ` | From ₹${editingItem.startingPrice}`
        : " | Same-Day BTM Pickup";

    const nextTitle =
      editingItem.path === "/"
        ? "Best Print Shop in BTM Layout, Bengaluru | Fast Prints"
        : `${cleanName} Printing in Bengaluru${priceNote}`;

    const nextDesc =
      editingItem.path === "/"
        ? "Order visiting cards, stickers, standees, PVC ID cards, 20mm lanyards, invitations & calendars at Fast Prints BTM 2nd Stage, Bengaluru. Same-day pickup & 18% GST invoice."
        : `Order ${cleanName.toLowerCase()} online in Bengaluru at Fast Prints (BTM 2nd Stage, opp. Metro Pillar 154). Crisp prepress check, same-day store pickup & 18% GST tax invoice.`;

    const suggestedKeywords = [
      fk,
      `${cleanName} BTM Layout`,
      `${cleanName} Bangalore`,
      `${cleanName} near Koramangala HSR`,
      "same day printing Bengaluru",
      "Fast Prints Bengaluru",
    ];

    setFocusKeyword(fk);
    setMetaTitle(nextTitle.slice(0, 68));
    setMetaDescription(nextDesc.slice(0, 162));
    setKeywordsText(suggestedKeywords.join(", "));
  }

  function appendLocalKeyword(kw: string) {
    const current = keywordsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!current.some((c) => c.toLowerCase() === kw.toLowerCase())) {
      setKeywordsText([...current, kw].join(", "));
    }
  }

  async function handleSaveGlobal() {
    setSavingGlobal(true);
    setGlobalMessage("");
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          googleVerification: googleCode,
          bingVerification: bingCode,
          defaultOgImage,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { settings: SeoSettings; inventory: SeoInventoryItem[] };
        setSettings(data.settings);
        setInventory(data.inventory);
        setGlobalMessage("Search verification & global SEO saved.");
        router.refresh();
      } else {
        setGlobalMessage("Failed to save verification settings.");
      }
    } catch {
      setGlobalMessage("Network error saving global SEO settings.");
    } finally {
      setSavingGlobal(false);
    }
  }

  async function handleOgUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingOg(true);
    setPageError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setPageError(data.error ?? "Upload failed");
      } else {
        setOgImage(data.url);
      }
    } catch {
      setPageError("Error uploading OG image");
    } finally {
      setUploadingOg(false);
    }
  }

  async function handleSavePageSeo() {
    if (!editingItem) return;
    setSavingPage(true);
    setPageError("");
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: {
            path: editingItem.path,
            metaTitle,
            metaDescription,
            focusKeyword,
            keywords: keywordsText
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean),
            ogImage,
            canonicalPath,
            noIndex,
          },
        }),
      });
      const data = (await res.json()) as {
        settings?: SeoSettings;
        inventory?: SeoInventoryItem[];
        error?: string;
      };
      if (!res.ok || !data.inventory) {
        setPageError(data.error ?? "Could not save SEO metadata.");
        setSavingPage(false);
        return;
      }
      if (data.settings) setSettings(data.settings);
      setInventory(data.inventory);
      setEditingItem(null);
      router.refresh();
    } catch {
      setPageError("Network error while saving SEO metadata.");
    } finally {
      setSavingPage(false);
    }
  }

  async function handleResetPageSeo() {
    if (!editingItem) return;
    setSavingPage(true);
    setPageError("");
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deletePath: editingItem.path }),
      });
      const data = (await res.json()) as {
        settings?: SeoSettings;
        inventory?: SeoInventoryItem[];
      };
      if (res.ok && data.inventory) {
        if (data.settings) setSettings(data.settings);
        setInventory(data.inventory);
        setEditingItem(null);
        router.refresh();
      }
    } finally {
      setSavingPage(false);
    }
  }

  const cleanFocus = focusKeyword.trim().toLowerCase();

  return (
    <div className="space-y-6">
      {/* Top Action Banner: Create Custom SEO URLs */}
      <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-[#fff8e7] via-white to-[#fffdf8] p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
            Rank #1 in Bangalore &amp; BTM Layout
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-ink-950">
            Create Custom SEO Landing Pages &amp; Link Products
          </h2>
          <p className="text-xs text-ink-600 max-w-2xl">
            Build dedicated SEO URLs like{" "}
            <span className="font-mono font-bold text-ink-900">/best-printer-shop-in-bangalore</span>{" "}
            or{" "}
            <span className="font-mono font-bold text-ink-900">/best-printer-shop-in-btm-layout</span>,
            link your store products to them, and publish directly to Google Sitemap &amp; Website Footer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openNewCustomModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-400 hover:bg-brand-500 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-ink-950 shadow-sm cursor-pointer transition"
          >
            <Plus className="h-4 w-4" />
            Create Custom SEO URL
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Total Website URLs</p>
            <Link2 className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-ink-500">Core + Categories + Products + Custom</p>
        </div>

        <div className="panel-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Custom SEO URLs</p>
            <Sparkles className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            {stats.customUrlsCount}
          </p>
          <p className="mt-1 text-xs text-ink-500">{stats.customCount} pages with custom metadata</p>
        </div>

        <div className="panel-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Average SEO Score</p>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            {stats.avgScore}%
          </p>
          <p className="mt-1 text-xs text-ink-500">
            {stats.needsWorkCount} pages can be boosted
          </p>
        </div>

        <div className="panel-light p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Live XML Sitemap</p>
            <Globe className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-xs font-mono text-ink-800 truncate">{siteUrl}/sitemap.xml</p>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopyUrl("/sitemap.xml")}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-[11px] font-bold text-ink-800 hover:bg-ink-50 cursor-pointer"
            >
              {copiedPath === "/sitemap.xml" ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" /> Copy Sitemap URL
                </>
              )}
            </button>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:underline"
            >
              View <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Quick Start 1-Click Local SEO URL Templates */}
      <div className="rounded-2xl border border-ink-200/80 bg-white p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
              1-Click Ready SEO Page Templates
            </p>
            <p className="text-xs text-ink-600">
              Click any template below to launch a ready-made Bangalore SEO URL in seconds (only if not yet created):
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_CUSTOM_TEMPLATES.map((tpl) => {
            const exists = customPagesList.some((c) => c.slug === tpl.slug);
            return (
              <button
                key={tpl.slug}
                type="button"
                onClick={() => {
                  const existing = customPagesList.find((c) => c.slug === tpl.slug);
                  if (existing) {
                    openEditCustomModal(existing);
                  } else {
                    openNewCustomModal(tpl);
                  }
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  exists
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "border-ink-200 bg-ink-50/50 text-ink-900 hover:border-amber-400 hover:bg-amber-50"
                }`}
              >
                {exists ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                <span>/{tpl.slug}</span>
                <span className="text-[10px] font-normal opacity-75">
                  {exists ? "(Live · Edit)" : "(Create)"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Global Search Console Verification Card */}
      <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-xs space-y-4">
        <div className="border-b border-ink-100 pb-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
            Google Search Console &amp; Bing Verification
          </p>
          <p className="mt-1 text-xs text-ink-600">
            Paste your Google Search Console verification token here so Google trusts and crawls your sitemap &amp; custom SEO URLs faster.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <label className="block space-y-1 text-xs">
            <span className="font-bold text-ink-700">Google Search Console Verification Code</span>
            <input
              type="text"
              value={googleCode}
              onChange={(e) => setGoogleCode(e.target.value)}
              placeholder="e.g. google-site-verification token"
              className="w-full rounded-xl border border-ink-200 bg-ink-50/40 px-3 py-2 text-xs text-ink-950 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-ink-700">Bing Webmaster Verification Code</span>
            <input
              type="text"
              value={bingCode}
              onChange={(e) => setBingCode(e.target.value)}
              placeholder="Optional msvalidate.01 token"
              className="w-full rounded-xl border border-ink-200 bg-ink-50/40 px-3 py-2 text-xs text-ink-950 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-ink-700">Default Social Share / OG Image</span>
            <input
              type="text"
              value={defaultOgImage}
              onChange={(e) => setDefaultOgImage(e.target.value)}
              placeholder="/images/banners/hero-calendars-hd.jpg"
              className="w-full rounded-xl border border-ink-200 bg-ink-50/40 px-3 py-2 text-xs text-ink-950 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-emerald-700">{globalMessage}</p>
          <button
            type="button"
            disabled={savingGlobal}
            onClick={handleSaveGlobal}
            className="rounded-xl bg-ink-950 px-4 py-2 text-xs font-bold text-white hover:bg-ink-800 disabled:opacity-60 cursor-pointer"
          >
            {savingGlobal ? "Saving..." : "Save Global Verification & OG Defaults"}
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-ink-100 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search page name, URL (/best-printer-shop...), keyword..."
              className="w-full rounded-xl border border-ink-200 bg-ink-50/40 py-2.5 pl-10 pr-9 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-800"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <span className="text-xs font-semibold text-ink-500">
            Showing {filteredInventory.length} of {inventory.length} linked URLs
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: `All URLs (${stats.total})` },
            {
              id: "custom_pages",
              label: `Custom SEO URLs (${stats.customUrlsCount})`,
            },
            {
              id: "core",
              label: `Core Pages (${inventory.filter((i) => i.pageType === "core").length})`,
            },
            {
              id: "category",
              label: `Categories (${inventory.filter((i) => i.pageType === "category").length})`,
            },
            {
              id: "product",
              label: `Products (${inventory.filter((i) => i.pageType === "product").length})`,
            },
            { id: "needs_work", label: `Needs SEO Boost (${stats.needsWorkCount})` },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as FilterTab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-ink-950 text-white"
                    : "border border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* URLs & Metadata Table */}
      <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-ink-100 text-left text-sm">
            <thead className="bg-ink-50/70 text-[11px] font-bold uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3.5">Page &amp; Status</th>
                <th className="px-4 py-3.5">Linked Website URL</th>
                <th className="px-4 py-3.5">Google Title &amp; Meta Description</th>
                <th className="px-4 py-3.5">SEO Score</th>
                <th className="px-4 py-3.5 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filteredInventory.map((item) => (
                <tr key={item.path} className="hover:bg-brand-50/20 transition-colors">
                  <td className="px-4 py-4 align-top">
                    <p className="font-bold text-ink-950">{item.label}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${pageTypeBadge(
                          item.pageType,
                        )}`}
                      >
                        {item.pageType === "custom" ? "Custom SEO Page" : item.pageType}
                      </span>
                      {item.showInFooter ? (
                        <span className="rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-bold text-sky-800">
                          Footer Linked
                        </span>
                      ) : null}
                      {item.hasCustomOverride && item.pageType !== "custom" ? (
                        <span className="rounded-full bg-amber-100 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          Custom SEO
                        </span>
                      ) : null}
                      {item.noIndex ? (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                          Noindex
                        </span>
                      ) : null}
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-ink-800">
                        {item.path}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(item.path)}
                        title="Copy full URL"
                        className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-900 cursor-pointer"
                      >
                        {copiedPath === item.path ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <a
                        href={item.path}
                        target="_blank"
                        rel="noreferrer"
                        title="Open live page"
                        className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-brand-700"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <span className="inline-block text-[10px] font-semibold text-emerald-700">
                      {item.noIndex ? "Excluded from sitemap" : "Linked in /sitemap.xml"}
                    </span>
                  </td>

                  <td className="px-4 py-4 align-top max-w-md space-y-1">
                    <p className="text-xs font-bold text-sky-900 line-clamp-1">
                      {item.metaTitle}{" "}
                      <span className="text-[10px] font-normal text-ink-400">
                        ({item.metaTitle.length}ch)
                      </span>
                    </p>
                    <p className="text-xs text-ink-600 line-clamp-2">{item.metaDescription}</p>
                    {item.focusKeyword ? (
                      <p className="text-[10px] font-semibold text-ink-500">
                        Target: <span className="text-ink-800">{item.focusKeyword}</span>
                      </p>
                    ) : null}
                  </td>

                  <td className="px-4 py-4 align-top">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-extrabold ${scoreBadgeClass(
                        item.score,
                      )}`}
                    >
                      {item.score >= 85 ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {item.score}%
                    </span>
                    {item.issues.length > 0 ? (
                      <p className="mt-1 text-[10px] text-ink-500 line-clamp-2 max-w-[170px]">
                        {item.issues[0]}
                      </p>
                    ) : null}
                  </td>

                  <td className="px-4 py-4 align-top text-right">
                    <button
                      type="button"
                      onClick={() => openEditor(item)}
                      className="rounded-xl bg-brand-400 hover:bg-brand-500 px-3.5 py-1.5 text-xs font-extrabold text-ink-950 transition cursor-pointer"
                    >
                      {item.pageType === "custom" ? "Edit Page & Links" : "Edit SEO"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CUSTOM SEO LANDING PAGE BUILDER MODAL */}
      {customModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/65 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setCustomModalOpen(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl border border-ink-200 bg-white p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink-100 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  Custom SEO URL Builder
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-ink-950">
                  {editingCustomPreviousSlug
                    ? `Edit /${editingCustomPreviousSlug}`
                    : "Create Custom SEO Landing Page"}
                </h2>
                <p className="mt-1 font-mono text-xs text-ink-600">
                  Live URL:{" "}
                  <span className="font-bold text-ink-950">
                    {siteUrl}/{sanitizeSlugLocal(customSlug || customH1) || "your-seo-url"}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="rounded-xl border border-ink-200 p-2 text-ink-500 hover:bg-ink-50 hover:text-ink-950 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {customError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
                {customError}
              </div>
            ) : null}

            {/* Basic URL & Hero Copy */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-xs">
                <span className="font-extrabold text-ink-900">1. Main Page Heading (H1) *</span>
                <input
                  type="text"
                  value={customH1}
                  onChange={(e) => handleCustomH1Change(e.target.value)}
                  placeholder="e.g. Best Printer Shop in Bangalore"
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="font-extrabold text-ink-900">2. Custom SEO URL Slug *</span>
                <input
                  type="text"
                  value={customSlug}
                  onChange={(e) => {
                    setCustomSlugTouched(true);
                    setCustomSlug(e.target.value);
                  }}
                  placeholder="e.g. best-printer-shop-in-bangalore"
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2.5 font-mono text-xs focus:border-brand-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="font-extrabold text-ink-900">Target Area / City Label</span>
                <input
                  type="text"
                  value={customArea}
                  onChange={(e) => setCustomArea(e.target.value)}
                  placeholder="e.g. BTM Layout, Bengaluru"
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="font-extrabold text-ink-900">Target Focus Keyword</span>
                <input
                  type="text"
                  value={customFocusKw}
                  onChange={(e) => setCustomFocusKw(e.target.value)}
                  placeholder="e.g. best printer shop in Bangalore"
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs sm:col-span-2">
                <span className="font-extrabold text-ink-900">Hero Intro Paragraph</span>
                <textarea
                  rows={2}
                  value={customIntro}
                  onChange={(e) => setCustomIntro(e.target.value)}
                  placeholder="Short intro shown right under the heading on this page..."
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs sm:col-span-2">
                <span className="font-extrabold text-ink-900">
                  Full SEO Article / Local Guide Content (Optional)
                </span>
                <textarea
                  rows={4}
                  value={customBody}
                  onChange={(e) => setCustomBody(e.target.value)}
                  placeholder="Explain your services, paper stock, turnaround time, and BTM 2nd Stage pickup convenience for Google visitors..."
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs sm:col-span-2">
                <span className="font-extrabold text-ink-900">
                  Trust Badges / Highlights (comma separated)
                </span>
                <input
                  type="text"
                  value={customHighlightsText}
                  onChange={(e) => setCustomHighlightsText(e.target.value)}
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </label>
            </div>

            {/* Link Store Products & Categories to this Custom SEO URL */}
            <div className="rounded-2xl border border-ink-200 bg-ink-50/40 p-4 space-y-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-ink-900">
                  3. Link Categories &amp; Products to This URL
                </p>
                <p className="text-[11px] text-ink-500">
                  Selected categories and products appear directly on this SEO URL so Google shoppers can order immediately.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-ink-700">Linked Categories</p>
                <div className="flex flex-wrap gap-1.5">
                  {categoryOptions.map((cat) => {
                    const selected = customLinkedCategories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleLinkedCategory(cat.id)}
                        className={`rounded-full px-3 py-1 text-xs font-bold border transition cursor-pointer ${
                          selected
                            ? "border-amber-400 bg-amber-400 text-ink-950"
                            : "border-ink-200 bg-white text-ink-700 hover:bg-ink-50"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-ink-700">
                    Linked Products ({customLinkedProducts.length} selected — leave 0 to show bestsellers automatically)
                  </p>
                  <input
                    type="text"
                    value={productLinkSearch}
                    onChange={(e) => setProductLinkSearch(e.target.value)}
                    placeholder="Filter products..."
                    className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div className="max-h-40 overflow-y-auto grid gap-1.5 sm:grid-cols-2 md:grid-cols-3 rounded-xl border border-ink-200 bg-white p-2.5">
                  {filteredProductOptions.map((p) => {
                    const checked = customLinkedProducts.includes(p.slug);
                    return (
                      <label
                        key={p.slug}
                        className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs cursor-pointer ${
                          checked ? "bg-amber-50 font-bold text-ink-950" : "hover:bg-ink-50 text-ink-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLinkedProduct(p.slug)}
                          className="h-3.5 w-3.5 rounded border-ink-300 text-brand-500"
                        />
                        <span className="truncate">{p.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Meta Title / Description / Google SERP Preview */}
            <div className="rounded-2xl border border-ink-200 bg-ink-50/40 p-4 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-900">
                4. Google Search Title, Description &amp; Indexing
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1 text-xs">
                  <span className="font-bold text-ink-800">
                    Google Meta Title ({customMetaTitle.length}/65 chars)
                  </span>
                  <input
                    type="text"
                    value={customMetaTitle}
                    onChange={(e) => setCustomMetaTitle(e.target.value)}
                    placeholder="Best Printer Shop in Bangalore | Fast Prints"
                    className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1 text-xs">
                  <span className="font-bold text-ink-800">Social / OG Image URL (Optional)</span>
                  <input
                    type="text"
                    value={customOgImg}
                    onChange={(e) => setCustomOgImg(e.target.value)}
                    placeholder="/images/banners/hero-calendars-hd.jpg"
                    className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1 text-xs sm:col-span-2">
                  <span className="font-bold text-ink-800">
                    Google Meta Description ({customMetaDesc.length}/160 chars)
                  </span>
                  <textarea
                    rows={2}
                    value={customMetaDesc}
                    onChange={(e) => setCustomMetaDesc(e.target.value)}
                    placeholder="Order visiting cards, stickers, standees & custom gifts in Bangalore..."
                    className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1 text-xs sm:col-span-2">
                  <span className="font-bold text-ink-800">SEO Keywords (comma separated)</span>
                  <input
                    type="text"
                    value={customKeywordsText}
                    onChange={(e) => setCustomKeywordsText(e.target.value)}
                    placeholder="best printer shop in Bangalore, print shop BTM Layout..."
                    className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-ink-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customShowInFooter}
                    onChange={(e) => setCustomShowInFooter(e.target.checked)}
                    className="h-4 w-4 rounded border-ink-300 text-brand-500"
                  />
                  Link this URL in Website Footer (&ldquo;Popular Bengaluru Print Guides&rdquo;)
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-bold text-ink-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customNoIndex}
                    onChange={(e) => setCustomNoIndex(e.target.checked)}
                    className="h-4 w-4 rounded border-ink-300 text-brand-500"
                  />
                  Hide from Google Search &amp; Sitemap (noindex)
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-4">
              <div>
                {editingCustomPreviousSlug ? (
                  <button
                    type="button"
                    disabled={savingCustom}
                    onClick={() => handleDeleteCustomPage(editingCustomPreviousSlug)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Custom URL
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCustomModalOpen(false)}
                  className="btn-secondary py-2 px-4 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingCustom}
                  onClick={handleSaveCustomPage}
                  className="btn-primary py-2.5 px-5 text-xs font-bold disabled:opacity-60"
                >
                  {savingCustom ? "Publishing..." : "Save & Publish Live URL"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* EXISTING PAGE SEO METADATA EDITOR MODAL */}
      {editingItem ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setEditingItem(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl border border-ink-200 bg-white p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${pageTypeBadge(
                      editingItem.pageType,
                    )}`}
                  >
                    {editingItem.pageType}
                  </span>
                  <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold text-ink-950">
                    {editingItem.label}
                  </h2>
                </div>
                <p className="mt-1 font-mono text-xs text-ink-500">
                  Linked URL: {siteUrl}
                  {editingItem.path === "/" ? "" : editingItem.path}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl border border-ink-200 p-2 text-ink-500 hover:bg-ink-50 hover:text-ink-950 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Live Google SERP Preview + Auto-Optimize */}
            <div className="rounded-2xl border border-ink-200 bg-ink-50/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  Live Google Search Result Preview
                </span>
                <button
                  type="button"
                  onClick={handleAutoOptimize}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-3 py-1.5 text-xs font-extrabold text-ink-950 cursor-pointer shadow-2xs"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Auto-Optimize for Bengaluru SEO
                </button>
              </div>

              <div className="rounded-xl border border-ink-200/80 bg-white p-4 space-y-1">
                <p className="text-xs text-ink-600">
                  {siteUrl}
                  <span className="text-ink-400"> › {editingItem.path.replace(/^\//, "") || "home"}</span>
                </p>
                <p className="text-lg font-medium text-[#1a0dab] leading-snug">
                  {metaTitle || editingItem.defaultTitle}
                </p>
                <p className="text-xs sm:text-sm text-[#4d5156] leading-relaxed">
                  {metaDescription || editingItem.defaultDescription}
                </p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-ink-900">SEO Meta Title</span>
                  <span
                    className={`font-bold ${
                      metaTitle.length >= 35 && metaTitle.length <= 68
                        ? "text-emerald-700"
                        : "text-amber-700"
                    }`}
                  >
                    {metaTitle.length} / 65 chars ideal
                  </span>
                </div>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-ink-900">Meta Description</span>
                  <span
                    className={`font-bold ${
                      metaDescription.length >= 110 && metaDescription.length <= 165
                        ? "text-emerald-700"
                        : "text-amber-700"
                    }`}
                  >
                    {metaDescription.length} / 160 chars ideal
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <span className="block text-xs font-extrabold text-ink-900">
                    Focus Keyword (Main Search Phrase)
                  </span>
                  <input
                    type="text"
                    value={focusKeyword}
                    onChange={(e) => setFocusKeyword(e.target.value)}
                    placeholder="e.g. Visiting Cards Printing Bengaluru"
                    className="w-full rounded-xl border border-ink-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                  {cleanFocus ? (
                    <p className="text-[11px] text-ink-500">
                      Title match:{" "}
                      <strong
                        className={
                          metaTitle.toLowerCase().includes(cleanFocus)
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }
                      >
                        {metaTitle.toLowerCase().includes(cleanFocus) ? "Yes" : "Add to Title"}
                      </strong>{" "}
                      · Description match:{" "}
                      <strong
                        className={
                          metaDescription.toLowerCase().includes(cleanFocus)
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }
                      >
                        {metaDescription.toLowerCase().includes(cleanFocus)
                          ? "Yes"
                          : "Add to Description"}
                      </strong>
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-extrabold text-ink-900">
                    Canonical URL Path
                  </span>
                  <input
                    type="text"
                    value={canonicalPath}
                    onChange={(e) => setCanonicalPath(e.target.value)}
                    placeholder={editingItem.path}
                    className="w-full rounded-xl border border-ink-200 px-3.5 py-2 font-mono text-xs focus:border-brand-500 focus:outline-none"
                  />
                  {editingItem.productId ? (
                    <Link
                      href={`/admin/products/${editingItem.productId}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:underline"
                    >
                      Change product URL slug in Product Editor <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-extrabold text-ink-900">
                  SEO Keywords (comma separated)
                </span>
                <input
                  type="text"
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  placeholder="visiting cards BTM Layout, digital printing Bengaluru..."
                  className="w-full rounded-xl border border-ink-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "BTM Layout",
                    "BTM 2nd Stage",
                    "Bengaluru",
                    "Koramangala",
                    "HSR Layout",
                    "Same Day Print",
                    "GST Tax Invoice",
                  ].map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => appendLocalKeyword(kw)}
                      className="rounded-lg border border-ink-200 bg-ink-50/70 px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:border-brand-400 hover:bg-brand-50 cursor-pointer"
                    >
                      + {kw}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 items-center">
                <div className="space-y-1.5">
                  <span className="block text-xs font-extrabold text-ink-900">
                    Social / OpenGraph Image Path
                  </span>
                  <input
                    type="text"
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="/images/products/..."
                    className="w-full rounded-xl border border-ink-200 px-3.5 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-ink-600">
                    Or Upload Custom Social Share Image
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingOg}
                    onChange={handleOgUpload}
                    className="w-full text-xs text-ink-700 file:mr-2 file:rounded-lg file:border-0 file:bg-ink-950 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white cursor-pointer"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-ink-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noIndex}
                  onChange={(e) => setNoIndex(e.target.checked)}
                  className="h-4 w-4 rounded border-ink-300 text-brand-500"
                />
                Exclude this URL from Google Search &amp; Sitemap (noindex)
              </label>
            </div>

            {pageError ? (
              <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                {pageError}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-4">
              <div>
                {editingItem.hasCustomOverride ? (
                  <button
                    type="button"
                    disabled={savingPage}
                    onClick={handleResetPageSeo}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-xs font-bold text-ink-700 hover:bg-ink-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset to Default Auto SEO
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="btn-secondary py-2 px-4 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingPage}
                  onClick={handleSavePageSeo}
                  className="btn-primary py-2 px-5 text-xs font-bold disabled:opacity-60"
                >
                  {savingPage ? "Saving SEO..." : "Save SEO & Update Live URL"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
