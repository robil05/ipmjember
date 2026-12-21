"use client";

import { PortalImage } from "@/components/PortalImage";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Eye,
  Feather,
  Loader2,
  MapPin,
  Newspaper,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RichContent } from "@/components/RichContent";
import { formatDateID } from "@/lib/utils";

export interface PendingArticleItem {
  id: string;
  type: "BERITA" | "OPINI";
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  category: string;
  createdAt: Date | number | string;
  updatedAt: Date | number | string;
  authorName: string | null;
  authorJabatan: string | null;
  authorEmail: string | null;
}

export interface PendingAgendaItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string | null;
  startDate: Date | number | string;
  endDate: Date | number | string | null;
  timeText: string;
  location: string;
  organizer: string;
  category: string;
  registrationUrl: string | null;
  contactPerson: string | null;
  createdAt: Date | number | string;
  updatedAt: Date | number | string;
  authorName: string | null;
  authorJabatan: string | null;
  authorEmail: string | null;
}

interface ApprovalQueueClientProps {
  metrics: {
    pendingTotal: number;
    publishedBerita: number;
    publishedOpini: number;
    publishedAgenda: number;
    activeLeaders: number;
  };
  initialPendingArticles: PendingArticleItem[];
  initialPendingAgendas: PendingAgendaItem[];
}

type ModalTarget =
  | { kind: "article"; item: PendingArticleItem }
  | { kind: "agenda"; item: PendingAgendaItem }
  | null;

export function ApprovalQueueClient({
  metrics,
  initialPendingArticles,
  initialPendingAgendas,
}: ApprovalQueueClientProps) {
  const router = useRouter();
  const [articlesList, setArticlesList] = useState(initialPendingArticles);
  const [agendasList, setAgendasList] = useState(initialPendingAgendas);
  const [metricsState, setMetricsState] = useState(metrics);
  const [selected, setSelected] = useState<ModalTarget>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const pendingTotal = articlesList.length + agendasList.length;

  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        setSelected(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selected, submitting]);

  function openPreview(target: ModalTarget) {
    setSelected(target);
    setReviewNote("");
    setModalError(null);
  }

  async function handleReviewAction(
    entityType: "article" | "agenda",
    id: string,
    action: "APPROVE" | "REJECT",
    noteText?: string,
    articleType?: "BERITA" | "OPINI"
  ) {
    setModalError(null);
    if (action === "REJECT" && (!noteText || noteText.trim().length < 5)) {
      setModalError(
        "Tuliskan catatan revisi minimal 5 karakter sebelum mengembalikan ke penulis."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType,
          id,
          action,
          reviewNote: noteText?.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.error || "Gagal memproses persetujuan.";
        if (selected) {
          setModalError(msg);
        } else {
          setFeedback({ type: "error", text: msg });
        }
        setSubmitting(false);
        return;
      }

      if (entityType === "article") {
        const matched = articlesList.find((item) => item.id === id);
        const resolvedArticleType = articleType ?? matched?.type;
        setArticlesList((prev) => prev.filter((item) => item.id !== id));
        if (action === "APPROVE") {
          setMetricsState((prev) => ({
            ...prev,
            publishedBerita:
              resolvedArticleType === "BERITA"
                ? prev.publishedBerita + 1
                : prev.publishedBerita,
            publishedOpini:
              resolvedArticleType === "OPINI"
                ? prev.publishedOpini + 1
                : prev.publishedOpini,
          }));
        }
      } else {
        setAgendasList((prev) => prev.filter((item) => item.id !== id));
        if (action === "APPROVE") {
          setMetricsState((prev) => ({
            ...prev,
            publishedAgenda: prev.publishedAgenda + 1,
          }));
        }
      }

      setFeedback({
        type: "success",
        text:
          action === "APPROVE"
            ? "Konten disetujui dan langsung tayang di website publik."
            : "Konten dikembalikan ke user dengan catatan revisi.",
      });
      setSelected(null);
      setReviewNote("");
      router.refresh();
    } catch {
      const errMsg = "Terjadi kesalahan jaringan saat memproses tinjauan.";
      if (selected) {
        setModalError(errMsg);
      } else {
        setFeedback({ type: "error", text: errMsg });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Panel Admin &amp; Antrean Persetujuan
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Tinjau kiriman Berita, Opini Pelajar, dan Agenda dari User sebelum
            ditayangkan ke publik.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/pengguna"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-ink hover:border-primary hover:bg-accent-soft"
          >
            <Users className="h-4 w-4 text-accent" />
            Kelola Pengguna
          </Link>
          <Link
            href="/admin/dokumen"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-ink hover:border-primary hover:bg-accent-soft"
          >
            Kelola Dokumen
          </Link>
          <Link
            href="/admin/aduan"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-ink hover:border-primary hover:bg-accent-soft"
          >
            Pojok Aduan
          </Link>
          <Link
            href="/admin/konten"
            className="inline-flex items-center gap-1.5 rounded-xl bg-dark px-4 py-2 text-xs font-bold text-white hover:bg-dark-hover"
          >
            Semua Konten
          </Link>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-amber-300 bg-canvas-warm p-4">
          <p className="text-xs font-semibold text-ink-muted">
            Menunggu Persetujuan
          </p>
          <p className="mt-1 text-2xl font-extrabold text-accent">
            {pendingTotal}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold text-ink-muted">Berita Tayang</p>
          <p className="mt-1 text-2xl font-extrabold text-accent">
            {metricsState.publishedBerita}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold text-ink-muted">Opini Tayang</p>
          <p className="mt-1 text-2xl font-extrabold text-accent">
            {metricsState.publishedOpini}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold text-ink-muted">Agenda Tayang</p>
          <p className="mt-1 text-2xl font-extrabold text-accent">
            {metricsState.publishedAgenda}
          </p>
        </div>
        <div className="col-span-2 rounded-2xl border border-line bg-white p-4 lg:col-span-1">
          <p className="text-xs font-semibold text-ink-muted">
            Pengguna Aktif
          </p>
          <p className="mt-1 text-2xl font-extrabold text-accent">
            {metricsState.activeLeaders}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-sm font-semibold ${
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

      {/* Pending Articles */}
      <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
          <Newspaper className="h-5 w-5 text-accent" />
          Antrean Berita &amp; Opini Pelajar ({articlesList.length})
        </h2>

        {articlesList.length > 0 ? (
          <div className="mt-4 space-y-3">
            {articlesList.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.type === "OPINI"
                          ? "border border-amber-200/80 bg-accent-soft text-accent-hover"
                          : "bg-primary text-ink"
                      }`}
                    >
                      {item.type === "OPINI" ? (
                        <Feather className="h-3 w-3" />
                      ) : (
                        <Newspaper className="h-3 w-3" />
                      )}
                      {item.type}
                    </span>
                    <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                      {item.category}
                    </span>
                    <span className="text-xs text-ink-muted">
                      Oleh <strong className="text-ink">{item.authorName}</strong>{" "}
                      {item.authorJabatan ? `(${item.authorJabatan})` : ""}
                    </span>
                  </div>
                  <h3 className="mt-2 break-words text-base font-bold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 break-words text-xs text-ink-muted">
                    {item.excerpt}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPreview({ kind: "article", item })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-white px-3.5 py-2 text-xs font-bold text-ink hover:border-primary hover:bg-accent-soft"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Tinjau &amp; Putuskan
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      handleReviewAction(
                        "article",
                        item.id,
                        "APPROVE",
                        undefined,
                        item.type
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-ink hover:bg-primary-hover disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Setujui
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            Tidak ada Berita atau Opini Pelajar yang menunggu persetujuan.
          </p>
        )}
      </section>

      {/* Pending Agendas */}
      <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
          <CalendarDays className="h-5 w-5 text-accent" />
          Antrean Agenda Kegiatan ({agendasList.length})
        </h2>

        {agendasList.length > 0 ? (
          <div className="mt-4 space-y-3">
            {agendasList.map((agenda) => (
              <div
                key={agenda.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-amber-200/80 bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-accent-hover">
                      {agenda.category}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      {formatDateID(agenda.startDate)} • {agenda.timeText}
                    </span>
                  </div>
                  <h3 className="mt-2 break-words text-base font-bold text-ink">
                    {agenda.title}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 break-words text-xs text-ink-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>
                      {agenda.location} • Diajukan oleh{" "}
                      <strong className="text-ink">{agenda.authorName}</strong>
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPreview({ kind: "agenda", item: agenda })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-white px-3.5 py-2 text-xs font-bold text-ink hover:border-primary hover:bg-accent-soft"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Tinjau &amp; Putuskan
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      handleReviewAction("agenda", agenda.id, "APPROVE")
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-ink hover:bg-primary-hover disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Setujui
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            Tidak ada Agenda Kegiatan yang menunggu persetujuan.
          </p>
        )}
      </section>

      {/* Preview & Review Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark/55 p-3 backdrop-blur-xs sm:p-4"
          onClick={() => !submitting && setSelected(null)}
        >
          <div
            className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wider text-accent uppercase">
                  Pratinjau &amp; Verifikasi Admin
                </p>
                <h3 className="truncate text-base font-extrabold text-ink">
                  {selected.item.title}
                </h3>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setSelected(null)}
                className="shrink-0 rounded-xl p-2 text-ink-muted hover:bg-canvas disabled:opacity-50"
                aria-label="Tutup modal pratinjau"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {selected.kind === "article" ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 text-xs text-ink-muted">
                    <span className="rounded-full bg-primary px-2.5 py-0.5 font-bold text-ink">
                      {selected.item.type}
                    </span>
                    <span>Kategori: {selected.item.category}</span>
                    <span>•</span>
                    <span>Penulis: {selected.item.authorName}</span>
                  </div>
                  {selected.item.coverImage && (
                    <PortalImage width={1200} height={600} sizes="(min-width: 1200px) 1200px, 100vw"
                      src={selected.item.coverImage}
                      alt={selected.item.title}
                      className="aspect-[16/8] w-full rounded-2xl object-cover"
                    />
                  )}
                  <p className="break-words rounded-xl bg-canvas p-3.5 text-sm italic text-ink-muted">
                    {selected.item.excerpt}
                  </p>
                  <RichContent
                    content={selected.item.content}
                    variant={
                      selected.item.type === "OPINI" ? "opini" : "berita"
                    }
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  {selected.item.coverImage && (
                    <PortalImage width={1200} height={600} sizes="(min-width: 1200px) 1200px, 100vw"
                      src={selected.item.coverImage}
                      alt={selected.item.title}
                      className="aspect-[16/8] w-full rounded-2xl object-cover"
                    />
                  )}
                  <div className="grid gap-3 rounded-2xl bg-canvas p-4 text-sm sm:grid-cols-2">
                    <div>
                      <span className="text-xs font-bold text-ink-muted">
                        Tanggal &amp; Waktu
                      </span>
                      <p className="font-semibold text-ink">
                        {formatDateID(selected.item.startDate)} •{" "}
                        {selected.item.timeText}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-ink-muted">
                        Lokasi
                      </span>
                      <p className="break-words font-semibold text-ink">
                        {selected.item.location}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-ink-muted">
                        Penyelenggara
                      </span>
                      <p className="break-words font-semibold text-ink">
                        {selected.item.organizer}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-ink-muted">
                        Pengaju
                      </span>
                      <p className="font-semibold text-ink">
                        {selected.item.authorName}
                      </p>
                    </div>
                  </div>
                  <RichContent
                    content={selected.item.description}
                    variant="berita"
                  />
                </div>
              )}

              <div className="mt-6 border-t border-line pt-5">
                <label className="mb-1.5 block text-xs font-bold text-ink uppercase">
                  Catatan Admin (Wajib jika meminta revisi / menolak)
                </label>
                <textarea
                  rows={3}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Contoh: Mohon lengkapi tanggal kegiatan atau kutipan narasumber..."
                  className="w-full rounded-xl border border-line-strong p-3 text-sm text-ink outline-none focus:border-accent"
                />
                {modalError && (
                  <p className="mt-2 text-xs font-semibold text-red-600">
                    {modalError}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-line bg-canvas px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-6">
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  handleReviewAction(
                    selected.kind,
                    selected.item.id,
                    "REJECT",
                    reviewNote,
                    selected.kind === "article" ? selected.item.type : undefined
                  )
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
                Minta Revisi
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  handleReviewAction(
                    selected.kind,
                    selected.item.id,
                    "APPROVE",
                    reviewNote,
                    selected.kind === "article" ? selected.item.type : undefined
                  )
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-ink hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Setujui &amp; Tayangkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
