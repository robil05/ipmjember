import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { agendas, articles, users } from "@/db/schema";
import { ApprovalQueueClient } from "./ApprovalQueueClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Panel Admin & Antrean Persetujuan",
};

export default async function AdminPage() {
  const pendingArticles = await db
    .select({
      id: articles.id,
      type: articles.type,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      coverImage: articles.coverImage,
      category: articles.category,
      createdAt: articles.createdAt,
      updatedAt: articles.updatedAt,
      authorName: users.name,
      authorJabatan: users.jabatan,
      authorEmail: users.email,
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(eq(articles.status, "PENDING"))
    .orderBy(desc(articles.updatedAt));

  const pendingAgendas = await db
    .select({
      id: agendas.id,
      title: agendas.title,
      slug: agendas.slug,
      description: agendas.description,
      coverImage: agendas.coverImage,
      startDate: agendas.startDate,
      endDate: agendas.endDate,
      timeText: agendas.timeText,
      location: agendas.location,
      organizer: agendas.organizer,
      category: agendas.category,
      registrationUrl: agendas.registrationUrl,
      contactPerson: agendas.contactPerson,
      createdAt: agendas.createdAt,
      updatedAt: agendas.updatedAt,
      authorName: users.name,
      authorJabatan: users.jabatan,
      authorEmail: users.email,
    })
    .from(agendas)
    .leftJoin(users, eq(agendas.authorId, users.id))
    .where(eq(agendas.status, "PENDING"))
    .orderBy(desc(agendas.updatedAt));

  const allPublishedArticles = await db
    .select({ type: articles.type })
    .from(articles)
    .where(eq(articles.status, "PUBLISHED"));

  const allPublishedAgendas = await db
    .select({ id: agendas.id })
    .from(agendas)
    .where(eq(agendas.status, "PUBLISHED"));

  const activeUsers = await db
    .select({ role: users.role, isActive: users.isActive })
    .from(users);

  const metrics = {
    pendingTotal: pendingArticles.length + pendingAgendas.length,
    publishedBerita: allPublishedArticles.filter((a) => a.type === "BERITA")
      .length,
    publishedOpini: allPublishedArticles.filter((a) => a.type === "OPINI")
      .length,
    publishedAgenda: allPublishedAgendas.length,
    activeLeaders: activeUsers.filter(
      (u) => u.isActive && (u.role === "PIMPINAN" || u.role === "ADMIN")
    ).length,
  };

  return (
    <ApprovalQueueClient
      metrics={metrics}
      initialPendingArticles={pendingArticles}
      initialPendingAgendas={pendingAgendas}
    />
  );
}
