import crypto from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "./index";

export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
} as const;

const TICKET_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 chars (no I, O, 0, 1)
const TICKET_REGEX = /^IPM-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

let ensureAduanPromise: Promise<void> | null = null;

/** Ensure aduan_threads and aduan_messages tables exist in SQLite and Turso. */
export async function ensureAduanTables(): Promise<void> {
  if (!ensureAduanPromise) {
    ensureAduanPromise = (async () => {
      await db.run(
        sql`CREATE TABLE IF NOT EXISTS aduan_threads (
          id TEXT PRIMARY KEY,
          ticket_code TEXT NOT NULL UNIQUE,
          alias TEXT NOT NULL DEFAULT 'Pelajar Anonim',
          category TEXT NOT NULL,
          subject TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'BARU',
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        )`
      );
      await db.run(
        sql`CREATE TABLE IF NOT EXISTS aduan_messages (
          id TEXT PRIMARY KEY,
          thread_id TEXT NOT NULL REFERENCES aduan_threads(id) ON DELETE CASCADE,
          sender_type TEXT NOT NULL,
          sender_label TEXT NOT NULL,
          body TEXT NOT NULL,
          created_at INTEGER NOT NULL
        )`
      );
      await db.run(
        sql`CREATE INDEX IF NOT EXISTS idx_aduan_threads_status_updated ON aduan_threads (status, updated_at)`
      );
      await db.run(
        sql`CREATE INDEX IF NOT EXISTS idx_aduan_messages_thread_created ON aduan_messages (thread_id, created_at)`
      );
    })().catch((err) => {
      ensureAduanPromise = null;
      throw err;
    });
  }
  return ensureAduanPromise;
}

/** Generate cryptographically random unambiguous ticket code: IPM-XXXX-XXXX. */
export function generateTicketCode(): string {
  const bytes = crypto.randomBytes(8);
  let part1 = "";
  let part2 = "";
  for (let i = 0; i < 4; i += 1) {
    part1 += TICKET_ALPHABET[bytes[i] & 31];
    part2 += TICKET_ALPHABET[bytes[i + 4] & 31];
  }
  return `IPM-${part1}-${part2}`;
}

export function normalizeTicketCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidTicketCode(code: string): boolean {
  return TICKET_REGEX.test(code);
}

/** Normalize line endings and strip dangerous ASCII control characters while preserving multiline text. */
export function sanitizeAduanText(input: string): string {
  return input
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
