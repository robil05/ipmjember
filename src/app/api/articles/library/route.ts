import { NextResponse } from "next/server";
import { desc, eq, isNotNull, and } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  const images = await db.select({src:articles.coverImage})
    .from(articles).where(and(isNotNull(articles.coverImage),
      auth.user.role === "ADMIN" ? undefined : eq(articles.authorId,auth.user.id)))
    .groupBy(articles.coverImage).orderBy(desc(articles.coverImage)).limit(60);
  return NextResponse.json(images.map(item=>item.src).filter(Boolean),{headers:{"Cache-Control":"private, no-store"}});
}
