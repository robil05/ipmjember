import { PortalImage } from "@/components/PortalImage";
import { and, eq } from "drizzle-orm";
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichContent } from "@/components/RichContent";
import { ShareButton } from "@/components/ShareButton";
import { db } from "@/db";
import { agendas, users } from "@/db/schema";
import { resolveOgImage } from "@/lib/site";
import { formatDateID, formatDayMonthParts, agendaStatus } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [agenda] = await db
    .select({
      title: agendas.title,
      description: agendas.description,
      coverImage: agendas.coverImage,
      location: agendas.location,
      updatedAt: agendas.updatedAt,
    })
    .from(agendas)
    .where(and(eq(agendas.slug, slug), eq(agendas.status, "PUBLISHED")))
    .limit(1);

  if (!agenda) return { title: "Agenda Tidak Ditemukan" };

  const cleanDesc =
    agenda.description.replace(/\s+/g, " ").trim().slice(0, 155) ||
    `Agenda kegiatan ${agenda.title} di ${agenda.location}`;
  const ogImage = resolveOgImage(agenda.coverImage);

  return {
    title: agenda.title,
    description: cleanDesc,
    openGraph: {
      type: "article",
      locale: "id_ID",
      url: `/agenda/${slug}`,
      title: agenda.title,
      description: cleanDesc,
      modifiedTime: agenda.updatedAt?.toISOString(),
      images: [{ url: ogImage, alt: agenda.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: agenda.title,
      description: cleanDesc,
      images: [ogImage],
    },
  };
}

export default async function AgendaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [agenda] = await db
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
      author: {
        id: users.id,
        name: users.name,
        jabatan: users.jabatan,
      },
    })
    .from(agendas)
    .leftJoin(users, eq(agendas.authorId, users.id))
    .where(and(eq(agendas.slug, slug), eq(agendas.status, "PUBLISHED")))
    .limit(1);

  if (!agenda) {
    notFound();
  }

  const parts = formatDayMonthParts(agenda.startDate);
  const status = agendaStatus(agenda.startDate, agenda.endDate);
  const isPast = status === "Selesai";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/agenda"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Agenda
      </Link>

      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white">
        <div className="aspect-[16/7] w-full overflow-hidden bg-dark">
          <PortalImage width={1200} height={600} sizes="(min-width: 1200px) 1200px, 100vw" loading="eager"
            src={agenda.coverImage || "/images/banner-agenda.svg"}
            alt={agenda.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-5 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-amber-200/80 bg-accent-soft px-3.5 py-1 text-xs font-bold text-accent-hover">
                {agenda.category}
              </span>
              {isPast ? (
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-600">
                  {status}
                </span>
              ) : (
                <span className="rounded-full bg-primary px-3 py-1 text-xs font-extrabold text-ink">
                  {status}
                </span>
              )}
            </div>
            <ShareButton title={agenda.title} />
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border border-line border-t-4 border-t-primary bg-canvas-warm text-center text-ink sm:h-24 sm:w-24">
              <span className="text-[11px] font-extrabold tracking-wider text-accent-hover sm:text-xs">
                {parts.month}
              </span>
              <span className="text-2xl font-extrabold leading-none sm:text-3xl">
                {parts.day}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-ink-muted">
                {parts.year}
              </span>
            </div>

            <div className="min-w-0">
              <h1 className="break-words text-2xl font-extrabold leading-tight text-ink sm:text-4xl">
                {agenda.title}
              </h1>
              <p className="mt-2 text-sm font-medium text-ink-muted">
                {parts.weekday},{" "}
                {formatDateID(agenda.startDate)}
                {agenda.endDate &&
                formatDateID(agenda.endDate) !== formatDateID(agenda.startDate)
                  ? ` – ${formatDateID(agenda.endDate)}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl border border-line bg-canvas p-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-muted uppercase">
                  Tanggal
                </p>
                <p className="mt-0.5 break-words text-sm font-semibold text-ink">
                  {formatDateID(agenda.startDate)}
                  {agenda.endDate &&
                  formatDateID(agenda.endDate) !==
                    formatDateID(agenda.startDate)
                    ? ` s.d. ${formatDateID(agenda.endDate)}`
                    : ""}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-muted uppercase">
                  Waktu
                </p>
                <p className="mt-0.5 break-words text-sm font-semibold text-ink">
                  {agenda.timeText}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-muted uppercase">
                  Lokasi
                </p>
                <p className="mt-0.5 break-words text-sm font-semibold text-ink">
                  {agenda.location}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-muted uppercase">
                  Penyelenggara
                </p>
                <p className="mt-0.5 break-words text-sm font-semibold text-ink">
                  {agenda.organizer}
                </p>
              </div>
            </div>

            {agenda.contactPerson && (
              <div className="flex items-start gap-3 sm:col-span-2">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink-muted uppercase">
                    Narahubung
                  </p>
                  <p className="mt-0.5 break-words text-sm font-semibold text-ink">
                    {agenda.contactPerson}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-extrabold text-ink">
              Deskripsi &amp; Informasi Kegiatan
            </h2>
            <div className="mt-3">
              <RichContent content={agenda.description} variant="berita" />
            </div>
          </div>

          {agenda.registrationUrl && (
            <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl bg-dark p-6 text-white sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-primary">
                  Pendaftaran Peserta Dibuka
                </h3>
                <p className="mt-1 text-sm text-zinc-300">
                  Silakan daftarkan diri atau delegasi PC/PR IPM melalui tautan
                  formulir resmi panitia.
                </p>
              </div>
              <a
                href={agenda.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-ink transition hover:bg-primary-hover sm:w-auto"
              >
                Daftar Sekarang
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
