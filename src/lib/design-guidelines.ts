import type { Product } from "@/types/product";

export function getDesignGuidelines(product: Product): Array<{ label: string; value: string }> {
  const isCard =
    product.slug === "visiting-cards" ||
    product.slug === "rounded-visiting-cards" ||
    product.slug === "premium-visiting-cards";
  const isWideFormat =
    product.slug.includes("banner") ||
    product.slug.includes("standee") ||
    product.slug.includes("sunboard") ||
    product.slug.includes("canopy") ||
    product.slug.includes("board");
  const isSticker = product.slug.includes("sticker") || product.slug.includes("label");

  if (isCard) {
    return [
      { label: "Bleed Size", value: "3.7 × 2.2 in (94 × 56 mm) including 2.5 mm bleed on all sides; trimmed to 3.5 × 2 in (89 × 51 mm)." },
      { label: "Safe Margin", value: "Keep logos, phone numbers, and borders at least 5 mm inside the trim line." },
      { label: "Resolution & Color", value: "300–500 DPI in CMYK color mode for crisp rich blacks and accurate brand tones." },
      { label: "Typography", value: "Use 6–8 pt minimum font size; convert all fonts to outlines / curves before export." },
      { label: "QR Codes & Proof", value: "Verify all QR links, spellings, and contrast; designs print exactly as approved." },
    ];
  }
  if (isWideFormat) {
    return [
      { label: "Bleed & Borders", value: "Add 1–2 inch extra bleed for hems, pockets, or eyelet folding where applicable." },
      { label: "Resolution", value: "150–300 DPI at full scale in CMYK color profile (PDF, CDR, AI, or high-res TIFF/PNG)." },
      { label: "Safe Margin", value: "Keep text and logos 2 inches away from grommets, corners, and standee clamp bars." },
      { label: "Typography", value: "Convert all text to curves/outlines and embed linked bitmap images." },
    ];
  }
  if (isSticker) {
    return [
      { label: "Cut Path / Contour", value: "Include a vector cutline layer for custom contour shapes, or choose square/round/rectangle grid sizes." },
      { label: "Resolution & Mode", value: "300 DPI CMYK for clean barcode edges, micro-text legibility, and vivid PVC prints." },
      { label: "Safe Zone", value: "Keep MRP text, barcodes, and fine borders 3 mm inside the kiss-cut edge." },
    ];
  }
  return [
    { label: "Bleed Margin", value: "Extend background colors/images 3 mm beyond the final trim size on all four sides." },
    { label: "Resolution & Color", value: "300 DPI high-resolution CMYK files (PDF, AI, CDR, PSD, or PNG)." },
    { label: "Fonts & Vectors", value: "Convert all text to outlines/curves and avoid hairline strokes thinner than 0.25 pt." },
    { label: "File Check", value: "Our BTM prepress team inspects bleed, resolution & orientation before running production." },
  ];
}
