import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { agendas, articles, users } from "@/db/schema";
import { AdminContentManager } from "./AdminContentManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Semua Konten — Panel Admin",
};

export default async function AdminKontenPage() {
  const allArticles = await db
    .select({
      id: articles.id,
      type: articles.type,
      title: articles.title,
      slug: articles.slug,
      category: articles.category,
      status: articles.status,
      featured: articles.featured,
      publishedAt: articles.publishedAt,
      updatedAt: articles.updatedAt,
      authorName: users.name,
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .orderBy(desc(articles.updatedAt));

  const allAgendas = await db
    .select({
      id: agendas.id,
      title: agendas.title,
      slug: agendas.slug,
      category: agendas.category,
      status: agendas.status,
      startDate: agendas.startDate,
      updatedAt: agendas.updatedAt,
      authorName: users.name,
    })
    .from(agendas)
    .leftJoin(users, eq(agendas.authorId, users.id))
    .orderBy(desc(agendas.updatedAt));

  return (
    <AdminContentManager
      initialArticles={allArticles}
      initialAgendas={allAgendas}
    />
  );
}
