import { desc, eq } from "drizzle-orm";
import { Clock, ShieldCheck, UserCog } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { agendas, articles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { DashboardContentList } from "./DashboardContentList";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard Pimpinan",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (user.role === "ANGGOTA") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
            Dashboard Pimpinan
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Status verifikasi akun Google Anda di PD IPM Kabupaten Jember.
          </p>
        </div>

        <div className="rounded-3xl border border-amber-200 bg-white p-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-accent">
            <Clock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-ink">
            Akun Anda Menunggu Verifikasi Hak Akses Pimpinan
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Anda telah berhasil masuk menggunakan akun{" "}
            <strong className="text-ink">{user.email}</strong>. Saat ini peran
            akun Anda masih tercatat sebagai <strong>Anggota / Kader</strong>.
            Untuk dapat menulis Berita, Opini Pelajar, serta mengajukan Agenda
            Kegiatan, silakan minta Admin PD IPM Kabupaten Jember meningkatkan
            peran akun Anda menjadi <strong>Pimpinan</strong>.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/profil-saya"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover"
            >
              <UserCog className="h-4 w-4" />
              Lengkapi Profil Saya
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
              menyetujui kiriman dari seluruh Pimpinan di Panel Admin.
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
