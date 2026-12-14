import { sql } from "drizzle-orm";
import { db } from "./index";

export type AllowedDocumentFileType = "PDF" | "DOCX" | "PNG" | "SVG" | "ZIP";

export interface DetectedDocumentMeta {
  fileType: AllowedDocumentFileType;
  contentType: string;
  ext: string;
}

let ensureDocumentsPromise: Promise<void> | null = null;

/** Ensure documents table exists in both local SQLite and remote Turso databases. */
export async function ensureDocumentsTable(): Promise<void> {
  if (!ensureDocumentsPromise) {
    ensureDocumentsPromise = db
      .run(
        sql`CREATE TABLE IF NOT EXISTS documents (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          category TEXT NOT NULL,
          file_url TEXT NOT NULL,
          file_name TEXT NOT NULL,
          file_type TEXT NOT NULL,
          file_size INTEGER NOT NULL,
          download_count INTEGER NOT NULL DEFAULT 0,
          uploaded_by_id TEXT REFERENCES users(id) ON DELETE SET NULL,
          created_at INTEGER NOT NULL
        )`
      )
      .then(() => undefined)
      .catch((err) => {
        ensureDocumentsPromise = null;
        throw err;
      });
  }
  return ensureDocumentsPromise;
}

/** Validate uploaded archive documents against allowed signatures (PDF, DOCX, PNG, SVG, ZIP). */
export function detectDocumentType(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): DetectedDocumentMeta | null {
  const extLower = fileName.toLowerCase().split(".").pop() || "";
  const mimeLower = mimeType.toLowerCase();

  if (buffer.length >= 4 && buffer.subarray(0, 4).toString("ascii") === "%PDF") {
    return {
      fileType: "PDF",
      contentType: "application/pdf",
      ext: "pdf",
    };
  }

  if (
    buffer.length >= 4 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return {
      fileType: "PNG",
      contentType: "image/png",
      ext: "png",
    };
  }

  const isZipMagic =
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07);

  if (isZipMagic) {
    if (
      extLower === "docx" ||
      mimeLower.includes("wordprocessingml.document")
    ) {
      return {
        fileType: "DOCX",
        contentType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ext: "docx",
      };
    }
    if (extLower === "zip" || mimeLower.includes("zip")) {
      return {
        fileType: "ZIP",
        contentType: "application/zip",
        ext: "zip",
      };
    }
  }

  if (extLower === "svg" || mimeLower === "image/svg+xml") {
    const preview = buffer
      .subarray(0, Math.min(buffer.length, 4096))
      .toString("utf8")
      .toLowerCase();
    if (preview.includes("<svg") && !preview.includes("<script")) {
      return {
        fileType: "SVG",
        contentType: "image/svg+xml",
        ext: "svg",
      };
    }
  }

  return null;
}

export function sanitizeDocumentFileName(rawName: string, fallbackExt: string): string {
  const trimmed = rawName.trim();
  const safe = trimmed
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
  if (!safe) return `dokumen.${fallbackExt}`;
  return safe;
}
