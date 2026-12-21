import { isScheduled } from "@/lib/publication";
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

  const reviews = [
    ...myArticles.map(item => ({ ...item, path: "tulis" })),
    ...myAgendas.map(item => ({ ...item, path: "agenda" })),
  ].filter(item => item.reviewedAt && ["PUBLISHED", "REJECTED"].includes(item.status))
    .sort((a, b) => b.reviewedAt!.getTime() - a.reviewedAt!.getTime());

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

      {reviews.length > 0 && (
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">Hasil peninjauan terbaru</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {reviews.slice(0, 3).map(item => (
              <li key={item.path + item.id}>
                <span className={item.status === "REJECTED" ? "text-red-700" : "text-emerald-700"}>
                  {item.status === "REJECTED" ? "Perlu revisi" : isScheduled(item) ? "Terjadwal" : "Sudah tayang"}
                </span>{" · "}
                <Link className="font-semibold underline" href={"/dashboard/" + item.path + "/" + item.id}>
                  {item.title}
                </Link>{" · "}
                {item.reviewedAt!.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}
              </li>
            ))}
          </ul>
        </section>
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
