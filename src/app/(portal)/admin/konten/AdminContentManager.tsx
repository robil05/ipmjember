"use client";

import {
  CheckCircle2,
  ExternalLink,
  Pencil,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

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

  const filtered = combined.filter((item) => {
    if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    return true;
  });

  async function handleQuickReview(
    kind: "article" | "agenda",
    id: string,
    action: "APPROVE" | "REJECT"
  ) {
    let reviewNote: string | undefined;
    if (action === "REJECT") {
      const promptResult = window.prompt(
        "Masukkan catatan revisi untuk penulis (minimal 5 karakter):"
      );
      if (!promptResult || promptResult.trim().length < 5) return;
      reviewNote = promptResult.trim();
    }

    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityType: kind, id, action, reviewNote }),
      });
      if (res.ok) {
        const nextStatus: ContentStatus =
          action === "APPROVE" ? "PUBLISHED" : "REJECTED";
        if (kind === "article") {
          setArticlesList((prev) =>
            prev.map((a) =>
              a.id === id
                ? {
                    ...a,
                    status: nextStatus,
                    featured: action === "REJECT" ? false : a.featured,
                  }
                : a
            )
          );
        } else {
          setAgendasList((prev) =>
            prev.map((ag) => (ag.id === id ? { ...ag, status: nextStatus } : ag))
          );
        }
        setFeedback(
          action === "APPROVE"
            ? "Konten disetujui dan tayang."
            : "Konten dikembalikan untuk revisi."
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFeatured(id: string, currentFeatured: boolean) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !currentFeatured }),
      });
      if (res.ok) {
        setArticlesList((prev) =>
          prev.map((a) =>
            a.id === id ? { ...a, featured: !currentFeatured } : a
          )
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(
    kind: "article" | "agenda",
    id: string,
    title: string
  ) {
    if (!confirm(`Hapus permanen "${title}"?`)) return;
    setBusyId(id);
    try {
      const endpoint =
        kind === "article" ? `/api/articles/${id}` : `/api/agendas/${id}`;
      const res = await fetch(endpoint, { method: "DELETE" });
      if (res.ok) {
        if (kind === "article") {
          setArticlesList((prev) => prev.filter((a) => a.id !== id));
        } else {
          setAgendasList((prev) => prev.filter((ag) => ag.id !== id));
        }
        setFeedback("Konten berhasil dihapus.");
        router.refresh();
      }
    } finally {
      setBusyId(null);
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
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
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
                    <StatusBadge status={item.status} />
                    <span className="text-xs text-ink-muted">
                      {item.category} • {item.authorName || "Anonim"} •{" "}
                      {formatDateID(item.updatedAt)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-ink sm:text-base">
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
                      onClick={() =>
                        handleQuickReview(item.kind, item.id, "APPROVE")
                      }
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
                      onClick={() =>
                        handleQuickReview(item.kind, item.id, "REJECT")
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Revisi
                    </button>
                  )}

                  {item.status === "PUBLISHED" && (
                    <Link
                      href={publicHref}
                      className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:bg-accent-soft"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}

                  <Link
                    href={editHref}
                    className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:bg-accent-soft"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleDelete(item.kind, item.id, item.title)}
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
    </div>
  );
}
