import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { agendas, articles, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { normalizeBidangName, normalizeUserRole } from "@/lib/constants";
import { AdminUsersManager } from "./AdminUsersManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kelola Pengguna (User & Admin) — Panel Admin",
};

export default async function AdminPenggunaPage() {
  const currentUser = await getCurrentUser();

  const allUsers = await db
    .select()
    .from(users)
    .orderBy(asc(users.leadershipOrder), desc(users.createdAt));

  const allArticles = await db
    .select({ authorId: articles.authorId })
    .from(articles);

  const allAgendas = await db
    .select({ authorId: agendas.authorId })
    .from(agendas);

  const articleCounts = new Map<string, number>();
  for (const row of allArticles) {
    articleCounts.set(row.authorId, (articleCounts.get(row.authorId) || 0) + 1);
  }

  const agendaCounts = new Map<string, number>();
  for (const row of allAgendas) {
    agendaCounts.set(row.authorId, (agendaCounts.get(row.authorId) || 0) + 1);
  }

  const enriched = allUsers.map((u) => ({
    ...u,
    role: normalizeUserRole(u.role),
    bidang: normalizeBidangName(u.bidang) || null,
    articleCount: articleCounts.get(u.id) || 0,
    agendaCount: agendaCounts.get(u.id) || 0,
  }));

  return (
    <AdminUsersManager
      currentUserId={currentUser?.id || ""}
      initialUsers={enriched}
    />
  );
}
