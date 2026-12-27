import { getSeoSettings, normalizeSeoPath } from "@/lib/cms/seo-store";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";

export type ResolvePageMetadataOptions = {
  path: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords?: string[];
  defaultImage?: string;
  canonicalPath?: string;
  noIndex?: boolean;
};

export async function resolvePageMetadata(opts: ResolvePageMetadataOptions): Promise<Metadata> {
  const path = normalizeSeoPath(opts.path);
  const seo = await getSeoSettings();
  const override = seo.pages[path];

  const title = override?.metaTitle?.trim() || opts.defaultTitle;
  const description = override?.metaDescription?.trim() || opts.defaultDescription;
  const keywords = override?.keywords?.length
    ? override.keywords
    : opts.defaultKeywords?.length
      ? opts.defaultKeywords
      : seo.localAreaKeywords;
  const ogImage =
    override?.ogImage?.trim() ||
    opts.defaultImage ||
    seo.defaultOgImage ||
    DEFAULT_OG_IMAGE;
  const canonical = normalizeSeoPath(override?.canonicalPath?.trim() || opts.canonicalPath || path);
  const shouldNoIndex = Boolean(override?.noIndex ?? opts.noIndex);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: shouldNoIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      images: ogImage
        ? [
            {
              url: ogImage,
              alt: title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}
