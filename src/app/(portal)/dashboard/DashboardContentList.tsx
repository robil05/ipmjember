"use client";

import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  ExternalLink,
  Feather,
  Loader2,
  Newspaper,
  Pencil,
  PenSquare,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isScheduled } from "@/lib/publication";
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

type DeleteTarget = {
  kind: "article" | "agenda";
  id: string;
  title: string;
} | null;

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
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!deleteTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !deleting) {
        setDeleteTarget(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [deleteTarget, deleting]);

  const beritaItems = articlesList.filter((a) => a.type === "BERITA");
  const opiniItems = articlesList.filter((a) => a.type === "OPINI");

  const allItems = [...articlesList, ...agendasList];
  const totalCount = allItems.length;
  const pendingCount = allItems.filter((i) => i.status === "PENDING").length;
  const publishedCount = allItems.filter(
    (i) => i.status === "PUBLISHED" && !isScheduled(i)
  ).length;
  const rejectedCount = allItems.filter((i) => i.status === "REJECTED").length;

  async function confirmDelete() {
    if (!deleteTarget) return;
    setActionError(null);
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.kind === "article"
          ? `/api/articles/${deleteTarget.id}`
          : `/api/agendas/${deleteTarget.id}`;
      const res = await fetch(endpoint, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(json.error || "Gagal menghapus konten.");
        setDeleteTarget(null);
        return;
      }

      if (deleteTarget.kind === "article") {
        setArticlesList((prev) =>
          prev.filter((item) => item.id !== deleteTarget.id)
        );
      } else {
        setAgendasList((prev) =>
          prev.filter((item) => item.id !== deleteTarget.id)
        );
      }
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setActionError("Terjadi kesalahan jaringan saat menghapus konten.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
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

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <Link
            href="/dashboard/tulis"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover sm:w-auto"
          >
            <PenSquare className="h-4 w-4" />
            Tulis Berita / Opini
          </Link>
          <Link
            href="/dashboard/agenda/baru"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dark px-4 py-2.5 text-sm font-bold text-white transition hover:bg-dark-hover sm:w-auto"
          >
            <CalendarPlus className="h-4 w-4 text-primary" />
            Ajukan Agenda
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold text-ink-muted">Total Kiriman</p>
          <p className="mt-1 text-2xl font-extrabold text-accent">
            {totalCount}
          </p>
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

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            {actionError}
          </span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-red-700 hover:text-ink"
            aria-label="Tutup pesan error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="rounded-3xl border border-line bg-white p-4 sm:p-6">
        <div className="flex flex-wrap gap-2 border-b border-line pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("BERITA")}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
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
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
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
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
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
                  className="rounded-2xl border border-line bg-canvas p-4 sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.status} publishedAt={item.publishedAt} />
                        <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                          {item.category}
                        </span>
                        <span className="text-xs text-ink-muted">
                          Diperbarui {formatDateID(item.updatedAt)}
                          {item.status === "PUBLISHED" && !isScheduled(item) && " · "+item.views.toLocaleString("id-ID")+" tayangan"}
                        </span>
                      </div>
                      <h3 className="mt-2.5 break-words text-base font-bold text-ink sm:text-lg">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 break-words text-sm text-ink-muted">
                        {item.excerpt}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {item.status === "PUBLISHED" && !isScheduled(item) && (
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
                        onClick={() =>
                          setDeleteTarget({
                            kind: "article",
                            id: item.id,
                            title: item.title,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>

                  {item.status === "REJECTED" && item.reviewNote && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div className="min-w-0">
                        <p className="font-bold">Catatan Revisi dari Admin:</p>
                        <p className="mt-0.5 break-words leading-relaxed">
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
                className="rounded-2xl border border-line bg-canvas p-4 sm:p-5"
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
                    <h3 className="mt-2.5 break-words text-base font-bold text-ink sm:text-lg">
                      {agenda.title}
                    </h3>
                    <p className="mt-1 break-words text-xs text-ink-muted">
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
                      onClick={() =>
                        setDeleteTarget({
                          kind: "agenda",
                          id: agenda.id,
                          title: agenda.title,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>

                {agenda.status === "REJECTED" && agenda.reviewNote && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div className="min-w-0">
                      <p className="font-bold">Catatan Revisi dari Admin:</p>
                      <p className="mt-0.5 break-words leading-relaxed">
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

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark/55 p-4 backdrop-blur-xs"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-ink">
                  Hapus {deleteTarget.kind === "article" ? "Tulisan" : "Agenda"}?
                </h2>
                <p className="mt-1 break-words text-xs leading-relaxed text-ink-muted">
                  Konten{" "}
                  <strong className="text-ink">&ldquo;{deleteTarget.title}&rdquo;</strong>{" "}
                  akan dihapus permanen dan tidak bisa dikembalikan.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:bg-canvas disabled:opacity-60 sm:w-auto"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60 sm:w-auto"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
