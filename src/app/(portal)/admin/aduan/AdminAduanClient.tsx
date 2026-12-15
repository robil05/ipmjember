"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageSquareHeart,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AduanMessageRecord, AduanThreadRecord } from "@/db/schema";
import {
  ADUAN_CATEGORIES,
  ADUAN_STATUS_META,
  type AduanStatus,
} from "@/lib/constants";
import { formatDateTimeID, formatShortDateID } from "@/lib/utils";

export interface EnrichedAduanThread extends AduanThreadRecord {
  messageCount: number;
  lastMessagePreview: string;
  lastMessageAt: Date | string;
}

interface AduanCounts {
  total: number;
  baru: number;
  ditanggapi: number;
  selesai: number;
}

interface AdminAduanClientProps {
  initialThreads: EnrichedAduanThread[];
  initialCounts: AduanCounts;
}

const STATUS_PRIORITY: Record<AduanStatus, number> = {
  BARU: 0,
  DITANGGAPI: 1,
  SELESAI: 2,
};

function computeCounts(list: EnrichedAduanThread[]): AduanCounts {
  return {
    total: list.length,
    baru: list.filter((t) => t.status === "BARU").length,
    ditanggapi: list.filter((t) => t.status === "DITANGGAPI").length,
    selesai: list.filter((t) => t.status === "SELESAI").length,
  };
}

function sortThreads(list: EnrichedAduanThread[]): EnrichedAduanThread[] {
  return [...list].sort((a, b) => {
    const pa = STATUS_PRIORITY[a.status] ?? 9;
    const pb = STATUS_PRIORITY[b.status] ?? 9;
    if (pa !== pb) return pa - pb;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function AdminAduanClient({
  initialThreads,
  initialCounts,
}: AdminAduanClientProps) {
  const router = useRouter();
  const [threads, setThreads] = useState<EnrichedAduanThread[]>(initialThreads);
  const [counts, setCounts] = useState<AduanCounts>(initialCounts);
  const [statusFilter, setStatusFilter] = useState<"ALL" | AduanStatus>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshingList, setRefreshingList] = useState(false);

  // Active thread & chat pane
  const [selectedThread, setSelectedThread] =
    useState<AduanThreadRecord | null>(null);
  const [messages, setMessages] = useState<AduanMessageRecord[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);

  // Reply & status controls
  const [senderLabel, setSenderLabel] = useState("Tim Advokasi PD IPM");
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] =
    useState<AduanThreadRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const prevMsgCountRef = useRef(0);

  useEffect(() => {
    if (messages.length > prevMsgCountRef.current) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
    prevMsgCountRef.current = messages.length;
  }, [messages.length]);

  useEffect(() => {
    if (!deleteTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !deleting) {
        setDeleteTarget(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [deleteTarget, deleting]);

  const refreshThreads = useCallback(async () => {
    setRefreshingList(true);
    try {
      const res = await fetch("/api/admin/aduan", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (res.ok && Array.isArray(json?.threads)) {
        setThreads(json.threads);
        setCounts(json.counts || computeCounts(json.threads));
      }
    } catch {
      // Ignore silent refresh error
    } finally {
      setRefreshingList(false);
    }
  }, []);

  const loadThreadDetail = useCallback(
    async (threadId: string, options?: { silent?: boolean }) => {
      if (!options?.silent) {
        setLoadingChat(true);
        setFeedback(null);
      }
      try {
        const res = await fetch(`/api/admin/aduan/${threadId}`, {
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          if (!options?.silent) {
            setFeedback({
              type: "error",
              text: json?.error || "Gagal memuat detail tiket aduan.",
            });
          }
          return;
        }
        setSelectedThread(json.thread);
        setMessages(json.messages || []);
      } catch {
        if (!options?.silent) {
          setFeedback({
            type: "error",
            text: "Terjadi kesalahan jaringan saat memuat ruang chat.",
          });
        }
      } finally {
        setLoadingChat(false);
      }
    },
    []
  );

  // Silent 12s polling while viewing a ticket & tab visible
  useEffect(() => {
    if (!selectedThread?.id) return;
    const activeId = selectedThread.id;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadThreadDetail(activeId, { silent: true });
        void refreshThreads();
      }
    }, 12000);
    return () => window.clearInterval(timer);
  }, [selectedThread?.id, loadThreadDetail, refreshThreads]);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (categoryFilter !== "Semua" && t.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${t.ticketCode} ${t.subject} ${t.alias} ${t.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [threads, statusFilter, categoryFilter, searchQuery]);

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  async function handleStatusChange(nextStatus: AduanStatus) {
    if (!selectedThread || updatingStatus) return;
    setUpdatingStatus(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/aduan/${selectedThread.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json?.error || "Gagal mengubah status tiket.",
        });
        return;
      }

      setSelectedThread(json.thread);
      setThreads((prev) => {
        const nextList = sortThreads(
          prev.map((t) =>
            t.id === selectedThread.id
              ? {
                  ...t,
                  status: nextStatus,
                  updatedAt: json.thread.updatedAt,
                }
              : t
          )
        );
        setCounts(computeCounts(nextList));
        return nextList;
      });
      setFeedback({
        type: "success",
        text: `Status tiket ${selectedThread.ticketCode} diperbarui ke ${ADUAN_STATUS_META[nextStatus].adminLabel}.`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan saat mengubah status.",
      });
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedThread || sendingReply) return;
    const trimmed = replyBody.trim();
    if (!trimmed) {
      setFeedback({
        type: "error",
        text: "Tulis balasan terlebih dahulu sebelum mengirim.",
      });
      return;
    }

    setSendingReply(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/aduan/${selectedThread.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: trimmed,
          senderLabel: senderLabel.trim() || "Tim Advokasi PD IPM",
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json?.error || "Gagal mengirim balasan.",
        });
        return;
      }

      setReplyBody("");
      setMessages((prev) => [...prev, json.message]);
      setSelectedThread(json.thread);
      const preview = trimmed.replace(/\s+/g, " ").slice(0, 110);
      setThreads((prev) => {
        const nextList = sortThreads(
          prev.map((t) =>
            t.id === selectedThread.id
              ? {
                  ...t,
                  status: "DITANGGAPI",
                  updatedAt: json.thread.updatedAt,
                  messageCount: t.messageCount + 1,
                  lastMessagePreview: preview,
                  lastMessageAt: json.message.createdAt,
                }
              : t
          )
        );
        setCounts(computeCounts(nextList));
        return nextList;
      });
      setFeedback({
        type: "success",
        text: "Balasan terkirim ke ruang chat pelajar.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat mengirim balasan.",
      });
    } finally {
      setSendingReply(false);
    }
  }

  async function confirmDeleteThread() {
    if (!deleteTarget || deleting) return;
    const target = deleteTarget;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/aduan/${target.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setDeleteTarget(null);
        setFeedback({
          type: "error",
          text: json?.error || "Gagal menghapus tiket aduan.",
        });
        return;
      }

      setDeleteTarget(null);
      if (selectedThread?.id === target.id) {
        setSelectedThread(null);
        setMessages([]);
      }
      setThreads((prev) => {
        const nextList = prev.filter((t) => t.id !== target.id);
        setCounts(computeCounts(nextList));
        return nextList;
      });
      setFeedback({
        type: "success",
        text: `Tiket ${target.ticketCode} berhasil dihapus permanen.`,
      });
      router.refresh();
    } catch {
      setDeleteTarget(null);
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menghapus tiket.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            <MessageSquareHeart className="h-7 w-7 text-accent" />
            Pojok Aduan Pelajar (Privat)
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Balas curhat &amp; pengaduan anonim dari pelajar secara langsung
            melalui Kode Tiket Rahasia.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshThreads()}
          disabled={refreshingList}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-ink transition hover:border-primary hover:bg-accent-soft disabled:opacity-60 sm:w-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-accent ${
              refreshingList ? "animate-spin" : ""
            }`}
          />
          Muat Ulang Daftar
        </button>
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
            <span className="min-w-0 break-words">{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="shrink-0 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Ticket List */}
        <div
          className={`min-w-0 space-y-4 lg:col-span-5 ${
            selectedThread ? "hidden lg:block" : "block"
          }`}
        >
          <div className="space-y-3 rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: "ALL", label: `Semua (${counts.total})` },
                  { key: "BARU", label: `Baru (${counts.baru})` },
                  {
                    key: "DITANGGAPI",
                    label: `Ditanggapi (${counts.ditanggapi})`,
                  },
                  { key: "SELESAI", label: `Selesai (${counts.selesai})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`min-h-[32px] rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    statusFilter === tab.key
                      ? "bg-[#111827] text-primary"
                      : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode tiket, judul, atau alias..."
                  className="w-full rounded-xl border border-line-strong bg-canvas py-2 pr-3 pl-9 text-xs text-ink outline-none focus:border-accent focus:bg-white"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter kategori aduan"
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs font-medium text-ink outline-none focus:border-accent"
              >
                <option value="Semua">Semua Kategori</option>
                {ADUAN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="max-h-[65dvh] space-y-2.5 overflow-y-auto pr-0.5">
            {filteredThreads.length > 0 ? (
              filteredThreads.map((t) => {
                const isSelected = selectedThread?.id === t.id;
                const statusMeta = ADUAN_STATUS_META[t.status];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void loadThreadDetail(t.id)}
                    className={`block w-full min-w-0 rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-amber-400 bg-accent-soft shadow-xs"
                        : "border-line bg-white hover:border-amber-300"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-primary-soft px-2 py-0.5 font-mono text-[11px] font-extrabold text-accent-hover">
                        {t.ticketCode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.adminLabel}
                      </span>
                    </div>

                    <h2 className="mt-2 break-words text-sm font-extrabold text-[#111827]">
                      {t.subject}
                    </h2>

                    {t.lastMessagePreview && (
                      <p className="mt-1 line-clamp-2 break-words text-xs text-ink-muted">
                        {t.lastMessagePreview}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                      <span className="truncate font-medium">
                        {t.alias} • {t.category}
                      </span>
                      <span className="shrink-0">
                        {t.messageCount} pesan •{" "}
                        {formatShortDateID(t.updatedAt)}
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="rounded-2xl border border-line bg-white p-8 text-center text-xs text-ink-muted">
                Tidak ada tiket aduan yang cocok dengan filter ini.
              </div>
            )}
          </div>
        </div>

        {/* Right: Chat Detail & Reply */}
        <div
          className={`min-w-0 lg:col-span-7 ${
            selectedThread ? "block" : "hidden lg:block"
          }`}
        >
          {loadingChat ? (
            <div className="flex min-h-[380px] items-center justify-center gap-2 rounded-3xl border border-line bg-white p-8 text-sm font-medium text-ink-muted">
              <Loader2 className="h-5 w-5 animate-spin text-accent" />
              Memuat ruang chat...
            </div>
          ) : selectedThread ? (
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-xs">
              {/* Chat Header */}
              <div className="border-b border-line bg-canvas-warm p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedThread(null);
                      setMessages([]);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink lg:hidden"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Daftar Tiket
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(selectedThread.ticketCode)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-primary-soft px-3 py-1.5 font-mono text-xs font-extrabold text-accent-hover"
                    >
                      {copiedCode ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {selectedThread.ticketCode}
                    </button>

                    <select
                      value={selectedThread.status}
                      disabled={updatingStatus}
                      onChange={(e) =>
                        void handleStatusChange(e.target.value as AduanStatus)
                      }
                      aria-label="Ubah status tiket"
                      className="rounded-xl border border-line-strong bg-white px-3 py-1.5 text-xs font-bold text-ink outline-none focus:border-accent"
                    >
                      <option value="BARU">Baru</option>
                      <option value="DITANGGAPI">Ditanggapi</option>
                      <option value="SELESAI">Selesai</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(selectedThread)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>

                <h2 className="mt-3 break-words text-lg font-extrabold text-[#111827]">
                  {selectedThread.subject}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Pengirim: <strong className="text-ink">{selectedThread.alias}</strong> •{" "}
                  {selectedThread.category} • Masuk{" "}
                  {formatDateTimeID(selectedThread.createdAt)}
                </p>
              </div>

              {/* Messages */}
              <div className="max-h-[48dvh] space-y-3 overflow-y-auto bg-canvas/70 p-4 sm:p-5">
                {messages.map((msg) => {
                  const isAdmin = msg.senderType === "ADMIN";
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`min-w-0 max-w-[90%] rounded-2xl px-4 py-3 shadow-2xs sm:max-w-[80%] ${
                          isAdmin
                            ? "rounded-br-sm bg-[#111827] text-white"
                            : "rounded-bl-sm border border-amber-200/80 bg-white text-ink"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-bold">
                          {isAdmin && (
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
                          )}
                          <span
                            className={isAdmin ? "text-primary" : "text-accent-hover"}
                          >
                            {msg.senderLabel}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">
                          {msg.body}
                        </p>
                        <p
                          className={`mt-1.5 text-[10px] ${
                            isAdmin ? "text-zinc-400" : "text-ink-muted"
                          }`}
                        >
                          {formatDateTimeID(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Admin Reply Box */}
              <form
                onSubmit={handleSendReply}
                className="space-y-3 border-t border-line bg-white p-4 sm:p-5"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink">
                      Nama Pengirim (Ditampilkan ke Pelajar)
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={senderLabel}
                      onChange={(e) => setSenderLabel(e.target.value)}
                      placeholder="Tim Advokasi PD IPM"
                      className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-accent focus:bg-white"
                    />
                  </div>
                  <div className="flex items-end justify-end text-[11px] text-ink-muted">
                    {replyBody.trim().length} / 2000 karakter
                  </div>
                </div>

                <textarea
                  rows={3}
                  maxLength={2000}
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Tulis balasan empatik dan solutif untuk pelajar..."
                  className="w-full rounded-2xl border border-line-strong bg-canvas p-3.5 text-sm leading-relaxed text-ink outline-none focus:border-accent focus:bg-white"
                />

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] text-ink-muted">
                    Mengirim balasan otomatis mengubah status tiket menjadi{" "}
                    <strong className="text-ink">Ditanggapi</strong>.
                  </p>
                  <button
                    type="submit"
                    disabled={sendingReply}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-extrabold text-[#111827] transition hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
                  >
                    {sendingReply ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {sendingReply ? "Mengirim..." : "Kirim Balasan"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white p-8 text-center">
              <MessageSquareHeart className="h-10 w-10 text-amber-400" />
              <p className="mt-3 text-base font-bold text-[#111827]">
                Pilih Tiket Aduan di Sebelah Kiri
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
                Klik salah satu tiket untuk membaca isi pesan lengkap, mengirim
                balasan, atau memperbarui status penanganannya.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Thread Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Hapus Tiket Aduan"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-ink">
              Hapus Tiket Aduan?
            </h3>
            <p className="mt-2 break-words text-sm leading-relaxed text-ink-muted">
              Tiket{" "}
              <strong className="font-mono text-ink">
                {deleteTarget.ticketCode}
              </strong>{" "}
              (&ldquo;{deleteTarget.subject}&rdquo;) beserta seluruh isi
              percakapannya akan dihapus permanen.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:bg-canvas disabled:opacity-50 sm:w-auto"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteThread}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60 sm:w-auto"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {deleting ? "Menghapus..." : "Ya, Hapus Permanen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
