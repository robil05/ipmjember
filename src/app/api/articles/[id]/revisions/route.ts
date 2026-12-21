import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, revisions } from "@/db/schema";
import { ensureRevisions } from "@/db/revisions";
import { requireAuth } from "@/lib/auth";

export async function GET(_request: Request, {params}: {params:Promise<{id:string}>}) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  const {id} = await params;
  const [article] = await db.select({author:articles.authorId}).from(articles).where(eq(articles.id,id));
  if (!article || (auth.user.role !== "ADMIN" && auth.user.id !== article.author)) {
    return NextResponse.json({error:"Riwayat tidak tersedia."},{status:404});
  }
  await ensureRevisions();
  const entries = await db.select().from(revisions).where(eq(revisions.articleId,id))
    .orderBy(desc(revisions.id)).limit(10);
  return NextResponse.json(entries,{headers:{"Cache-Control":"private, no-store"}});
}
