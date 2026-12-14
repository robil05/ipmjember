"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImageUploadField } from "@/components/ImageUploadField";
import { StatusBadge } from "@/components/StatusBadge";
import type { AgendaRecord } from "@/db/schema";
import { AGENDA_CATEGORIES, type UserRole } from "@/lib/constants";
import { toDateInputValue } from "@/lib/utils";

interface AgendaEditorFormProps {
  userRole: UserRole;
  defaultOrganizer: string;
  initialAgenda?: AgendaRecord;
}

export function AgendaEditorForm({
  userRole,
  defaultOrganizer,
  initialAgenda,
}: AgendaEditorFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialAgenda);
  const isAdmin = userRole === "ADMIN";
  const errorRef = useRef<HTMLDivElement | null>(null);

  const [title, setTitle] = useState(initialAgenda?.title ?? "");
  const [category, setCategory] = useState(
    initialAgenda?.category ?? AGENDA_CATEGORIES[0]
  );
  const [startDate, setStartDate] = useState(
    toDateInputValue(initialAgenda?.startDate)
  );
  const [endDate, setEndDate] = useState(
    toDateInputValue(initialAgenda?.endDate)
  );
  const [timeText, setTimeText] = useState(
    initialAgenda?.timeText ?? "08.00 – 15.00 WIB"
  );
  const [location, setLocation] = useState(initialAgenda?.location ?? "");
  const [organizer, setOrganizer] = useState(
    initialAgenda?.organizer ?? defaultOrganizer
  );
  const [contactPerson, setContactPerson] = useState(
    initialAgenda?.contactPerson ?? ""
  );
  const [registrationUrl, setRegistrationUrl] = useState(
    initialAgenda?.registrationUrl ?? ""
  );
  const [coverImage, setCoverImage] = useState(
    initialAgenda?.coverImage ?? "/images/banner-agenda.svg"
  );
  const [description, setDescription] = useState(
    initialAgenda?.description ?? ""
  );

  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function showError(msg: string) {
    setError(msg);
    requestAnimationFrame(() => {
      errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function validateInputs(): string | null {
    const t = title.trim();
    const loc = location.trim();
    const org = organizer.trim();
    const desc = description.trim();
    const tm = timeText.trim();

    if (t.length < 5) return "Nama agenda minimal 5 karakter.";
    if (t.length > 180) return "Nama agenda maksimal 180 karakter.";
    if (org.length < 3) return "Penyelenggara wajib diisi minimal 3 karakter.";
    if (!startDate.trim()) return "Tanggal mulai kegiatan wajib dipilih.";
    if (endDate.trim() && endDate < startDate) {
      return "Tanggal selesai tidak boleh lebih awal dari tanggal mulai.";
    }
    if (tm.length < 2) return "Waktu pelaksanaan wajib diisi.";
    if (loc.length < 3) return "Lokasi kegiatan wajib diisi minimal 3 karakter.";
    const regUrl = registrationUrl.trim();
    if (
      regUrl &&
      !regUrl.startsWith("https://") &&
      !regUrl.startsWith("http://")
    ) {
      return "Tautan pendaftaran harus diawali https:// atau http://.";
    }
    const cov = coverImage.trim();
    if (
      cov &&
      !cov.startsWith("/") &&
      !cov.startsWith("https://") &&
      !cov.startsWith("http://")
    ) {
      return "URL poster/banner harus diawali /, https://, atau http://.";
    }
    if (desc.length < 15) return "Deskripsi kegiatan minimal 15 karakter.";
    if (desc.length > 15000) return "Deskripsi kegiatan maksimal 15.000 karakter.";
    return null;
  }

  async function submitWithStatus(
    targetStatus: "DRAFT" | "PENDING" | "PUBLISHED"
  ) {
    setError(null);
    const clientError = validateInputs();
    if (clientError) {
      showError(clientError);
      return;
    }

    setSubmitting(targetStatus);
    try {
      const endpoint = isEditing
        ? `/api/agendas/${initialAgenda!.id}`
        : "/api/agendas";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          startDate,
          endDate: endDate || null,
          timeText,
          location,
          organizer,
          contactPerson,
          registrationUrl,
          coverImage,
          description,
          status: targetStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showError(json.error || "Gagal menyimpan agenda kegiatan.");
        setSubmitting(null);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      showError("Terjadi kesalahan jaringan saat menyimpan agenda.");
      setSubmitting(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {isEditing ? "Edit Agenda Kegiatan" : "Ajukan Agenda Kegiatan Baru"}
          </h1>
        </div>

        {initialAgenda && <StatusBadge status={initialAgenda.status} />}
      </div>

      {initialAgenda?.status === "REJECTED" && initialAgenda.reviewNote && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-bold">Catatan Revisi dari Admin:</p>
            <p className="mt-1 leading-relaxed">{initialAgenda.reviewNote}</p>
          </div>
        </div>
      )}

      {!isAdmin && (
        <div className="rounded-2xl border border-amber-200 bg-accent-soft px-5 py-3.5 text-xs leading-relaxed text-ink">
          <strong>Alur Persetujuan:</strong> Agenda yang diajukan oleh User
          akan masuk antrean verifikasi Admin PD IPM Jember sebelum tampil di
          kalender publik.
        </div>
      )}

      <div className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-8">
        {error && (
          <div
            ref={errorRef}
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-ink">
                Nama Agenda / Kegiatan *
              </label>
              <span className="text-[11px] text-ink-muted">
                {title.trim().length}/180 (min. 5)
              </span>
            </div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Misal: Taruna Melati I PC IPM Wuluhan"
              className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-sm font-medium text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Kategori Kegiatan *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            >
              {AGENDA_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Penyelenggara / Bidang *
            </label>
            <input
              type="text"
              required
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              placeholder="Bidang Perkaderan PD IPM Kab. Jember"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Tanggal Mulai *
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Tanggal Selesai (opsional)
            </label>
            <input
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Waktu Pelaksanaan *
            </label>
            <input
              type="text"
              required
              value={timeText}
              onChange={(e) => setTimeText(e.target.value)}
              placeholder="08.00 – 15.00 WIB"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Lokasi Kegiatan *
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Gedung Dakwah Muhammadiyah Jember"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Narahubung / Contact Person
            </label>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="Nama & Nomor WhatsApp Panitia"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Tautan Pendaftaran (opsional)
            </label>
            <input
              type="text"
              value={registrationUrl}
              onChange={(e) => setRegistrationUrl(e.target.value)}
              placeholder="https://forms.gle/..."
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <ImageUploadField
              label="Poster / Banner Kegiatan"
              value={coverImage}
              onChange={setCoverImage}
              variant="cover"
              defaultAspect="16:9"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-ink">
                Deskripsi &amp; Ketentuan Peserta *
              </label>
              <span className="text-[11px] text-ink-muted">
                {description.trim().length} karakter (min. 15)
              </span>
            </div>
            <textarea
              rows={7}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan tujuan kegiatan, sasaran peserta, syarat pendaftaran, dan rincian acara..."
              className="w-full rounded-2xl border border-line-strong bg-white p-4 text-sm leading-relaxed text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => submitWithStatus("DRAFT")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-60 sm:w-auto"
          >
            {submitting === "DRAFT" && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            Simpan Draft
          </button>

          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => submitWithStatus("PENDING")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
          >
            {submitting === "PENDING" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Ajukan ke Admin
          </button>

          {isAdmin && (
            <button
              type="button"
              disabled={submitting !== null}
              onClick={() => submitWithStatus("PUBLISHED")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dark px-5 py-2.5 text-sm font-bold text-white transition hover:bg-dark-hover disabled:opacity-60 sm:w-auto"
            >
              {submitting === "PUBLISHED" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              )}
              Tayangkan Langsung
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
