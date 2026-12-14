import { MIME_TYPES, saveUploadedFile } from "@/lib/uploads";
import { NextResponse } from "next/server";
import path from "path";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".ai",
  ".cdr",
  ".psd",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".svg",
  ".gif",
  ".eps",
  ".tiff",
  ".tif",
  ".zip",
  ".rar",
  ".7z",
  ".jfif",
  ".heic",
  ".heif",
  ".avif",
  ".bmp",
]);

// 50 MB limit for high-resolution print files
const MAX_FILE_SIZE = 50 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No design file provided." }, { status: 400 });
    }

    const fileName =
      file && typeof file === "object" && "name" in file && typeof (file as File).name === "string"
        ? (file as File).name
        : "design-artwork.png";

    const fileSize =
      file && typeof file === "object" && "size" in file && typeof (file as File).size === "number"
        ? (file as File).size
        : 0;

    const fileType =
      file && typeof file === "object" && "type" in file && typeof (file as File).type === "string"
        ? (file as File).type.toLowerCase()
        : "";

    let ext = path.extname(fileName).toLowerCase();
    if (!ext || ext === ".") {
      if (fileType.includes("jpeg") || fileType.includes("jpg")) ext = ".jpg";
      else if (fileType.includes("png")) ext = ".png";
      else if (fileType.includes("webp")) ext = ".webp";
      else if (fileType.includes("pdf")) ext = ".pdf";
      else if (fileType.includes("svg")) ext = ".svg";
      else if (fileType.includes("gif")) ext = ".gif";
      else ext = ".png";
    }

    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error: `Unsupported file type (${ext}). Allowed formats: PDF, AI, CDR, PSD, PNG, JPG, EPS, TIFF, ZIP, HEIC.`,
        },
        { status: 400 },
      );
    }

    if (fileSize > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File exceeds 50MB limit. For larger files, please share via Google Drive or WhatsApp." },
        { status: 400 },
      );
    }

    let buffer: Buffer;
    if (typeof (file as File).arrayBuffer === "function") {
      const arrayBuffer = await (file as File).arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
    } else if (typeof (file as Blob & { bytes?: () => Promise<Uint8Array> }).bytes === "function") {
      const bytes = await (file as Blob & { bytes: () => Promise<Uint8Array> }).bytes();
      buffer = Buffer.from(bytes);
    } else if (Buffer.isBuffer(file)) {
      buffer = file;
    } else if (typeof (file as Blob).text === "function") {
      buffer = Buffer.from(await (file as Blob).text());
    } else if (typeof file === "string") {
      buffer = Buffer.from(file);
    } else {
      throw new Error("Unable to parse uploaded file content.");
    }

    const rawBase = path.basename(fileName, ext);
    const safeBase =
      rawBase
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 50) || "design";

    const rand = Math.floor(Math.random() * 9000 + 1000);
    const uniqueFileName = `${Date.now()}-${rand}-${safeBase}${ext}`;
    const mimeType = fileType || MIME_TYPES[ext] || "application/octet-stream";

    const { publicUrl } = await saveUploadedFile({
      subDir: "designs",
      fileName: uniqueFileName,
      buffer,
      mimeType,
    });

    return NextResponse.json({
      ok: true,
      url: publicUrl,
      fileName,
      storedName: uniqueFileName,
      size: buffer.length,
    });
  } catch (error: unknown) {
    console.error("Artwork upload error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      {
        error: `Failed to upload design artwork: ${message}. Please try again or share on WhatsApp.`,
      },
      { status: 500 },
    );
  }
}
