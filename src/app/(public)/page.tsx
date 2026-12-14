import { and, asc, desc, eq, gte } from "drizzle-orm";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Feather,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { AgendaCard } from "@/components/AgendaCard";
import { ArticleCard } from "@/components/ArticleCard";
import { db } from "@/db";
import { agendas, articles, orgProfile, users } from "@/db/schema";
import { formatDateID, getStartOfTodayWIB } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile] = await db
    .select()
    .from(orgProfile)
    .where(eq(orgProfile.id, "pd-ipm-jember"))
    .limit(1);

  const publishedArticles = await db
    .select({
      id: articles.id,
      type: articles.type,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      coverImage: articles.coverImage,
      category: articles.category,
      publishedAt: articles.publishedAt,
      createdAt: articles.createdAt,
      views: articles.views,
      featured: articles.featured,
      author: {
        id: users.id,
        name: users.name,
        jabatan: users.jabatan,
        image: users.image,
      },
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(eq(articles.status, "PUBLISHED"))
    .orderBy(desc(articles.featured), desc(articles.publishedAt), desc(articles.createdAt));

  const beritaList = publishedArticles.filter((a) => a.type === "BERITA");
  const opiniList = publishedArticles.filter((a) => a.type === "OPINI");

  const featuredBerita = beritaList[0] ?? null;
  const recentBerita = beritaList.slice(1, 4);
  const recentOpini = opiniList.slice(0, 3);

  const startOfToday = getStartOfTodayWIB();

  const upcomingAgendas = await db
    .select({
      id: agendas.id,
      title: agendas.title,
      slug: agendas.slug,
      description: agendas.description,
      startDate: agendas.startDate,
      timeText: agendas.timeText,
      location: agendas.location,
      organizer: agendas.organizer,
      category: agendas.category,
    })
    .from(agendas)
    .where(
      and(
        eq(agendas.status, "PUBLISHED"),
        gte(agendas.startDate, startOfToday)
      )
    )
    .orderBy(asc(agendas.startDate))
    .limit(3);

  const pimpinanCountRows = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.showInLeadership, true));

  return (
    <div>
      {/* Clean Editorial Hero - Warm White with Subtle Corner Yellow Accent */}
      <section className="relative overflow-hidden border-b border-line bg-canvas-warm text-ink">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 90% 10%, rgba(250, 204, 21, 0.24) 0%, rgba(254, 249, 195, 0.16) 28%, transparent 56%), radial-gradient(circle at 6% 92%, rgba(250, 204, 21, 0.08) 0%, transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-18">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-primary-soft px-3.5 py-1.5 text-xs font-bold tracking-wide text-accent-hover">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                {(profile?.periode || "Periode Musyda XXIV (2026–2028)").replace(
                  /2024\s*[–-]\s*2026/,
                  "2026–2028"
                )}
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
                Pelajar Muhammadiyah Jember:{" "}
                <span className="text-accent">Berilmu, Berakhlak,</span> dan
                Menggerakkan Zaman.
              </h1>

              <p className="mt-4 font-serif text-base font-medium italic text-ink/80 sm:text-lg">
                &ldquo;Nuun, walqalami wama yasturun&rdquo; — Demi pena dan apa
                yang mereka tuliskan.
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                {profile?.about ||
                  "Portal resmi Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Jember untuk kabar gerakan, gagasan opini pelajar, profil pimpinan, serta kalender kegiatan daerah."}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/berita"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-ink shadow-xs transition hover:bg-primary-hover sm:w-auto"
                >
                  Baca Berita Gerakan
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/opini"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dark px-5 py-3 text-sm font-bold text-white transition hover:bg-dark-hover sm:w-auto"
                >
                  <Feather className="h-4 w-4 text-primary" />
                  Mimbar Opini Pelajar
                </Link>
                <Link
                  href="/profil"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-line-strong hover:bg-canvas sm:w-auto"
                >
                  Profil PD IPM
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              {featuredBerita ? (
                <Link
                  href={`/berita/${featuredBerita.slug}`}
                  className="group block overflow-hidden rounded-3xl border border-line bg-white p-3 text-ink shadow-lg shadow-zinc-900/5 transition hover:border-primary hover:shadow-xl hover:shadow-zinc-900/10"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-dark">
                    <img
                      src={
                        featuredBerita.coverImage || "/images/banner-rakerda.svg"
                      }
                      alt={featuredBerita.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-dark px-3 py-1 text-[11px] font-extrabold tracking-wide text-primary">
                      SOROTAN UTAMA
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span className="font-bold text-accent">
                        {featuredBerita.category}
                      </span>
                      <span>•</span>
                      <span>
                        {formatDateID(
                          featuredBerita.publishedAt ?? featuredBerita.createdAt
                        )}
                      </span>
                    </div>
                    <h2 className="mt-2 line-clamp-2 text-lg font-extrabold leading-snug text-ink group-hover:text-accent">
                      {featuredBerita.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-ink-muted">
                      {featuredBerita.excerpt}
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-sm">
                  <Newspaper className="mx-auto h-10 w-10 text-accent" />
                  <p className="mt-3 text-sm font-semibold text-ink">
                    Berita sorotan PD IPM Jember segera hadir.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Stats ribbon */}
          <div className="mt-12 grid grid-cols-2 gap-4 pt-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-line bg-white px-5 py-4 shadow-2xs transition hover:border-amber-300">
              <p className="text-2xl font-extrabold text-accent sm:text-3xl">
                {beritaList.length}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">
                Berita Gerakan Tayang
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white px-5 py-4 shadow-2xs transition hover:border-amber-300">
              <p className="text-2xl font-extrabold text-accent sm:text-3xl">
                {opiniList.length}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">
                Opini &amp; Esai Pelajar
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white px-5 py-4 shadow-2xs transition hover:border-amber-300">
              <p className="text-2xl font-extrabold text-accent sm:text-3xl">
                {upcomingAgendas.length}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">
                Agenda Akan Datang
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white px-5 py-4 shadow-2xs transition hover:border-amber-300">
              <p className="text-2xl font-extrabold text-accent sm:text-3xl">
                {pimpinanCountRows.length}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">
                Pimpinan Daerah Aktif
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Berita Gerakan Terbaru */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
              <Newspaper className="h-4 w-4" />
              Kabar Daerah &amp; Ranting
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Berita Gerakan Terbaru
            </h2>
          </div>
          <Link
            href="/berita"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-ink"
          >
            Semua Berita
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {recentBerita.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recentBerita.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-line bg-white p-8 text-center text-sm text-ink-muted">
            Berita gerakan lainnya segera hadir.
          </div>
        )}
      </section>

      {/* Mimbar Opini Pelajar */}
      <section className="border-y border-line bg-canvas-warm py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
                <BookOpen className="h-4 w-4" />
                Pena Pelajar Jember
              </span>
              <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Opini &amp; Gagasan Pelajar
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-ink-muted">
                Ruang refleksi intelektual, esai pendidikan, dan perspektif
                keislaman kader Ikatan Pelajar Muhammadiyah se-Kabupaten Jember.
              </p>
            </div>
            <Link
              href="/opini"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-ink"
            >
              Jelajahi Opini
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {recentOpini.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recentOpini.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-line bg-white p-8 text-center text-sm text-ink-muted">
              Belum ada opini pelajar yang ditayangkan.
            </div>
          )}
        </div>
      </section>

      {/* Agenda Kegiatan Mendatang */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
              <CalendarDays className="h-4 w-4" />
              Kalender Kegiatan
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Agenda Kegiatan PD &amp; PC IPM Jember
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Ikuti jadwal perkaderan Taruna Melati, kajian literasi, workshop
              media dakwah, hingga musyawarah gerakan pelajar di Kabupaten
              Jember.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/agenda"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover"
              >
                Lihat Semua Agenda
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 rounded-2xl border border-amber-200/80 bg-accent-soft p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <div>
                  <h3 className="text-sm font-bold text-ink">
                    Portal Kontributor
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    Masuk langsung menggunakan akun Google Anda (tanpa perlu
                    persetujuan Admin) untuk mengirim Berita, Opini Pelajar,
                    dan Agenda Kegiatan.
                  </p>
                  <Link
                    href="/login"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-accent-hover hover:underline"
                  >
                    Masuk ke Portal
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-8">
            {upcomingAgendas.length > 0 ? (
              upcomingAgendas.map((agenda) => (
                <AgendaCard key={agenda.id} agenda={agenda} />
              ))
            ) : (
              <div className="rounded-2xl border border-line bg-white p-10 text-center">
                <CalendarDays className="mx-auto h-10 w-10 text-ink-muted" />
                <p className="mt-3 text-sm font-medium text-ink-muted">
                  Belum ada agenda mendatang yang dijadwalkan.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Visi & Struktur Pimpinan CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-dark bg-dark p-8 text-white sm:p-12">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 90% 15%, rgba(250, 204, 21, 0.24) 0%, transparent 50%)",
            }}
          />
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary uppercase">
                <Users className="h-4 w-4" />
                Tentang Organisasi
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                Mengenal Visi, Bidang Gerakan, &amp; Pimpinan PD IPM Jember
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {profile?.vision}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/profil"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-ink transition hover:bg-primary-hover"
              >
                Lihat Profil &amp; Struktur
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
