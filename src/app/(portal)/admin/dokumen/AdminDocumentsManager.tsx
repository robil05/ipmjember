"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderUp,
  Loader2,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { DocumentRecord } from "@/db/schema";
import { DOCUMENT_CATEGORIES } from "@/lib/constants";
import { formatDateID, formatFileSize } from "@/lib/utils";

const MAX_DOC_BYTES = 4 * 1024 * 1024; // 4 MB

interface AdminDocumentsManagerProps {
  initialDocuments: DocumentRecord[];
}

export function AdminDocumentsManager({
  initialDocuments,
}: AdminDocumentsManagerProps) {
  const router = useRouter();
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [docs, setDocs] = useState<DocumentRecord[]>(initialDocuments);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");

  // Upload form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(DOCUMENT_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Feedback & Delete modal
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  function showFeedback(next: { type: "success" | "error"; text: string }) {
    setFeedback(next);
    requestAnimationFrame(() => {
      feedbackRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size === 0 || file.size > MAX_DOC_BYTES) {
      showFeedback({
        type: "error",
        text: "Ukuran file dokumen maksimal 4 MB.",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setFeedback(null);
    setSelectedFile(file);
  }

  async function handleUploadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 3) {
      showFeedback({
        type: "error",
        text: "Judul dokumen minimal 3 karakter.",
      });
      return;
    }
    if (description.trim().length < 5) {
      showFeedback({
        type: "error",
        text: "Deskripsi dokumen minimal 5 karakter.",
      });
      return;
    }
    if (!selectedFile) {
      showFeedback({
        type: "error",
        text: "Pilih file dokumen (PDF, DOCX, PNG, SVG, atau ZIP).",
      });
      return;
    }

    setUploading(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("category", category);
      formData.append("file", selectedFile);

      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        showFeedback({
          type: "error",
          text: json?.error || "Gagal mengunggah dokumen.",
        });
      } else {
        setDocs((prev) => [json.document, ...prev]);
        setTitle("");
        setDescription("");
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        showFeedback({
          type: "success",
          text: `Dokumen "${json.document.title}" berhasil diunggah dan tampil di /unduhan.`,
        });
        router.refresh();
      }
    } catch {
      showFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat mengunggah dokumen.",
      });
    } finally {
      setUploading(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/documents/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        showFeedback({
          type: "error",
          text: json?.error || "Gagal menghapus dokumen.",
        });
      } else {
        const removedTitle = deleteTarget.title;
        setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
        setDeleteTarget(null);
        showFeedback({
          type: "success",
          text: `Dokumen "${removedTitle}" berhasil dihapus.`,
        });
        router.refresh();
      }
    } catch {
      showFeedback({
        type: "error",
        text: "Terjadi kesalahan saat menghapus dokumen.",
      });
    } finally {
      setDeleting(false);
    }
  }

  const q = searchQuery.trim().toLowerCase();
  const filteredDocs = docs.filter((item) => {
    if (categoryFilter !== "Semua" && item.category !== categoryFilter) {
      return false;
    }
    if (q) {
      const hay =
        `${item.title} ${item.description} ${item.fileName} ${item.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Kelola Dokumen &amp; Arsip Unduhan
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Unggah formulir, panduan, modul perkaderan, SK, desain logo, atau
          materi kajian agar kader bisa mengunduhnya melalui{" "}
          <span className="font-semibold text-ink">/unduhan</span>.
        </p>
      </div>

      {feedback && (
        <div
          ref={feedbackRef}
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

      {/* Upload Form */}
      <form
        onSubmit={handleUploadSubmit}
        className="space-y-4 rounded-3xl border border-line bg-white p-5 sm:p-6"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-ink">
          <FolderUp className="h-4 w-4 text-accent" />
          Unggah Dokumen Baru (PDF, DOCX, PNG, SVG, ZIP • Maks. 4 MB)
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Judul Dokumen *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Misal: Panduan Administrasi Surat PR & PC IPM"
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Kategori Dokumen *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            >
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-ink">
              Deskripsi Singkat *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan isi, fungsi, atau petunjuk penggunaan dokumen ini..."
              className="w-full rounded-xl border border-line-strong p-3.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-ink">
              File Dokumen *
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.png,.svg,.zip,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/svg+xml,application/zip"
                onChange={handleFileSelect}
                className="block w-full flex-1 rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-ink hover:file:bg-primary-hover"
              />
              {selectedFile && (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-200 bg-primary-soft px-3 py-2 text-xs font-semibold text-accent-hover">
                  <FileText className="h-3.5 w-3.5" />
                  <span className="max-w-[180px] truncate">
                    {selectedFile.name}
                  </span>
                  <span>({formatFileSize(selectedFile.size)})</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-ink transition hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Mengunggah..." : "Unggah ke Pusat Unduhan"}
          </button>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari dokumen berdasarkan judul atau nama file..."
            className="w-full rounded-xl border border-line-strong bg-canvas py-2 pr-4 pl-10 text-xs text-ink outline-none focus:border-accent focus:bg-white sm:text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["Semua", ...DOCUMENT_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[32px] rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                categoryFilter === cat
                  ? "bg-dark text-white"
                  : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Documents List */}
      <div className="space-y-3">
        {filteredDocs.length > 0 ? (
          filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-amber-200 bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-accent-hover">
                    {doc.category}
                  </span>
                  <span className="rounded-md bg-dark px-2 py-0.5 text-[10px] font-extrabold text-primary uppercase">
                    {doc.fileType}
                  </span>
                  <span className="text-[11px] text-ink-muted">
                    {formatFileSize(doc.fileSize)} • {doc.downloadCount} unduhan
                  </span>
                </div>

                <h2 className="break-words text-sm font-bold text-ink sm:text-base">
                  {doc.title}
                </h2>
                <p className="line-clamp-2 break-words text-xs text-ink-muted">
                  {doc.description}
                </p>
                <p className="truncate text-[11px] text-ink-muted">
                  File: {doc.fileName} • Diunggah {formatDateID(doc.createdAt)}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-bold text-ink transition hover:border-primary hover:bg-accent-soft"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-accent" />
                  Buka
                </a>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(doc)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-line bg-white p-10 text-center text-sm text-ink-muted">
            Belum ada dokumen yang cocok dengan filter pencarian.
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Hapus Dokumen"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-ink">Hapus Dokumen?</h3>
            <p className="mt-2 break-words text-sm leading-relaxed text-ink-muted">
              Dokumen{" "}
              <strong className="text-ink">
                &ldquo;{deleteTarget.title}&rdquo;
              </strong>{" "}
              akan dihapus permanen dari daftar unduhan dan penyimpanan file.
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
                onClick={confirmDelete}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60 sm:w-auto"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
