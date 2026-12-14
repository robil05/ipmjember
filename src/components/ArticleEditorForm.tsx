"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Feather,
  Loader2,
  Newspaper,
  PenLine,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImageUploadField } from "@/components/ImageUploadField";
import { RichContent } from "@/components/RichContent";
import { StatusBadge } from "@/components/StatusBadge";
import type { ArticleRecord } from "@/db/schema";
import {
  BERITA_CATEGORIES,
  OPINI_CATEGORIES,
  type ArticleType,
  type UserRole,
} from "@/lib/constants";

interface ArticleEditorFormProps {
  userRole: UserRole;
  initialArticle?: ArticleRecord;
}

export function ArticleEditorForm({
  userRole,
  initialArticle,
}: ArticleEditorFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialArticle);
  const isAdmin = userRole === "ADMIN";
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const errorRef = useRef<HTMLDivElement | null>(null);

  const [type, setType] = useState<ArticleType>(
    initialArticle?.type ?? "BERITA"
  );
  const [title, setTitle] = useState(initialArticle?.title ?? "");
  const [category, setCategory] = useState(
    initialArticle?.category ?? BERITA_CATEGORIES[0]
  );
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt ?? "");
  const [content, setContent] = useState(initialArticle?.content ?? "");
  const [coverImage, setCoverImage] = useState(
    initialArticle?.coverImage ?? "/images/banner-rakerda.svg"
  );
  const [tags, setTags] = useState(initialArticle?.tags ?? "");
  const [featured, setFeatured] = useState(initialArticle?.featured ?? false);

  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const categoryOptions =
    type === "BERITA" ? BERITA_CATEGORIES : OPINI_CATEGORIES;

  function showError(msg: string) {
    setError(msg);
    requestAnimationFrame(() => {
      errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function handleTypeSwitch(nextType: ArticleType) {
    setType(nextType);
    const opts: readonly string[] =
      nextType === "BERITA" ? BERITA_CATEGORIES : OPINI_CATEGORIES;
    if (!opts.includes(category)) {
      setCategory(opts[0]);
    }
    if (!isEditing) {
      if (
        nextType === "OPINI" &&
        coverImage === "/images/banner-rakerda.svg"
      ) {
        setCoverImage("/images/banner-opini.svg");
      } else if (
        nextType === "BERITA" &&
        coverImage === "/images/banner-opini.svg"
      ) {
        setCoverImage("/images/banner-rakerda.svg");
      }
    }
  }

  function insertSnippet(snippet: string) {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const next = `${before}${snippet}${after}`;
    setContent(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  }

  function validateInputs(): string | null {
    const t = title.trim();
    const ex = excerpt.trim();
    const ct = content.trim();
    if (t.length < 5) return "Judul minimal 5 karakter.";
    if (t.length > 180) return "Judul maksimal 180 karakter.";
    if (ex.length < 10) return "Ringkasan singkat minimal 10 karakter.";
    if (ex.length > 400) return "Ringkasan singkat maksimal 400 karakter.";
    if (ct.length < 30) return "Isi tulisan minimal 30 karakter.";
    if (ct.length > 40000) return "Isi tulisan maksimal 40.000 karakter.";
    const trimmedCover = coverImage.trim();
    if (
      trimmedCover &&
      !trimmedCover.startsWith("/") &&
      !trimmedCover.startsWith("https://") &&
      !trimmedCover.startsWith("http://")
    ) {
      return "URL gambar sampul harus diawali /, https://, atau http://.";
    }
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
        ? `/api/articles/${initialArticle!.id}`
        : "/api/articles";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          title,
          category,
          excerpt,
          content,
          coverImage,
          tags,
          featured: isAdmin && type === "BERITA" ? featured : false,
          status: targetStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showError(json.error || "Gagal menyimpan tulisan.");
        setSubmitting(null);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      showError("Terjadi kesalahan jaringan saat menyimpan tulisan.");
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
            {isEditing
              ? "Edit Berita / Opini Pelajar"
              : "Tulis Berita / Opini Baru"}
          </h1>
        </div>

        {initialArticle && <StatusBadge status={initialArticle.status} />}
      </div>

      {initialArticle?.status === "REJECTED" && initialArticle.reviewNote && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-bold">Catatan Revisi dari Admin:</p>
            <p className="mt-1 leading-relaxed">{initialArticle.reviewNote}</p>
          </div>
        </div>
      )}

      {!isAdmin && (
        <div className="rounded-2xl border border-amber-200 bg-accent-soft px-5 py-3.5 text-xs leading-relaxed text-ink">
          <strong>Alur Persetujuan:</strong> Setelah selesai menulis, klik{" "}
          <strong>Ajukan ke Admin</strong> agar tulisan masuk ke antrean
          verifikasi Admin PD IPM Jember sebelum tampil di halaman publik.
        </div>
      )}

      <div className="space-y-6 rounded-3xl border border-line bg-white p-5 sm:p-8">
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

        {/* Type Switcher */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-ink">
            Jenis Tulisan
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:max-w-md sm:grid-cols-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleTypeSwitch("BERITA")}
              className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition ${
                type === "BERITA"
                  ? "border-dark bg-primary text-ink"
                  : "border-line bg-canvas text-ink-muted hover:border-primary hover:text-ink"
              }`}
            >
              <Newspaper className="h-4 w-4" />
              Berita Gerakan
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch("OPINI")}
              className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition ${
                type === "OPINI"
                  ? "border-dark bg-primary text-ink"
                  : "border-line bg-canvas text-ink-muted hover:border-primary hover:text-ink"
              }`}
            >
              <Feather className="h-4 w-4" />
              Opini Pelajar
            </button>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-ink">
                Judul {type === "BERITA" ? "Berita" : "Opini"} *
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
              placeholder={
                type === "BERITA"
                  ? "Misal: PC IPM Sumbersari Sukses Gelar Pelatihan Kader..."
                  : "Misal: Menjaga Nalar Kritis Pelajar Muhammadiyah di Era AI..."
              }
              className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-sm font-medium text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Kategori *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Tag / Topik (pisahkan koma)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Misal: Taruna Melati, Jember, Literasi"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-ink">
                Ringkasan Singkat (Excerpt) *
              </label>
              <span className="text-[11px] text-ink-muted">
                {excerpt.trim().length}/400 (min. 10)
              </span>
            </div>
            <textarea
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan 1–2 kalimat yang tampil pada kartu berita/opini..."
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <ImageUploadField
              label="Gambar Sampul"
              value={coverImage}
              onChange={setCoverImage}
              variant="cover"
              defaultAspect="16:9"
            />
          </div>
        </div>

        {/* Content Editor + Live Preview */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-semibold text-ink">
              Isi Tulisan (Format Markdown ringan) *
            </label>
            <div className="inline-flex rounded-xl border border-line bg-canvas p-1">
              <button
                type="button"
                onClick={() => setEditorTab("write")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  editorTab === "write"
                    ? "bg-primary text-ink shadow-2xs"
                    : "text-ink-muted"
                }`}
              >
                <PenLine className="h-3.5 w-3.5" />
                Tulis
              </button>
              <button
                type="button"
                onClick={() => setEditorTab("preview")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  editorTab === "preview"
                    ? "bg-primary text-ink shadow-2xs"
                    : "text-ink-muted"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Pratinjau
              </button>
            </div>
          </div>

          {editorTab === "write" ? (
            <>
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-canvas p-2">
                <button
                  type="button"
                  onClick={() => insertSnippet("\n## Subjudul Bagian\n")}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-accent-soft"
                >
                  H2 Judul
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("\n### Subbagian\n")}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-accent-soft"
                >
                  H3
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("**teks tebal**")}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-accent-soft"
                >
                  Tebal
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("*teks miring*")}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-accent-soft"
                >
                  Miring
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet('\n> "Kutipan penting..."\n')}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-accent-soft"
                >
                  Kutipan
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("\n- Poin pertama\n- Poin kedua\n")}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-accent-soft"
                >
                  Daftar Poin
                </button>
              </div>
              <textarea
                ref={textareaRef}
                rows={12}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tuliskan isi berita atau esai opini pelajar di sini..."
                className="w-full rounded-2xl border border-line-strong bg-white p-4 font-sans text-sm leading-relaxed text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
              />
              <p className="text-right text-[11px] text-ink-muted">
                {content.trim().length} karakter (minimal 30 karakter)
              </p>
            </>
          ) : (
            <div className="min-h-[280px] rounded-2xl border border-line bg-canvas p-5 sm:p-6">
              {content.trim() ? (
                <RichContent
                  content={content}
                  variant={type === "OPINI" ? "opini" : "berita"}
                />
              ) : (
                <p className="text-sm text-ink-muted">
                  Belum ada isi tulisan untuk ditampilkan.
                </p>
              )}
            </div>
          )}
        </div>

        {isAdmin && type === "BERITA" && (
          <label className="flex items-center gap-2.5 rounded-2xl border border-line bg-canvas px-4 py-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Jadikan Sorotan Utama (Headline Hero) di Beranda
          </label>
        )}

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
