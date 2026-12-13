import { desc, eq } from "drizzle-orm";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { agendas, articles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { DashboardContentList } from "./DashboardContentList";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const myArticles = await db
    .select()
    .from(articles)
    .where(eq(articles.authorId, user.id))
    .orderBy(desc(articles.updatedAt));

  const myAgendas = await db
    .select()
    .from(agendas)
    .where(eq(agendas.authorId, user.id))
    .orderBy(desc(agendas.updatedAt));

  return (
    <div className="space-y-6">
      {user.role === "ADMIN" && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-accent-soft p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-accent" />
            <p className="text-xs font-semibold text-ink sm:text-sm">
              Anda masuk sebagai Admin PD IPM. Anda dapat meninjau &amp;
              menyetujui kiriman dari seluruh User di Panel Admin.
            </p>
          </div>
          <Link
            href="/admin"
            className="shrink-0 rounded-xl bg-dark px-4 py-2 text-xs font-bold text-white hover:bg-dark-hover"
          >
            Buka Antrean Persetujuan
          </Link>
        </div>
      )}

      <DashboardContentList
        userName={user.name}
        userRole={user.role}
        initialArticles={myArticles}
        initialAgendas={myAgendas}
      />
    </div>
  );
}
