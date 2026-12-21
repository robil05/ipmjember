"use client";

import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  EyeOff,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  MessageCircleHeart,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { AduanMessageRecord, AduanThreadRecord } from "@/db/schema";
import { ADUAN_CATEGORIES, ADUAN_STATUS_META } from "@/lib/constants";
import { formatDateTimeID } from "@/lib/utils";

interface SavedAduanTicket {
  ticketCode: string;
  subject: string;
  category: string;
  alias: string;
  status: "BARU" | "DITANGGAPI" | "SELESAI";
  savedAt: string;
}

const STORAGE_KEY = "pdipm_aduan_tickets_v1";
const STORAGE_EVENT = "pdipm-aduan-storage";
const EMPTY_TICKETS: SavedAduanTicket[] = [];

let cachedRaw: string | null = null;
let cachedTickets: SavedAduanTicket[] = EMPTY_TICKETS;

function getSavedTicketsSnapshot(): SavedAduanTicket[] {
  if (typeof window === "undefined") return EMPTY_TICKETS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedTickets;
    cachedRaw = raw;
    if (!raw) {
      cachedTickets = EMPTY_TICKETS;
      return cachedTickets;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedTickets = EMPTY_TICKETS;
      return cachedTickets;
    }
    cachedTickets = parsed.filter(
      (item): item is SavedAduanTicket =>
        Boolean(item) &&
        typeof item.ticketCode === "string" &&
        typeof item.subject === "string"
    );
    return cachedTickets;
  } catch {
    return EMPTY_TICKETS;
  }
}

function getServerTicketsSnapshot(): SavedAduanTicket[] {
  return EMPTY_TICKETS;
}

function subscribeToTicketStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleChange = () => callback();
  window.addEventListener("storage", handleChange);
  window.addEventListener(STORAGE_EVENT, handleChange);
  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener(STORAGE_EVENT, handleChange);
  };
}

function writeTicketsToDevice(next: SavedAduanTicket[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next.slice(0, 20));
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedTickets = next.slice(0, 20);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Ignore localStorage quota/privacy errors
  }
}

function upsertTicketOnDevice(thread: AduanThreadRecord) {
  const current = getSavedTicketsSnapshot();
  const nextItem: SavedAduanTicket = {
    ticketCode: thread.ticketCode,
    subject: thread.subject,
    category: thread.category,
    alias: thread.alias,
    status: thread.status,
    savedAt: new Date(thread.updatedAt || Date.now()).toISOString(),
  };
  const filtered = current.filter((t) => t.ticketCode !== thread.ticketCode);
  writeTicketsToDevice([nextItem, ...filtered]);
}

function refreshSavedTicket(thread: AduanThreadRecord) {
  if (getSavedTicketsSnapshot().some(t => t.ticketCode === thread.ticketCode)) {
    upsertTicketOnDevice(thread);
  }
}

function removeTicketFromDevice(ticketCode: string) {
  const current = getSavedTicketsSnapshot();
  writeTicketsToDevice(current.filter((t) => t.ticketCode !== ticketCode));
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "true");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export function PojokAduanClient() {
  const savedTickets = useSyncExternalStore(
    subscribeToTicketStore,
    getSavedTicketsSnapshot,
    getServerTicketsSnapshot
  );

  const [mode, setMode] = useState<"new" | "open">("new");

  // New aduan form state
  const [category, setCategory] = useState<string>(ADUAN_CATEGORIES[0]);
  const [subject, setSubject] = useState("");
  const [alias, setAlias] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [submittingNew, setSubmittingNew] = useState(false);
  const [newError, setNewError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    ticketCode: string;
    thread: AduanThreadRecord;
    messages: AduanMessageRecord[];
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Open existing ticket state
  const [ticketInput, setTicketInput] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [loadingLookup, setLoadingLookup] = useState(false);

  // Active 2-way chat room state
  const [activeThread, setActiveThread] = useState<AduanThreadRecord | null>(
    null
  );
  const [messages, setMessages] = useState<AduanMessageRecord[]>([]);
  const [refreshingChat, setRefreshingChat] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const prevMessageCountRef = useRef(0);

  useEffect(() => {
    if (messages.length > prevMessageCountRef.current) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
    prevMessageCountRef.current = messages.length;
  }, [messages.length]);

  const fetchThreadByCode = useCallback(
    async (code: string, options?: { silent?: boolean }) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        if (!options?.silent) {
          setLookupError("Masukkan kode tiket terlebih dahulu (contoh: IPM-XXXX-XXXX).");
        }
        return false;
      }

      if (!options?.silent) {
        setLookupError(null);
        setChatError(null);
        setLoadingLookup(true);
      } else {
        setRefreshingChat(true);
      }

      try {
        const res = await fetch(
          `/api/aduan/${encodeURIComponent(normalized)}`,
          { cache: "no-store" }
        );
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          if (!options?.silent) {
            setLookupError(
              json?.error || "Tiket aduan tidak ditemukan. Periksa kembali kode Anda."
            );
          }
          return false;
        }
        setActiveThread(json.thread);
        setMessages(json.messages || []);
        refreshSavedTicket(json.thread);
        return true;
      } catch {
        if (!options?.silent) {
          setLookupError("Terjadi kesalahan jaringan saat membuka ruang chat.");
        }
        return false;
      } finally {
        setLoadingLookup(false);
        setRefreshingChat(false);
      }
    },
    []
  );

  // Lightweight 12s polling while chat room is active & tab visible
  useEffect(() => {
    if (!activeThread?.ticketCode) return;
    const ticketCode = activeThread.ticketCode;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchThreadByCode(ticketCode, { silent: true });
      }
    }, 12000);
    return () => window.clearInterval(timer);
  }, [activeThread?.ticketCode, fetchThreadByCode]);

  async function handleCopy(code: string) {
    const ok = await copyText(code);
    if (ok) {
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2500);
    }
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNewError(null);

    if (subject.trim().length < 3) {
      setNewError("Judul singkat minimal 3 karakter.");
      return;
    }
    if (body.trim().length < 10) {
      setNewError("Isi curhat atau aduan minimal 10 karakter agar tim kami bisa memahaminya.");
      return;
    }

    setSubmittingNew(true);
    try {
      const res = await fetch("/api/aduan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subject: subject.trim(),
          alias: alias.trim() || undefined,
          body: body.trim(),
          website,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setNewError(json?.error || "Gagal mengirim aduan.");
        return;
      }

      setCreatedResult({
        ticketCode: json.ticketCode,
        thread: json.thread,
        messages: json.messages || [],
      });
      setSubject("");
      setAlias("");
      setBody("");
      setWebsite("");
    } catch {
      setNewError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmittingNew(false);
    }
  }

  async function handleOpenSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetchThreadByCode(ticketInput);
  }

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThread || sendingReply) return;
    const trimmed = replyBody.trim();
    if (!trimmed) {
      setChatError("Tulis pesan terlebih dahulu sebelum mengirim.");
      return;
    }
    if (trimmed.length > 2000) {
      setChatError("Pesan maksimal 2000 karakter.");
      return;
    }

    setChatError(null);
    setSendingReply(true);
    try {
      const res = await fetch(
        `/api/aduan/${encodeURIComponent(activeThread.ticketCode)}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: trimmed }),
        }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setChatError(json?.error || "Gagal mengirim balasan.");
        return;
      }

      setReplyBody("");
      setMessages((prev) => [...prev, json.message]);
      setActiveThread(json.thread);
      refreshSavedTicket(json.thread);
    } catch {
      setChatError("Terjadi kesalahan jaringan saat mengirim pesan.");
    } finally {
      setSendingReply(false);
    }
  }

  function enterCreatedChatRoom() {
    if (!createdResult) return;
    setActiveThread(createdResult.thread);
    setMessages(createdResult.messages);
    prevMessageCountRef.current = createdResult.messages.length;
    setCreatedResult(null);
    setMode("open");
  }

  return (
    <div className="pb-16">
      {/* Calming Hero Header */}
      <section className="relative overflow-hidden border-b border-line bg-[#FFFDF5] py-10 text-ink sm:py-14">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 14%, rgba(250, 204, 21, 0.24) 0%, rgba(254, 249, 195, 0.14) 30%, transparent 56%), radial-gradient(circle at 88% 82%, rgba(217, 119, 6, 0.1) 0%, transparent 45%)",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-accent uppercase">
            <Lock className="h-3.5 w-3.5" />
            100% Rahasia &amp; Tanpa Login
          </p>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            Pojok Aduan &amp; Curhat Pelajar
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Ruang aman bagi pelajar Muhammadiyah dan pelajar Kabupaten Jember
            untuk bercerita, berkonsultasi, atau menyampaikan pengaduan secara
            anonim. Setiap pesan bersifat pribadi dan ditangani langsung oleh{" "}
            <strong className="text-ink">
              Tim Advokasi / Satgas Teman Sebaya PD IPM Jember
            </strong>
            .
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-white/90 p-3.5 shadow-2xs">
              <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111827]">
                  Identitas Terjaga
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                  Tanpa email, nomor HP, atau nama asli — cukup nama samaran
                  opsional.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-white/90 p-3.5 shadow-2xs">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111827]">
                  Kode Tiket Rahasia
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                  Aduan tidak pernah tampil ke publik dan hanya dibuka lewat
                  kode tiket acak.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-white/90 p-3.5 shadow-2xs">
              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111827]">
                  Dialog Dua Arah
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                  Pantau balasan konselor IPM dan lanjutkan percakapan kapan
                  saja.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <section className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8">
        {activeThread ? (
          /* Active 2-Way Chat Room */
          <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            {/* Chat Header */}
            <div className="border-b border-line bg-canvas-warm p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveThread(null);
                    setMessages([]);
                    setChatError(null);
                    setReplyBody("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-ink transition hover:border-primary hover:bg-primary-soft"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeThread.ticketCode)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-primary-soft px-3 py-1.5 font-mono text-xs font-extrabold text-accent-hover transition hover:bg-primary/40"
                    title="Salin kode tiket"
                  >
                    {copiedCode === activeThread.ticketCode ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                        Disalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        {activeThread.ticketCode}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      fetchThreadByCode(activeThread.ticketCode, { silent: true })
                    }
                    disabled={refreshingChat}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:border-primary disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 text-accent ${
                        refreshingChat ? "animate-spin" : ""
                      }`}
                    />
                    Segarkan
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-amber-200/80 bg-white px-2.5 py-0.5 text-[11px] font-bold text-accent-hover">
                      {activeThread.category}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      Oleh: <strong className="text-ink">{activeThread.alias}</strong>
                    </span>
                  </div>
                  <h2 className="mt-2 break-words text-lg font-extrabold text-[#111827] sm:text-xl">
                    {activeThread.subject}
                  </h2>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
                      ADUAN_STATUS_META[activeThread.status].badgeClass
                    }`}
                  >
                    {ADUAN_STATUS_META[activeThread.status].label}
                  </span>
                  <span className="text-[11px] text-ink-muted">
                    Diperbarui otomatis tiap 12 detik
                  </span>
                </div>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="max-h-[55dvh] space-y-3 overflow-y-auto bg-canvas/70 p-4 sm:p-6">
              {messages.map((msg) => {
                const isPelajar = msg.senderType === "PELAJAR";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isPelajar ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`min-w-0 max-w-[90%] rounded-2xl px-4 py-3 shadow-2xs sm:max-w-[78%] ${
                        isPelajar
                          ? "rounded-br-sm bg-primary text-[#111827]"
                          : "rounded-bl-sm border border-amber-200/80 bg-white text-ink"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        {!isPelajar && (
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent" />
                        )}
                        <span
                          className={
                            isPelajar ? "text-[#111827]/80" : "text-accent-hover"
                          }
                        >
                          {msg.senderLabel}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">
                        {msg.body}
                      </p>
                      <p
                        className={`mt-1.5 text-[10px] ${
                          isPelajar ? "text-[#111827]/65" : "text-ink-muted"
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

            {/* Reply Area */}
            <div className="border-t border-line bg-white p-4 sm:p-6">
              {activeThread.status === "SELESAI" ? (
                <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                    Percakapan pada tiket ini telah ditandai{" "}
                    <strong className="text-ink">Selesai</strong>. Jika masih
                    ada hal yang ingin diceritakan, kamu dapat membuat curhat
                    baru dengan kode tiket baru.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveThread(null);
                      setMessages([]);
                      setMode("new");
                    }}
                    className="shrink-0 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-[#111827] hover:bg-primary-hover"
                  >
                    Buat Aduan Baru
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendReply} className="space-y-3">
                  {chatError && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{chatError}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-ink">
                      Kirim Pesan Lanjutan
                    </label>
                    <span className="text-[11px] text-ink-muted">
                      {replyBody.trim().length} / 2000 karakter
                    </span>
                  </div>

                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Tulis kelanjutan cerita atau tanggapanmu di sini..."
                    className="w-full rounded-2xl border border-line-strong bg-canvas p-3.5 text-sm leading-relaxed text-ink outline-none focus:border-accent focus:bg-white focus:ring-2 focus:ring-primary/30"
                  />

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[11px] text-ink-muted">
                      Mengirim pesan akan menandai tiket menunggu tanggapan baru
                      dari tim kami.
                    </p>
                    <button
                      type="submit"
                      disabled={sendingReply}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-extrabold text-[#111827] transition hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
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
              )}
            </div>
          </div>
        ) : (
          /* Tabs Workspace */
          <div className="space-y-6">
            {/* Mode Switcher */}
            <div className="grid grid-cols-1 gap-2 rounded-2xl border border-line bg-white p-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setMode("new");
                  setLookupError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition ${
                  mode === "new"
                    ? "bg-primary text-[#111827] shadow-xs"
                    : "text-ink-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                <MessageCircleHeart className="h-4 w-4" />
                Kirim Aduan / Curhat Baru
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("open");
                  setNewError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition ${
                  mode === "open"
                    ? "bg-[#111827] text-primary shadow-xs"
                    : "text-ink-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                <KeyRound className="h-4 w-4" />
                Buka / Lanjutkan Chat ({savedTickets.length})
              </button>
            </div>

            {mode === "new" ? (
              createdResult ? (
                /* Ticket Created Success Screen */
                <div className="rounded-3xl border border-amber-300 bg-white p-6 shadow-md sm:p-8">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-700 uppercase">
                    <ShieldCheck className="h-4 w-4" />
                    Aduan Terkirim Secara Anonim
                  </p>
                  <h2 className="mt-3 text-2xl font-extrabold text-[#111827]">
                    Simpan Kode Tiket Rahasiamu
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    Gunakan kode ini untuk mengecek balasan dari Tim Advokasi /
                    Satgas Teman Sebaya PD IPM Jember. Catat kode secara pribadi. Siapa pun yang memiliki kode bisa membuka percakapan ini.
                  </p>

                  <button type="button" className="mt-3 text-sm font-bold underline"
                    onClick={() => {
                      upsertTicketOnDevice(createdResult.thread);
                      if (!getSavedTicketsSnapshot().some(t => t.ticketCode === createdResult.ticketCode)) {
                        window.alert("Browser gagal menyimpan tiket. Salin kode dan simpan secara pribadi.");
                      }
                    }}>
                    {savedTickets.some(t => t.ticketCode === createdResult.ticketCode)
                      ? "Tiket tersimpan di browser ini"
                      : "Simpan kode dan ringkasan di perangkat pribadi ini"}
                  </button>
                  <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-amber-300 bg-[#FFFDF5] p-5 sm:flex-row">
                    <div>
                      <p className="text-[11px] font-bold tracking-wider text-accent-hover uppercase">
                        Kode Tiket Rahasia
                      </p>
                      <p className="mt-1 font-mono text-2xl font-extrabold tracking-wider text-[#111827] sm:text-3xl">
                        {createdResult.ticketCode}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(createdResult.ticketCode)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-primary px-4 py-2.5 text-xs font-extrabold text-[#111827] transition hover:bg-primary-hover sm:w-auto"
                    >
                      {copiedCode === createdResult.ticketCode ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-800" />
                          Kode Disalin!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Salin Kode
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setCreatedResult(null)}
                      className="w-full rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-bold text-ink hover:bg-canvas sm:w-auto"
                    >
                      Tulis Aduan Lain
                    </button>
                    <button
                      type="button"
                      onClick={enterCreatedChatRoom}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#111827] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-zinc-800 sm:w-auto"
                    >
                      <MessageCircleHeart className="h-4 w-4 text-primary" />
                      Buka Ruang Chat
                    </button>
                  </div>
                </div>
              ) : (
                /* Create Aduan Form */
                <form
                  onSubmit={handleCreateSubmit}
                  className="space-y-5 rounded-3xl border border-line bg-white p-5 shadow-xs sm:p-8"
                >
                  {/* Hidden anti-spam honeypot */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="aduan-website">Website</label>
                    <input
                      id="aduan-website"
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {newError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{newError}</span>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-ink">
                        Kategori Curhat / Aduan *
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
                      >
                        {ADUAN_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-ink">
                        Nama Samaran (Opsional)
                      </label>
                      <input
                        type="text"
                        maxLength={40}
                        value={alias}
                        onChange={(e) => setAlias(e.target.value)}
                        placeholder="Default: Pelajar Anonim"
                        className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label className="text-sm font-semibold text-ink">
                          Judul Singkat *
                        </label>
                        <span className="text-[11px] text-ink-muted">
                          {subject.trim().length} / 150 karakter
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={150}
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Misal: Merasa tertekan di kelas / Butuh teman cerita soal perundungan"
                        className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label className="text-sm font-semibold text-ink">
                          Ceritamu / Isi Aduan *
                        </label>
                        <span className="text-[11px] text-ink-muted">
                          {body.trim().length} / 2000 karakter (min. 10)
                        </span>
                      </div>
                      <textarea
                        rows={6}
                        required
                        maxLength={2000}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="Ceritakan apa yang sedang kamu alami atau rasakan. Jangan khawatir, identitasmu tidak akan dicatat..."
                        className="w-full rounded-2xl border border-line-strong bg-canvas/50 p-4 text-sm leading-relaxed text-ink outline-none focus:border-accent focus:bg-white focus:ring-2 focus:ring-primary/30"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-ink-muted">
                      Dengan mengirim secara anonim, kamu akan mendapat{" "}
                      <strong className="text-ink">Kode Tiket Rahasia</strong>{" "}
                      untuk membaca balasan konselor kami.
                    </p>
                    <button
                      type="submit"
                      disabled={submittingNew}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-extrabold text-[#111827] shadow-xs transition hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
                    >
                      {submittingNew ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                      {submittingNew
                        ? "Mengirim..."
                        : "Kirim Secara Anonim"}
                    </button>
                  </div>
                </form>
              )
            ) : (
              /* Open Existing Chat & Saved Device Tickets */
              <div className="space-y-6">
                <form
                  onSubmit={handleOpenSubmit}
                  className="rounded-3xl border border-line bg-white p-5 shadow-xs sm:p-7"
                >
                  <h2 className="text-lg font-extrabold text-[#111827]">
                    Buka Ruang Chat dengan Kode Tiket
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Masukkan kode tiket rahasia milikmu (format{" "}
                    <span className="font-mono font-semibold text-ink">
                      IPM-XXXX-XXXX
                    </span>
                    ) untuk membaca balasan atau melanjutkan percakapan.
                  </p>

                  {lookupError && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{lookupError}</span>
                    </div>
                  )}

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={ticketInput}
                      onChange={(e) =>
                        setTicketInput(e.target.value.toUpperCase())
                      }
                      placeholder="IPM-XXXX-XXXX"
                      className="min-w-0 flex-1 rounded-xl border border-line-strong bg-canvas px-4 py-3 font-mono text-sm font-bold tracking-wider text-ink uppercase outline-none focus:border-accent focus:bg-white focus:ring-2 focus:ring-primary/30"
                    />
                    <button
                      type="submit"
                      disabled={loadingLookup}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#111827] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-zinc-800 disabled:opacity-60 sm:w-auto"
                    >
                      {loadingLookup ? (
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      ) : (
                        <KeyRound className="h-4 w-4 text-primary" />
                      )}
                      {loadingLookup ? "Memeriksa..." : "Buka Chat"}
                    </button>
                  </div>
                </form>

                {/* Saved Tickets on Device */}
                <div className="rounded-3xl border border-line bg-white p-5 shadow-xs sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#111827]">
                        Tiket Tersimpan di Perangkat Ini ({savedTickets.length})
                      </h3>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Daftar ini hanya disimpan di browser perangkat ini.
                        Hapus jika kamu meminjam HP atau komputer orang lain.
                      </p>
                    </div>
                    {savedTickets.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => writeTicketsToDevice([])}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus Semua dari Perangkat Ini
                      </button>
                    )}
                  </div>

                  {savedTickets.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      {savedTickets.map((item) => (
                        <div
                          key={item.ticketCode}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-lg bg-primary-soft px-2.5 py-0.5 font-mono text-xs font-extrabold text-accent-hover">
                                {item.ticketCode}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                  ADUAN_STATUS_META[item.status]?.badgeClass ||
                                  ADUAN_STATUS_META.BARU.badgeClass
                                }`}
                              >
                                {ADUAN_STATUS_META[item.status]?.label ||
                                  "Menunggu Balasan"}
                              </span>
                              <span className="text-[11px] text-ink-muted">
                                {item.category}
                              </span>
                            </div>
                            <p className="break-words text-sm font-bold text-ink">
                              {item.subject}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setTicketInput(item.ticketCode);
                                void fetchThreadByCode(item.ticketCode);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-extrabold text-[#111827] hover:bg-primary-hover"
                            >
                              Buka Chat
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                removeTicketFromDevice(item.ticketCode)
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              title="Hapus riwayat tiket dari browser perangkat ini"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus dari perangkat ini
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-2xl border border-dashed border-line bg-canvas/70 p-6 text-center text-xs text-ink-muted">
                      Belum ada kode tiket yang tersimpan di browser perangkat
                      ini. Kirim curhat baru atau masukkan kode tiketmu di
                      kolom atas.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
