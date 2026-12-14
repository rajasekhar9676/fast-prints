import { prisma } from "@/lib/db";
import fsSync from "fs";
import fs from "fs/promises";
import os from "os";
import path from "path";

export const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".ai": "application/illustrator",
  ".cdr": "application/octet-stream",
  ".psd": "image/vnd.adobe.photoshop",
  ".eps": "application/postscript",
  ".tif": "image/tiff",
  ".tiff": "image/tiff",
  ".bmp": "image/bmp",
  ".jfif": "image/jpeg",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".avif": "image/avif",
  ".zip": "application/zip",
};

const MAX_DB_UPLOAD_BYTES = 10 * 1024 * 1024; // Store DB backup up to 10 MB safely under MySQL packet limits

/**
 * Returns upload root directories ordered from most persistent (survives Hostinger
 * hbuilds redeploys) to the current Next.js working directory public/uploads folder.
 */
export function getUploadRoots(): string[] {
  const roots: string[] = [];
  const cwd = process.cwd();

  const customDir = process.env.UPLOAD_DIR?.trim();
  if (customDir) {
    roots.push(path.resolve(customDir));
  }

  // Persistent home directory outside ephemeral Hostinger hbuilds/<hash> folders
  if (process.platform !== "win32") {
    const homeDir = os.homedir();
    if (homeDir) {
      roots.push(path.join(homeDir, "fastprints-uploads"));
    }
  }

  // Current Next.js working directory
  roots.push(path.join(cwd, "public", "uploads"));

  if (!cwd.endsWith("fast-prints")) {
    roots.push(path.join(cwd, "fast-prints", "public", "uploads"));
  }

  return Array.from(new Set(roots));
}

function normalizeSegments(segments: string[]): string[] {
  return segments
    .flatMap((seg) => seg.split(/[\\/]+/))
    .map((seg) => path.basename(seg.trim()))
    .filter((seg) => seg && seg !== "." && seg !== "..");
}

function buildDbDocId(cleanSegments: string[]): string {
  return `upload:${cleanSegments.join("/")}`;
}

export async function saveUploadedFile(params: {
  subDir?: string;
  fileName: string;
  buffer: Buffer;
  mimeType?: string;
}): Promise<{ publicUrl: string; savedToDisk: boolean; savedToDb: boolean }> {
  const safeFileName = path.basename(params.fileName);
  const subSegments = params.subDir ? normalizeSegments([params.subDir]) : [];
  const fullSegments = [...subSegments, safeFileName];
  const ext = path.extname(safeFileName).toLowerCase();
  const contentType = params.mimeType || MIME_TYPES[ext] || "application/octet-stream";

  let savedToDisk = false;
  for (const root of getUploadRoots()) {
    try {
      const targetDir = path.join(root, ...subSegments);
      if (!fsSync.existsSync(targetDir)) {
        fsSync.mkdirSync(targetDir, { recursive: true });
      }
      await fs.writeFile(path.join(targetDir, safeFileName), params.buffer);
      savedToDisk = true;
    } catch (err) {
      console.warn(`[UPLOAD] Could not write to ${root}:`, err);
    }
  }

  let savedToDb = false;
  if (process.env.DATABASE_URL && params.buffer.length <= MAX_DB_UPLOAD_BYTES) {
    try {
      const docId = buildDbDocId(fullSegments);
      await prisma.cmsDocument.upsert({
        where: { id: docId },
        create: {
          id: docId,
          content: {
            fileName: safeFileName,
            mimeType: contentType,
            size: params.buffer.length,
            data: params.buffer.toString("base64"),
            createdAt: new Date().toISOString(),
          },
        },
        update: {
          content: {
            fileName: safeFileName,
            mimeType: contentType,
            size: params.buffer.length,
            data: params.buffer.toString("base64"),
            createdAt: new Date().toISOString(),
          },
        },
      });
      savedToDb = true;
    } catch (err) {
      console.warn("[UPLOAD] Database backup failed (continuing with disk storage):", err);
    }
  }

  if (!savedToDisk && !savedToDb) {
    throw new Error("Could not save uploaded file to disk or database.");
  }

  return {
    publicUrl: `/uploads/${fullSegments.join("/")}`,
    savedToDisk,
    savedToDb,
  };
}

export async function readUploadedFile(
  rawSegments: string[],
): Promise<{ buffer: Buffer; contentType: string; fileName: string } | null> {
  const cleanSegments = normalizeSegments(rawSegments);
  if (cleanSegments.length === 0) return null;

  const fileName = cleanSegments[cleanSegments.length - 1];
  const ext = path.extname(fileName).toLowerCase();
  const fallbackMime = MIME_TYPES[ext] || "application/octet-stream";

  for (const root of getUploadRoots()) {
    const resolvedRoot = path.resolve(root);
    const candidate = path.resolve(root, ...cleanSegments);
    if (!candidate.startsWith(resolvedRoot + path.sep)) {
      continue;
    }
    try {
      const stat = await fs.stat(candidate);
      if (stat.isFile()) {
        const buffer = await fs.readFile(candidate);
        return { buffer, contentType: fallbackMime, fileName };
      }
    } catch {
      // Check next candidate root
    }
  }

  // Fallback to database backup when Hostinger rebuilds wiped local disk files
  if (process.env.DATABASE_URL) {
    try {
      const doc = await prisma.cmsDocument.findUnique({
        where: { id: buildDbDocId(cleanSegments) },
      });
      const content = doc?.content as
        | { data?: string; mimeType?: string; fileName?: string }
        | null
        | undefined;
      if (content?.data) {
        const buffer = Buffer.from(content.data, "base64");
        return {
          buffer,
          contentType: content.mimeType || fallbackMime,
          fileName: content.fileName || fileName,
        };
      }
    } catch (err) {
      console.warn("[UPLOAD] Failed reading upload backup from DB:", err);
    }
  }

  return null;
}
