import { isScheduled } from "@/lib/publication";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { agendas, articles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "./ProfileForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profil Saya",
};

export default async function ProfilSayaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const myArticles = await db
    .select({ status: articles.status, publishedAt:articles.publishedAt })
    .from(articles)
    .where(eq(articles.authorId, user.id));

  const myAgendas = await db
    .select({ status: agendas.status })
    .from(agendas)
    .where(eq(agendas.authorId, user.id));

  const stats = {
    total: myArticles.length + myAgendas.length,
    published:
      myArticles.filter((a) => a.status === "PUBLISHED" && !isScheduled(a)).length +
      myAgendas.filter((a) => a.status === "PUBLISHED").length,
    pending:
      myArticles.filter((a) => a.status === "PENDING").length +
      myAgendas.filter((a) => a.status === "PENDING").length,
  };

  return <ProfileForm user={user} stats={stats} />;
}
