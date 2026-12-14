import { sql } from "drizzle-orm";
import { db } from "./index";

export type AllowedImageMime = "image/jpeg" | "image/png" | "image/webp";

let ensureTablePromise: Promise<void> | null = null;

/** Ensure media_assets exists in both local SQLite and remote Turso databases. */
export async function ensureMediaAssetsTable(): Promise<void> {
  if (!ensureTablePromise) {
    ensureTablePromise = db
      .run(
        sql`CREATE TABLE IF NOT EXISTS media_assets (
          id TEXT PRIMARY KEY,
          content_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          data_base64 TEXT NOT NULL,
          uploaded_by_id TEXT,
          created_at INTEGER NOT NULL
        )`
      )
      .then(() => undefined)
      .catch((err) => {
        ensureTablePromise = null;
        throw err;
      });
  }
  return ensureTablePromise;
}

/** Detect actual image MIME type from file magic bytes rather than trusting headers. */
export function detectImageMime(buffer: Buffer): AllowedImageMime | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 4 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}
