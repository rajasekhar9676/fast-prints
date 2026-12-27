"use client";

import type { SeoInventoryItem, SeoSettings } from "@/types/seo";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type FilterTab = "all" | "core" | "category" | "product" | "needs_work" | "custom";

type Props = {
  initialSettings: SeoSettings;
  initialInventory: SeoInventoryItem[];
  siteUrl: string;
  initialQuery?: string;
};

function scoreBadgeClass(score: number): string {
  if (score >= 85) return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (score >= 60) return "bg-amber-100 text-amber-900 border-amber-200";
  return "bg-red-100 text-red-800 border-red-200";
}

function pageTypeBadge(type: SeoInventoryItem["pageType"]): string {
  if (type === "core") return "bg-sky-50 text-sky-800 border-sky-200";
  if (type === "category") return "bg-purple-50 text-purple-800 border-purple-200";
  return "bg-ink-100 text-ink-700 border-ink-200";
}

export function SeoManager({
  initialSettings,
  initialInventory,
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

  // Page SEO Modal Editor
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

  const stats = useMemo(() => {
    const total = inventory.length;
    const customCount = inventory.filter((i) => i.hasCustomOverride).length;
    const avgScore = total
      ? Math.round(inventory.reduce((acc, item) => acc + item.score, 0) / total)
      : 0;
    const needsWorkCount = inventory.filter((i) => i.score < 85).length;
    return { total, customCount, avgScore, needsWorkCount };
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inventory.filter((item) => {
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

  function openEditor(item: SeoInventoryItem) {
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
          <p className="mt-1 text-xs text-ink-500">Core + Categories + Product Pages</p>
        </div>

        <div className="panel-light p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Custom SEO Pages</p>
            <Sparkles className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold text-ink-950">
            {stats.customCount}
          </p>
          <p className="mt-1 text-xs text-ink-500">Tailored titles &amp; descriptions</p>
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

      {/* Competitor-Beating Local SEO Linking & Verification Card */}
      <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-100 pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
              Google Search Console &amp; URL Architecture
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-ink-950">
              How Every URL Ranks &amp; Links Automatically
            </h2>
            <p className="mt-1 text-xs text-ink-600 max-w-3xl">
              Every product and category uses direct root URLs (e.g.{" "}
              <span className="font-mono font-bold text-ink-900">/visiting-cards</span>,{" "}
              <span className="font-mono font-bold text-ink-900">/table-calendars</span>), paired
              with LocalBusiness + Product Schema JSON-LD and auto-synced with{" "}
              <span className="font-mono">/sitemap.xml</span>. Paste your Google Search Console meta
              tag verification code below to submit your sitemap directly to Google.
            </p>
          </div>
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
              placeholder="Search page name, URL (/visiting-cards), keyword..."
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
            { id: "custom", label: `Custom Edited (${stats.customCount})` },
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
                <th className="px-4 py-3.5 text-right">Edit SEO</th>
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
                        {item.pageType}
                      </span>
                      {item.hasCustomOverride ? (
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
                      Edit SEO
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SEO METADATA EDITOR MODAL */}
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
