import { sql } from "drizzle-orm";
import { db } from "./index";

export async function ensureRevisions() {
  await db.run(sql`CREATE TABLE IF NOT EXISTS article_revisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    snapshot TEXT NOT NULL,
    saved_at INTEGER NOT NULL
  )`);
  await db.run(sql`CREATE INDEX IF NOT EXISTS revisions_article_idx
    ON article_revisions(article_id, id)`);
}
