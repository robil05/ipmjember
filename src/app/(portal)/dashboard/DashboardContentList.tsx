"use client";

import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  ExternalLink,
  Feather,
  Newspaper,
  Pencil,
  PenSquare,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import type { AgendaRecord, ArticleRecord } from "@/db/schema";
import type { UserRole } from "@/lib/constants";
import { formatDateID } from "@/lib/utils";

interface DashboardContentListProps {
  userName: string;
  userRole: UserRole;
  initialArticles: ArticleRecord[];
  initialAgendas: AgendaRecord[];
}

export function DashboardContentList({
  userName,
  userRole,
  initialArticles,
  initialAgendas,
}: DashboardContentListProps) {
  const router = useRouter();
  const [articlesList, setArticlesList] = useState(initialArticles);
  const [agendasList, setAgendasList] = useState(initialAgendas);
  const [activeTab, setActiveTab] = useState<"BERITA" | "OPINI" | "AGENDA">(
    "BERITA"
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const beritaItems = articlesList.filter((a) => a.type === "BERITA");
  const opiniItems = articlesList.filter((a) => a.type === "OPINI");

  const allItems = [...articlesList, ...agendasList];
  const totalCount = allItems.length;
  const pendingCount = allItems.filter((i) => i.status === "PENDING").length;
  const publishedCount = allItems.filter(
    (i) => i.status === "PUBLISHED"
  ).length;
  const rejectedCount = allItems.filter((i) => i.status === "REJECTED").length;

  async function handleDeleteArticle(id: string, title: string) {
    if (!confirm(`Hapus tulisan "${title}"? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }
    setDeletingId(id);
    try {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (res.ok) {
        setArticlesList((prev) => prev.filter((item) => item.id !== id));
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDeleteAgenda(id: string, title: string) {
    if (!confirm(`Hapus agenda "${title}"? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }
    setDeletingId(id);
    try {
      const res = await fetch(`/api/agendas/${id}`, { method: "DELETE" });
      if (res.ok) {
        setAgendasList((prev) => prev.filter((item) => item.id !== id));
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  const displayedArticles = activeTab === "BERITA" ? beritaItems : opiniItems;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {userRole === "ADMIN" ? "Dashboard Admin" : "Dashboard User"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Selamat bertugas, <strong className="text-ink">{userName}</strong>.
            {userRole === "USER"
              ? " Anda dapat langsung menulis Berita, Opini, atau mengajukan Agenda. Kiriman konten akan ditinjau Admin sebelum tayang di website."
              : " Kelola tulisan dan agenda Anda di sini."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/tulis"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover"
          >
            <PenSquare className="h-4 w-4" />
            Tulis Berita / Opini
          </Link>
          <Link
            href="/dashboard/agenda/baru"
            className="inline-flex items-center gap-2 rounded-xl bg-dark px-4 py-2.5 text-sm font-bold text-white transition hover:bg-dark-hover"
          >
            <CalendarPlus className="h-4 w-4 text-primary" />
            Ajukan Agenda
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold text-ink-muted">Total Kiriman</p>
          <p className="mt-1 text-2xl font-extrabold text-accent">{totalCount}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-canvas-warm p-4">
          <p className="text-xs font-semibold text-ink-muted">
            Menunggu Persetujuan
          </p>
          <p className="mt-1 text-2xl font-extrabold text-accent">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold text-ink-muted">Tayang Publik</p>
          <p className="mt-1 text-2xl font-extrabold text-accent">
            {publishedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold text-ink-muted">Perlu Revisi</p>
          <p
            className={`mt-1 text-2xl font-extrabold ${
              rejectedCount > 0 ? "text-red-600" : "text-accent"
            }`}
          >
            {rejectedCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 border-b border-line pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("BERITA")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "BERITA"
                ? "bg-dark text-white"
                : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
            }`}
          >
            <Newspaper className="h-4 w-4" />
            Berita ({beritaItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("OPINI")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "OPINI"
                ? "bg-dark text-white"
                : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
            }`}
          >
            <Feather className="h-4 w-4" />
            Opini Pelajar ({opiniItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("AGENDA")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "AGENDA"
                ? "bg-dark text-white"
                : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Agenda ({agendasList.length})
          </button>
        </div>

        {/* List Content */}
        <div className="mt-5 space-y-4">
          {activeTab !== "AGENDA" ? (
            displayedArticles.length > 0 ? (
              displayedArticles.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-line bg-canvas p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.status} />
                        <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                          {item.category}
                        </span>
                        <span className="text-xs text-ink-muted">
                          Diperbarui {formatDateID(item.updatedAt)}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-base font-bold text-ink sm:text-lg">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
                        {item.excerpt}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {item.status === "PUBLISHED" && (
                        <Link
                          href={
                            item.type === "OPINI"
                              ? `/opini/${item.slug}`
                              : `/berita/${item.slug}`
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:border-primary hover:bg-accent-soft"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Lihat
                        </Link>
                      )}
                      <Link
                        href={`/dashboard/tulis/${item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:border-primary hover:bg-accent-soft"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDeleteArticle(item.id, item.title)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>

                  {item.status === "REJECTED" && item.reviewNote && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="font-bold">Catatan Revisi dari Admin:</p>
                        <p className="mt-0.5 leading-relaxed">
                          {item.reviewNote}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-sm text-ink-muted">
                Belum ada kiriman{" "}
                {activeTab === "BERITA" ? "berita" : "opini pelajar"}.{" "}
                <Link
                  href="/dashboard/tulis"
                  className="font-bold text-accent hover:underline"
                >
                  Buat tulisan pertama
                </Link>
              </div>
            )
          ) : agendasList.length > 0 ? (
            agendasList.map((agenda) => (
              <div
                key={agenda.id}
                className="rounded-2xl border border-line bg-canvas p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={agenda.status} />
                      <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                        {agenda.category}
                      </span>
                      <span className="text-xs font-bold text-accent">
                        Pelaksanaan: {formatDateID(agenda.startDate)}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-ink sm:text-lg">
                      {agenda.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      {agenda.location} • {agenda.timeText}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {agenda.status === "PUBLISHED" && (
                      <Link
                        href={`/agenda/${agenda.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:border-primary hover:bg-accent-soft"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Lihat
                      </Link>
                    )}
                    <Link
                      href={`/dashboard/agenda/${agenda.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:border-primary hover:bg-accent-soft"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={deletingId === agenda.id}
                      onClick={() => handleDeleteAgenda(agenda.id, agenda.title)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>

                {agenda.status === "REJECTED" && agenda.reviewNote && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div>
                      <p className="font-bold">Catatan Revisi dari Admin:</p>
                      <p className="mt-0.5 leading-relaxed">
                        {agenda.reviewNote}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="py-10 text-center text-sm text-ink-muted">
              Belum ada agenda yang diajukan.{" "}
              <Link
                href="/dashboard/agenda/baru"
                className="font-bold text-accent hover:underline"
              >
                Ajukan agenda kegiatan
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
