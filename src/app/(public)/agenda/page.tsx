import { Pagination } from "@/components/Pagination";
import { PAGE_SIZE, pageNumber } from "@/lib/pagination";
import { and, asc, desc, eq, gte, sql, lt } from "drizzle-orm";
import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { AgendaCard } from "@/components/AgendaCard";
import { db } from "@/db";
import { agendas } from "@/db/schema";
import { AGENDA_CATEGORIES } from "@/lib/constants";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { getStartOfTodayWIB } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda Kegiatan",
  description:
    "Jadwal kegiatan perkaderan, kajian pelajar, workshop, dan musyawarah PD & PC IPM Kabupaten Jember.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/agenda",
    title: "Agenda Kegiatan | PD IPM Kabupaten Jember",
    description:
      "Jadwal kegiatan perkaderan, kajian pelajar, workshop, dan musyawarah PD & PC IPM Kabupaten Jember.",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Agenda Kegiatan PD IPM Jember" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Agenda Kegiatan | PD IPM Kabupaten Jember",
    description:
      "Jadwal kegiatan perkaderan, kajian pelajar, workshop, dan musyawarah PD & PC IPM Kabupaten Jember.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function AgendaListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tab?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const tab =
    sp.tab === "past" || sp.tab === "all" ? sp.tab : "upcoming";
  const selectedCategory =
    typeof sp.category === "string" && sp.category.trim()
      ? sp.category.trim()
      : "Semua";

  const startOfToday = getStartOfTodayWIB();

  const conditions = [eq(agendas.status, "PUBLISHED")];

  if (tab === "upcoming") {
    conditions.push(gte(sql<number>`coalesce(${agendas.endDate}, ${agendas.startDate})`, startOfToday.getTime()));
  } else if (tab === "past") {
    conditions.push(lt(sql<number>`coalesce(${agendas.endDate}, ${agendas.startDate})`, startOfToday.getTime()));
  }

  if (selectedCategory !== "Semua") {
    conditions.push(eq(agendas.category, selectedCategory));
  }

  const page = pageNumber(sp.page);
  const results = await db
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
    .where(and(...conditions))
    .orderBy(
      tab === "upcoming" ? asc(agendas.startDate) : desc(agendas.startDate), desc(agendas.id))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);
  const rows = results.slice(0, PAGE_SIZE);

  const tabs = [
    { key: "upcoming", label: "Berlangsung & Akan Datang" },
    { key: "past", label: "Selesai" },
    { key: "all", label: "Semua Agenda" },
  ] as const;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="rounded-3xl border border-line border-t-4 border-t-primary bg-white p-5 sm:p-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
          <CalendarDays className="h-4 w-4" />
          Kalender Gerakan
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Agenda Kegiatan PD IPM Jember
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-base">
          Jadwal resmi perkaderan, diskusi literasi, pelatihan kader, dan
          kegiatan kolaborasi bersama cabang serta ranting se-Kabupaten Jember.
        </p>

        <div className="mt-6 flex flex-wrap gap-2 border-b border-line pb-5">
          <Link href="/agenda/kalender" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-[#153b31]"><CalendarDays size={17}/>Buka kalender</Link>
          {tabs.map((item) => {
            const href = `/agenda?tab=${item.key}${
              selectedCategory !== "Semua"
                ? `&category=${encodeURIComponent(selectedCategory)}`
                : ""
            }`;
            const active = tab === item.key;
            return (
              <Link
                key={item.key}
                href={href}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  active
                    ? "bg-dark text-white"
                    : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {["Semua", ...AGENDA_CATEGORIES].map((cat) => {
            const href = `/agenda?tab=${tab}${
              cat !== "Semua" ? `&category=${encodeURIComponent(cat)}` : ""
            }`;
            const active = selectedCategory === cat;
            return (
              <Link
                key={cat}
                href={href}
                className={`inline-flex min-h-[34px] items-center rounded-full border px-3.5 py-1.5 text-xs transition ${
                  active
                    ? "border-amber-300 bg-accent-soft font-bold text-accent-hover"
                    : "border-line bg-white font-semibold text-ink-muted hover:border-primary hover:text-ink"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>
      </div>

      {rows.length > 0 ? (
        <div className="mt-8 space-y-4">
          {rows.map((agenda) => (
            <AgendaCard key={agenda.id} agenda={agenda} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-line bg-white p-12 text-center">
          <CalendarDays className="mx-auto h-10 w-10 text-ink-muted" />
          <p className="mt-3 text-base font-semibold text-ink">
            Tidak ada agenda kegiatan pada kategori/tab ini.
          </p>
          <Link
            href="/agenda?tab=all"
            className="mt-3 inline-block text-sm font-bold text-accent hover:underline"
          >
            Lihat seluruh riwayat agenda
          </Link>
        </div>
      )}
      <Pagination page={page} more={results.length > PAGE_SIZE} filters={{ category: sp.category, tab }} />
    </div>
  );
}
