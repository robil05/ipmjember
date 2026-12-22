import { visibleArticle } from "@/db/visibility";
import { PortalImage } from "@/components/PortalImage";
import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronRight,
  Feather,
  History,
  MessageCircleHeart,
  Newspaper,
  PenSquare,
  School,
  ShieldCheck,
  Sun,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AgendaCard } from "@/components/AgendaCard";
import { ArticleCard } from "@/components/ArticleCard";
import { AnimatedStatValue } from "@/components/home/AnimatedStatValue";
import { db } from "@/db";
import {
  DEFAULT_ORG_STATS,
  ensureOrgProfileStatsColumns,
} from "@/db/org-profile";
import { agendas, articles, orgProfile, users } from "@/db/schema";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { formatDateID, getStartOfTodayWIB } from "@/lib/utils";

export const dynamic = "force-dynamic";

const HOME_TITLE = "PD IPM Kabupaten Jember — Pelajar Berkemajuan";
const HOME_DESCRIPTION =
  "Portal resmi Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Kabupaten Jember: profil organisasi, kabar gerakan, mimbar opini pelajar, agenda kegiatan, pusat unduhan, dan Pojok Aduan.";

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "PD IPM Kabupaten Jember",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 512,
        height: 512,
        alt: "Logo PD IPM Kabupaten Jember",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const PILLARS = [
  {
    icon: Sun,
    title: "Keislaman & Dakwah Pelajar",
    description:
      "Menghadirkan dakwah pelajar Muhammadiyah yang menggembirakan, moderat, dan membumi di sekolah maupun ruang digital.",
  },
  {
    icon: BookOpen,
    title: "Keilmuan & Budaya Literasi",
    description:
      "Menyalakan tradisi membaca, menulis opini pelajar, diskusi kritis, dan riset berkemajuan berlandaskan semboyan Nuun, walqalami wama yasturun.",
  },
  {
    icon: ShieldCheck,
    title: "Kepeloporan & Advokasi Pelajar",
    description:
      "Mengawal hak pelajar ramah anak, membangun ekosistem kaderisasi Taruna Melati yang hangat, serta menyediakan ruang aman Pojok Aduan.",
  },
] as const;

function getAdaptiveGridClass(count: number): string {
  if (count <= 1) return "grid grid-cols-1 max-w-2xl";
  if (count === 2 || count === 4) {
    return "grid grid-cols-1 gap-6 md:grid-cols-2";
  }
  return "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3";
}

function getFollowUpCount(totalRemaining: number): number {
  if (totalRemaining >= 6) return 6;
  if (totalRemaining >= 4) return 4;
  return totalRemaining;
}

export default async function HomePage() {
  await ensureOrgProfileStatsColumns();
  const startOfToday = getStartOfTodayWIB();

  const [profileRow, publishedArticles, upcomingAgendas, popular] = await Promise.all([
    db
      .select()
      .from(orgProfile)
      .where(eq(orgProfile.id, "pd-ipm-jember"))
      .limit(1),
    db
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
      .where(visibleArticle())
      .orderBy(
        desc(articles.featured),
        desc(articles.publishedAt),
        desc(articles.createdAt)
      ).limit(7),
    db
      .select({
        id: agendas.id,
        title: agendas.title,
        slug: agendas.slug,
        description: agendas.description,
        startDate: agendas.startDate,
        endDate: agendas.endDate,
        timeText: agendas.timeText,
        location: agendas.location,
        organizer: agendas.organizer,
        category: agendas.category,
      })
      .from(agendas)
      .where(
        and(
          eq(agendas.status, "PUBLISHED"),
          gte(sql<number>`coalesce(${agendas.endDate}, ${agendas.startDate})`, startOfToday.getTime())
        )
      )
      .orderBy(asc(agendas.startDate))
      .limit(3),
    db.select({slug:articles.slug, title:articles.title, type:articles.type, views:articles.views})
      .from(articles).where(and(visibleArticle(),gte(articles.views,1)))
      .orderBy(desc(articles.views),desc(articles.publishedAt)).limit(3),
  ]);

  const profile = profileRow[0];
  const kaderAktif = profile?.kaderAktif?.trim() || DEFAULT_ORG_STATS.kaderAktif;
  const pimpinanCabang =
    profile?.pimpinanCabang?.trim() || DEFAULT_ORG_STATS.pimpinanCabang;
  const pimpinanRanting =
    profile?.pimpinanRanting?.trim() || DEFAULT_ORG_STATS.pimpinanRanting;

  const displayPeriode = (
    profile?.periode || "Periode Musyda XXIV (2026–2028)"
  ).replace(/2024\s*[–-]\s*2026/, "2026–2028");
  const badgePeriode = displayPeriode.replace(/^Periode\s+/i, "");

  const featuredArticle = publishedArticles[0] ?? null;
  const remainingArticles = featuredArticle
    ? publishedArticles.filter((a) => a.id !== featuredArticle.id)
    : [];
  const followUpArticles = remainingArticles.slice(
    0,
    getFollowUpCount(remainingArticles.length)
  );

  return (
    <div>
      <section className="jember">
        <div className="mx-auto grid max-w-7xl items-center gap-4 px-5 pt-10 sm:px-8 lg:grid-cols-2 lg:gap-0 lg:py-10">
          <div className="relative z-10">
            <p className="flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[.16em]"><span className="h-1 w-8 bg-primary"/>PD IPM Kabupaten Jember</p>
            <h1 className="mt-5 text-balance text-[clamp(2rem,6vw,3.5rem)] font-extrabold leading-[1.12] tracking-[-.055em]">
              IPM Jember sebagai <em className="font-serif font-semibold">rumah aktualisasi</em> pelajar kota <span className="mark">pandalungan</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg">Ruang belajar, menulis, dan berkegiatan bagi pelajar Muhammadiyah di Kabupaten Jember.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link className="flex items-center gap-3 rounded-full bg-primary px-5 py-3.5 text-sm font-extrabold text-[#132e29] hover:bg-primary-hover" href="/agenda">Lihat agenda <ArrowRight size={17}/></Link>
              <a className="flex items-center gap-2 rounded-full border border-line-strong px-5 py-3.5 text-sm font-bold hover:bg-accent-soft" href="#tentang-kami">Kenali IPM</a>
            </div>
          </div>
          <div className="nawasena-hero mx-auto w-full max-w-[240px] sm:max-w-[300px] lg:max-w-[354px]">
            <PortalImage
              src="/images/logo-griya-nawasena.png"
              width={1200}
              height={1500}
              sizes="(min-width:1024px) 354px, (min-width:640px) 300px, 240px"
              loading="eager"
              className="h-auto w-full"
              alt="Logo Griya Nawasena PD IPM Kabupaten Jember"
            />
          </div>
        </div>
        <div className="basis-ipm">
          <div className="mx-auto grid max-w-7xl grid-cols-3 items-center px-3 py-6 sm:px-8 lg:grid-cols-4">
            <div className="hidden lg:block"><p className="text-xs font-bold tracking-widest text-primary uppercase">Griya Nawasena</p><p className="mt-2 text-sm">{badgePeriode}</p></div>
            {([[Users,kaderAktif,"Kader aktif"],[Building2,pimpinanCabang,"Cabang"],[School,pimpinanRanting,"Ranting"]] as const).map(([Icon,value,label])=>(
              <div key={label} className="flex flex-col items-center justify-center gap-1 border-white/20 not-first:border-l sm:flex-row sm:gap-4">
                <Icon className="hidden text-primary sm:block" size={30} strokeWidth={1.5}/>
                <div className="text-center sm:text-left">
                  <strong className="text-2xl font-extrabold sm:text-3xl"><AnimatedStatValue value={value} /></strong>
                  <p className="mt-1 text-xs font-medium text-white/85 sm:text-sm">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
              <Newspaper className="h-4 w-4" />
              Berita &amp; Opini Pelajar
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
              Kabar dari Jember
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-ink"
            >
              Semua Berita
              <ChevronRight className="h-4 w-4" />
            </Link>
            <Link
              href="/opini"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-ink"
            >
              Semua Opini
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {featuredArticle ? (
          <div className="mt-8 space-y-10">
            {/* 1 Kartu Sorotan Utama Berukuran Besar */}
            <Link
              href={`/${featuredArticle.type === "OPINI" ? "opini" : "berita"}/${featuredArticle.slug}`}
              className="group grid overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg lg:grid-cols-12"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#111827] lg:col-span-6 lg:aspect-auto lg:min-h-[320px]">
                <PortalImage width={1200} height={600} sizes="(min-width: 1200px) 1200px, 100vw" loading="eager"
                  src={
                    featuredArticle.coverImage || "/images/banner-rakerda.svg"
                  }
                  alt={featuredArticle.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 rounded-full bg-[#111827]/90 px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-[#FACC15] backdrop-blur-xs">
                  SOROTAN UTAMA
                </span>
              </div>

              <div className="flex min-w-0 flex-col justify-center p-6 sm:p-8 lg:col-span-6 lg:p-10">
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-extrabold uppercase ${
                      featuredArticle.type === "OPINI"
                        ? "bg-primary-soft text-accent-hover"
                        : "bg-dark text-primary"
                    }`}
                  >
                    {featuredArticle.type === "OPINI" ? "Opini" : "Berita"}
                  </span>
                  <span className="font-bold text-accent">
                    {featuredArticle.category}
                  </span>
                  <span>•</span>
                  <span>
                    {formatDateID(
                      featuredArticle.publishedAt ?? featuredArticle.createdAt
                    )}
                  </span>
                </div>

                <h3 className="mt-3 break-words text-xl font-extrabold leading-snug text-[#111827] transition-colors group-hover:text-accent sm:text-2xl">
                  {featuredArticle.title}
                </h3>

                <p className="mt-3 line-clamp-3 break-words text-sm leading-relaxed text-ink-muted sm:text-base">
                  {featuredArticle.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-xs font-bold text-ink">
                    {featuredArticle.author?.name || "Redaksi PD IPM Jember"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-accent">
                    Baca Selengkapnya
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>

            {/* Grid Adaptif Berita Gerakan & Opini Pelajar Terbaru */}
            {followUpArticles.length > 0 ? (
              <div>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#111827]">
                    <Feather className="h-4 w-4 text-accent" />
                    Berita Gerakan &amp; Opini Terbaru
                  </h3>
                </div>
                <div className={getAdaptiveGridClass(followUpArticles.length)}>
                  {followUpArticles.map((item) => (
                    <ArticleCard key={item.id} article={item} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-[#FFFDF5] p-6 sm:flex-row sm:items-center">
                <p className="text-sm text-ink-muted">
                  Jelajahi kanal berita dan mimbar opini pelajar Muhammadiyah
                  Kabupaten Jember, atau kirimkan tulisan Anda melalui Portal
                  Kontributor.
                </p>
                <Link
                  href="/login"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-extrabold text-[#111827] hover:bg-primary-hover"
                >
                  Tulis Karya
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-line bg-white p-8 text-center sm:p-10">
            <Newspaper className="mx-auto h-10 w-10 text-accent" />
            <h3 className="mt-3 text-base font-extrabold text-[#111827]">
              Belum Ada Berita atau Opini yang Tayang
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              Jadilah kader pertama yang memublikasikan kabar kegiatan atau
              opini pelajar Muhammadiyah Kabupaten Jember.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-extrabold text-[#111827] hover:bg-primary-hover"
            >
              Kirim Tulisan Pertama
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      {popular.length > 0 && (
        <section aria-labelledby="popular" className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
          <h2 id="popular" className="mb-6 text-2xl font-extrabold">Paling banyak dibaca</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {popular.map((item,i)=><Link key={item.slug} href={"/"+item.type.toLowerCase()+"/"+item.slug}
              className="flex gap-4 border-t border-line pt-4 hover:text-accent-hover">
              <span className="font-serif text-4xl italic text-accent-hover">0{i+1}</span>
              <div><h3 className="font-bold">{item.title}</h3><p className="mt-2 text-xs text-ink-muted">{item.views.toLocaleString("id-ID")} kali dibaca</p></div>
            </Link>)}
          </div>
        </section>
      )}
      <section
        id="tentang-kami"
        className="scroll-mt-20 border-b border-line bg-white py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
                <History className="h-3.5 w-3.5" />
                Tentang Kami
              </span>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
                PD IPM Kabupaten Jember
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                Sebagai bagian dari Ikatan Pelajar Muhammadiyah yang berdiri
                sejak <strong className="text-ink">18 Juli 1961</strong>, PD
                IPM Kabupaten Jember pada{" "}
                <strong className="text-ink">{displayPeriode}</strong>{" "}
                menghimpun, membina, dan menggerakkan pelajar Muhammadiyah di
                Pimpinan Cabang dan Pimpinan Ranting se-Kabupaten Jember.
              </p>

              {profile?.vision && (
                <blockquote className="mt-5 rounded-2xl border border-amber-200/80 bg-[#FFFDF5] p-4 font-serif text-sm italic leading-relaxed text-ink shadow-2xs">
                  &ldquo;{profile.vision}&rdquo;
                </blockquote>
              )}

              <div className="mt-6">
                <Link
                  href="/profil"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] px-5 py-3 text-sm font-bold text-white transition hover:bg-zinc-800 sm:w-auto"
                >
                  Pelajari Profil Lengkap
                  <ArrowRight className="h-4 w-4 text-[#F59E0B]" />
                </Link>
              </div>
            </div>

            <div className="grid gap-4 lg:col-span-7">
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex min-w-0 items-start gap-4 rounded-2xl border border-line bg-[#FFFDF5] p-5 shadow-2xs transition hover:border-amber-300 hover:shadow-md"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-accent-hover">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-extrabold tracking-wider text-accent uppercase">
                        Pilar 0{idx + 1}
                      </span>
                      <h3 className="mt-0.5 break-words text-base font-extrabold text-[#111827]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 break-words text-sm leading-relaxed text-ink-muted">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      <section className="border-t border-line bg-[#FFFDF5] py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
                <CalendarDays className="h-4 w-4" />
                Kalender Gerakan Daerah &amp; Cabang
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
                Agenda Terkini
              </h2>
            </div>
            <Link
              href="/agenda"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-ink"
            >
              Semua Agenda
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 space-y-4">
            {upcomingAgendas.length > 0 ? (
              upcomingAgendas.map((agenda) => (
                <AgendaCard key={agenda.id} agenda={agenda} />
              ))
            ) : (
              <div className="rounded-3xl border border-line bg-white p-8 text-center sm:p-10">
                <CalendarDays className="mx-auto h-9 w-9 text-accent" />
                <p className="mt-3 text-sm font-semibold text-ink">
                  Belum ada agenda aktif atau mendatang yang dijadwalkan.
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Pengurus PD, PC, atau PR IPM dapat mengajukan publikasi
                  kegiatan melalui Portal Kontributor.
                </p>
                <Link
                  href="/login"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-extrabold text-[#111827] hover:bg-primary-hover"
                >
                  Ajukan Agenda
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* 2 Banner CTA Ganda Berdampingan */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Kartu 1: Pojok Aduan Pelajar */}
            <div className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-[#111827] bg-[#111827] p-6 text-white shadow-lg sm:p-8">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 90% 10%, rgba(245, 158, 11, 0.22) 0%, transparent 55%)",
                }}
              />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-amber-300 uppercase">
                  <MessageCircleHeart className="h-3.5 w-3.5 text-[#F59E0B]" />
                  100% Anonim &amp; Rahasia
                </span>
                <h3 className="mt-4 text-xl font-extrabold text-white sm:text-2xl">
                  Pojok Aduan Pelajar
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                  Punya masalah sekolah, perundungan, atau butuh teman cerita?
                  Sampaikan secara 100% Anonim &amp; Rahasia ke Tim Advokasi
                  &amp; Satgas Teman Sebaya.
                </p>
              </div>
              <div className="relative mt-6">
                <Link
                  href="/pojok-aduan"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold text-[#111827] transition hover:bg-amber-400 sm:w-auto"
                >
                  Buka Pojok Aduan
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Kartu 2: Portal Kontributor */}
            <div className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-white p-6 text-ink shadow-sm sm:p-8">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 92% 15%, rgba(250, 204, 21, 0.2) 0%, transparent 55%)",
                }}
              />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
                  <PenSquare className="h-3.5 w-3.5" />
                  Portal Kontributor Kader
                </span>
                <h3 className="mt-4 text-xl font-extrabold text-[#111827] sm:text-2xl">
                  Ingin Karyamu Dibaca Pelajar Jember?
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  Kirim berita kegiatan ranting/cabang atau tulisan opinimu
                  langsung melalui Portal Kontributor pakai akun Google.
                </p>
              </div>
              <div className="relative mt-6">
                <Link
                  href="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-zinc-800 sm:w-auto"
                >
                  Kirim Tulisan Sekarang
                  <ArrowRight className="h-4 w-4 text-[#F59E0B]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
