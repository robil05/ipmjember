import { sql } from "drizzle-orm";
import { articles } from "./schema";

// Older published records may not have a publication timestamp.
export function visibleArticle() {
  return sql`(${articles.status} = 'PUBLISHED' and
    (${articles.publishedAt} is null or ${articles.publishedAt} <= ${Date.now()}))`;
}
