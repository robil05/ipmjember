"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Pencil,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isScheduled } from "@/lib/publication";
import { StatusBadge } from "@/components/StatusBadge";
import type { ContentStatus } from "@/lib/constants";
import { formatDateID } from "@/lib/utils";

interface ArticleRow {
  id: string;
  type: "BERITA" | "OPINI";
  title: string;
  slug: string;
  category: string;
  status: ContentStatus;
  featured: boolean;
  publishedAt: Date|null;
  updatedAt: Date | number | string;
  authorName: string | null;
}

interface AgendaRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: ContentStatus;
  startDate: Date | number | string;
  updatedAt: Date | number | string;
  authorName: string | null;
}

interface AdminContentManagerProps {
  initialArticles: ArticleRow[];
  initialAgendas: AgendaRow[];
}

type RejectModalTarget = {
  kind: "article" | "agenda";
  id: string;
  title: string;
} | null;

type DeleteModalTarget = {
  kind: "article" | "agenda";
  id: string;
  title: string;
} | null;

export function AdminContentManager({
  initialArticles,
  initialAgendas,
}: AdminContentManagerProps) {
  const router = useRouter();
  const [articlesList, setArticlesList] = useState(initialArticles);
  const [agendasList, setAgendasList] = useState(initialAgendas);
  const [typeFilter, setTypeFilter] = useState<
    "ALL" | "BERITA" | "OPINI" | "AGENDA"
  >("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ContentStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [rejectTarget, setRejectTarget] = useState<RejectModalTarget>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [rejectSubmitting, setRejectSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DeleteModalTarget>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  useEffect(() => {
    const modalOpen = Boolean(rejectTarget || deleteTarget);
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !rejectSubmitting && !deleteSubmitting) {
        setRejectTarget(null);
        setDeleteTarget(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [rejectTarget, deleteTarget, rejectSubmitting, deleteSubmitting]);

  type UnifiedItem =
    | (ArticleRow & { kind: "article" })
    | (AgendaRow & { kind: "agenda"; type: "AGENDA"; featured: false });

  const combined: UnifiedItem[] = [
    ...articlesList.map((a) => ({ ...a, kind: "article" as const })),
    ...agendasList.map((ag) => ({
      ...ag,
      kind: "agenda" as const,
      type: "AGENDA" as const,
      featured: false as const,
    })),
  ].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const q = searchQuery.trim().toLowerCase();
  const filtered = combined.filter((item) => {
    if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    if (q) {
      const hay = `${item.title} ${item.category} ${item.authorName || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  async function handleApprove(kind: "article" | "agenda", id: string) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityType: kind, id, action: "APPROVE" }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal menayangkan konten.",
        });
        return;
      }

      if (kind === "article") {
        setArticlesList((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: "PUBLISHED" } : a))
        );
      } else {
        setAgendasList((prev) =>
          prev.map((ag) => (ag.id === id ? { ...ag, status: "PUBLISHED" } : ag))
        );
      }
      setFeedback({ type: "success", text: "Konten disetujui dan tayang." });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menayangkan konten.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function submitRejectModal(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectNote.trim().length < 5) {
      setRejectError("Catatan revisi minimal 5 karakter.");
      return;
    }

    setRejectError(null);
    setRejectSubmitting(true);
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: rejectTarget.kind,
          id: rejectTarget.id,
          action: "REJECT",
          reviewNote: rejectNote.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRejectError(json.error || "Gagal mengembalikan konten.");
        setRejectSubmitting(false);
        return;
      }

      if (rejectTarget.kind === "article") {
        setArticlesList((prev) =>
          prev.map((a) =>
            a.id === rejectTarget.id
              ? { ...a, status: "REJECTED", featured: false }
              : a
          )
        );
      } else {
        setAgendasList((prev) =>
          prev.map((ag) =>
            ag.id === rejectTarget.id ? { ...ag, status: "REJECTED" } : ag
          )
        );
      }

      setRejectTarget(null);
      setRejectNote("");
      setFeedback({
        type: "success",
        text: "Konten dikembalikan ke user dengan catatan revisi.",
      });
      router.refresh();
    } catch {
      setRejectError("Terjadi kesalahan jaringan saat memproses revisi.");
    } finally {
      setRejectSubmitting(false);
    }
  }

  async function handleToggleFeatured(id: string, currentFeatured: boolean) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !currentFeatured }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal mengubah status sorotan.",
        });
        return;
      }
      setArticlesList((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, featured: !currentFeatured } : a
        )
      );
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat mengubah sorotan.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDeleteModal() {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    setFeedback(null);
    try {
      const endpoint =
        deleteTarget.kind === "article"
          ? `/api/articles/${deleteTarget.id}`
          : `/api/agendas/${deleteTarget.id}`;
      const res = await fetch(endpoint, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal menghapus konten.",
        });
        setDeleteTarget(null);
        return;
      }

      if (deleteTarget.kind === "article") {
        setArticlesList((prev) =>
          prev.filter((a) => a.id !== deleteTarget.id)
        );
      } else {
        setAgendasList((prev) =>
          prev.filter((ag) => ag.id !== deleteTarget.id)
        );
      }
      setDeleteTarget(null);
      setFeedback({ type: "success", text: "Konten berhasil dihapus." });
      router.refresh();
    } catch {
      setDeleteTarget(null);
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menghapus konten.",
      });
    } finally {
      setDeleteSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Kelola Semua Konten
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Daftar seluruh Berita, Opini Pelajar, dan Agenda Kegiatan di semua
          status publikasi.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            )}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="hover:text-ink"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="space-y-3 rounded-2xl border border-line bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, kategori, atau penulis..."
            className="w-full rounded-xl border border-line-strong bg-canvas py-2 pr-4 pl-10 text-sm text-ink outline-none focus:border-accent focus:bg-white"
          />
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "BERITA", "OPINI", "AGENDA"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  typeFilter === t
                    ? "bg-primary text-ink"
                    : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
                }`}
              >
                {t === "ALL" ? "Semua Jenis" : t}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              ["ALL", "PENDING", "PUBLISHED", "DRAFT", "REJECTED"] as const
            ).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  statusFilter === s
                    ? "bg-dark text-white"
                    : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
                }`}
              >
                {s === "ALL" ? "Semua Status" : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length > 0 ? (
          filtered.map((item) => {
            const editHref =
              item.kind === "article"
                ? `/dashboard/tulis/${item.id}`
                : `/dashboard/agenda/${item.id}`;
            const publicHref =
              item.type === "BERITA"
                ? `/berita/${item.slug}`
                : item.type === "OPINI"
                  ? `/opini/${item.slug}`
                  : `/agenda/${item.slug}`;

            return (
              <div
                key={`${item.kind}-${item.id}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-canvas px-2 py-0.5 text-[11px] font-extrabold text-ink">
                      {item.type}
                    </span>
                    <StatusBadge status={item.status} publishedAt={item.kind==="article"?item.publishedAt:null} />
                    <span className="text-xs text-ink-muted">
                      {item.category} • {item.authorName || "Anonim"} •{" "}
                      {formatDateID(item.updatedAt)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 break-words text-sm font-bold text-ink sm:text-base">
                    {item.title}
                  </h3>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {item.type === "BERITA" && item.status === "PUBLISHED" && (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() =>
                        handleToggleFeatured(item.id, item.featured)
                      }
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                        item.featured
                          ? "border-amber-300 bg-primary-soft text-ink"
                          : "border-line bg-white text-ink-muted hover:text-ink"
                      }`}
                      title="Tandai Sorotan Utama"
                    >
                      <Star className="h-3.5 w-3.5 text-accent" />
                      {item.featured ? "Sorotan" : "Jadikan Sorotan"}
                    </button>
                  )}

                  {item.status !== "PUBLISHED" && (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleApprove(item.kind, item.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-ink hover:bg-primary-hover disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Tayangkan
                    </button>
                  )}

                  {item.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => {
                        setRejectTarget({
                          kind: item.kind,
                          id: item.id,
                          title: item.title,
                        });
                        setRejectNote("");
                        setRejectError(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Revisi
                    </button>
                  )}

                  {item.status === "PUBLISHED" && !isScheduled(item) && (
                    <Link
                      href={publicHref}
                      title="Lihat halaman publik"
                      className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:bg-accent-soft"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}

                  <Link
                    href={editHref}
                    title="Edit konten"
                    className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:bg-accent-soft"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() =>
                      setDeleteTarget({
                        kind: item.kind,
                        id: item.id,
                        title: item.title,
                      })
                    }
                    title="Hapus konten"
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-line bg-white p-10 text-center text-sm text-ink-muted">
            Tidak ada konten yang sesuai filter.
          </div>
        )}
      </div>

      {/* Reject Revision Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark/55 p-4 backdrop-blur-xs"
          onClick={() => !rejectSubmitting && setRejectTarget(null)}
        >
          <form
            onSubmit={submitRejectModal}
            className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wider text-accent uppercase">
                  Kembalikan untuk Revisi
                </p>
                <h2 className="mt-1 break-words text-base font-extrabold text-ink">
                  {rejectTarget.title}
                </h2>
              </div>
              <button
                type="button"
                disabled={rejectSubmitting}
                onClick={() => setRejectTarget(null)}
                className="rounded-lg p-1 text-ink-muted hover:bg-canvas"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-bold text-ink">
                Catatan Revisi untuk Penulis (minimal 5 karakter) *
              </label>
              <textarea
                rows={4}
                required
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="Tuliskan poin perbaikan agar penulis bisa langsung merevisi..."
                className="w-full rounded-xl border border-line-strong p-3 text-sm text-ink outline-none focus:border-accent"
              />
              {rejectError && (
                <p className="mt-1.5 text-xs font-semibold text-red-600">
                  {rejectError}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={rejectSubmitting}
                onClick={() => setRejectTarget(null)}
                className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:bg-canvas disabled:opacity-60 sm:w-auto"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={rejectSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60 sm:w-auto"
              >
                {rejectSubmitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" />
                )}
                Kirim Catatan Revisi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark/55 p-4 backdrop-blur-xs"
          onClick={() => !deleteSubmitting && setDeleteTarget(null)}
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
                  Hapus Permanen Konten?
                </h2>
                <p className="mt-1 break-words text-xs leading-relaxed text-ink-muted">
                  Konten{" "}
                  <strong className="text-ink">&ldquo;{deleteTarget.title}&rdquo;</strong>{" "}
                  akan dihapus permanen dari database.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={() => setDeleteTarget(null)}
                className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:bg-canvas disabled:opacity-60 sm:w-auto"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={confirmDeleteModal}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60 sm:w-auto"
              >
                {deleteSubmitting && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
