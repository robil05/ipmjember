import { sql } from "drizzle-orm";
import { db } from "./index";

export const DEFAULT_ORG_STATS = {
  kaderAktif: "500+",
  pimpinanCabang: "12",
  pimpinanRanting: "30+",
} as const;

let ensureOrgProfilePromise: Promise<void> | null = null;

async function addColumnIfMissing(
  existing: Set<string>,
  columnName: string,
  statement: ReturnType<typeof sql>
): Promise<void> {
  if (existing.has(columnName)) return;
  try {
    await db.run(statement);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (!/duplicate column name/i.test(message)) {
      throw err;
    }
  }
}

/** Ensure homepage stat columns exist on org_profile in both SQLite and remote Turso. */
export async function ensureOrgProfileStatsColumns(): Promise<void> {
  if (!ensureOrgProfilePromise) {
    ensureOrgProfilePromise = (async () => {
      const columns = await db.all<{ name?: unknown }>(
        sql`PRAGMA table_info(org_profile)`
      );
      if (columns.length === 0) {
        ensureOrgProfilePromise = null;
        return;
      }

      const existing = new Set(columns.map((col) => String(col?.name ?? "")));
      await addColumnIfMissing(
        existing,
        "kader_aktif",
        sql`ALTER TABLE org_profile ADD COLUMN kader_aktif TEXT NOT NULL DEFAULT '500+'`
      );
      await addColumnIfMissing(
        existing,
        "pimpinan_cabang",
        sql`ALTER TABLE org_profile ADD COLUMN pimpinan_cabang TEXT NOT NULL DEFAULT '12'`
      );
      await addColumnIfMissing(
        existing,
        "pimpinan_ranting",
        sql`ALTER TABLE org_profile ADD COLUMN pimpinan_ranting TEXT NOT NULL DEFAULT '30+'`
      );
    })().catch((err) => {
      ensureOrgProfilePromise = null;
      throw err;
    });
  }
  return ensureOrgProfilePromise;
}
