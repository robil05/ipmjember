"use client";

import {
  Download,
  FileArchive,
  FileImage,
  FileText,
  FolderOpen,
  RotateCcw,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { DocumentRecord } from "@/db/schema";
import { DOCUMENT_CATEGORIES } from "@/lib/constants";
import { formatDateID, formatFileSize } from "@/lib/utils";

interface UnduhanClientProps {
  initialDocuments: DocumentRecord[];
}

function FileTypeIcon({ fileType }: { fileType: string }) {
  if (fileType === "PNG" || fileType === "SVG") {
    return <FileImage className="h-5 w-5 text-accent" />;
  }
  if (fileType === "ZIP") {
    return <FileArchive className="h-5 w-5 text-accent" />;
  }
  return <FileText className="h-5 w-5 text-accent" />;
}

export function UnduhanClient({ initialDocuments }: UnduhanClientProps) {
  const [docs, setDocs] = useState<DocumentRecord[]>(initialDocuments);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [trackingId, setTrackingId] = useState<string | null>(null);

  const totalDownloads = useMemo(
    () => docs.reduce((sum, item) => sum + item.downloadCount, 0),
    [docs]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of docs) {
      map.set(item.category, (map.get(item.category) || 0) + 1);
    }
    return map;
  }, [docs]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return docs.filter((item) => {
      if (selectedCategory !== "Semua" && item.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay =
          `${item.title} ${item.description} ${item.category} ${item.fileName} ${item.fileType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [docs, searchQuery, selectedCategory]);

  const hasActiveFilter =
    selectedCategory !== "Semua" || searchQuery.trim().length > 0;

  async function trackDownload(id: string) {
    setTrackingId(id);
    setDocs((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, downloadCount: d.downloadCount + 1 } : d
      )
    );
    try {
      const res = await fetch(`/api/documents/${id}/download`, {
        method: "POST",
        keepalive: true,
      });
      if (res.ok) {
        const json = await res.json().catch(() => null);
        if (typeof json?.downloadCount === "number") {
          setDocs((prev) =>
            prev.map((d) =>
              d.id === id ? { ...d, downloadCount: json.downloadCount } : d
            )
          );
        }
      }
    } catch {
      // Optimistic count already updated
    } finally {
      setTrackingId(null);
    }
  }

  return (
    <div className="pb-16">
      {/* Header - Clean Editorial Warm White */}
      <section className="relative overflow-hidden border-b border-line bg-canvas-warm py-10 text-ink sm:py-14">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 90% 10%, rgba(250, 204, 21, 0.24) 0%, rgba(254, 249, 195, 0.16) 28%, transparent 56%), radial-gradient(circle at 6% 92%, rgba(250, 204, 21, 0.08) 0%, transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-primary-soft px-3.5 py-1 text-xs font-bold tracking-wider text-accent-hover uppercase">
                <FolderOpen className="h-3.5 w-3.5 text-accent" />
                Arsip Dokumen Resmi
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Pusat Unduhan PD IPM Jember
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
                Unduh formulir administrasi, panduan organisasi, modul
                perkaderan Taruna Melati, SK &amp; regulasi, materi kajian,
                serta aset desain resmi IPM Kabupaten Jember.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:w-auto">
              <div className="rounded-2xl border border-line bg-white px-4 py-3.5 shadow-2xs">
                <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  Total Dokumen
                </p>
                <p className="mt-1 text-2xl font-extrabold text-accent">
                  {docs.length}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-white px-4 py-3.5 shadow-2xs">
                <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  Total Unduhan
                </p>
                <p className="mt-1 text-2xl font-extrabold text-accent">
                  {totalDownloads}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Category Filters */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul dokumen, deskripsi, atau nama file..."
              aria-label="Cari dokumen"
              className="w-full rounded-xl border border-line-strong bg-canvas py-2.5 pr-4 pl-10 text-sm text-ink outline-none focus:border-accent focus:bg-white focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("Semua")}
              className={`min-h-[34px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                selectedCategory === "Semua"
                  ? "bg-primary text-ink shadow-2xs"
                  : "border border-line bg-canvas text-ink-muted hover:border-primary hover:text-ink"
              }`}
            >
              Semua ({docs.length})
            </button>

            {DOCUMENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[34px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedCategory === cat
                    ? "bg-primary text-ink shadow-2xs"
                    : "border border-line bg-canvas text-ink-muted hover:border-primary hover:text-ink"
                }`}
              >
                {cat} ({categoryCounts.get(cat) || 0})
              </button>
            ))}
          </div>

          {hasActiveFilter && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
              <span>
                Menampilkan{" "}
                <strong className="text-ink">{filteredDocs.length}</strong>{" "}
                dokumen
                {selectedCategory !== "Semua"
                  ? ` pada kategori "${selectedCategory}"`
                  : ""}
                {searchQuery.trim()
                  ? ` untuk pencarian "${searchQuery.trim()}"`
                  : ""}
                .
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("Semua");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-1 font-bold text-accent hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filter
              </button>
            </div>
          )}
        </div>

        {/* Documents Grid */}
        <div className="mt-8">
          {filteredDocs.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDocs.map((doc) => (
                <article
                  key={doc.id}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-zinc-900/5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex rounded-full border border-amber-200/80 bg-accent-soft px-3 py-1 text-[11px] font-bold text-accent-hover">
                        {doc.category}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-dark px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-primary uppercase">
                        {doc.fileType}
                      </span>
                    </div>

                    <div className="mt-4 flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
                        <FileTypeIcon fileType={doc.fileType} />
                      </div>
                      <h2 className="min-w-0 break-words font-serif text-lg font-bold leading-snug text-ink">
                        {doc.title}
                      </h2>
                    </div>

                    <p className="mt-3 break-words text-sm leading-relaxed text-ink-muted">
                      {doc.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-line pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                      <span className="max-w-full truncate font-medium text-ink">
                        {doc.fileName}
                      </span>
                      <span className="shrink-0 font-semibold">
                        {formatFileSize(doc.fileSize)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                      <span>Diunggah {formatDateID(doc.createdAt)}</span>
                      <span className="font-bold text-accent">
                        {doc.downloadCount} unduhan
                      </span>
                    </div>

                    <a
                      href={doc.fileUrl}
                      download={doc.fileName}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackDownload(doc.id)}
                      aria-disabled={trackingId === doc.id}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover"
                    >
                      <Download className="h-4 w-4" />
                      Unduh Dokumen
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-line bg-white p-10 text-center sm:p-12">
              <p className="text-base font-bold text-ink">
                Belum ada dokumen yang cocok dengan pencarian Anda.
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Coba ubah kata kunci atau pilih kategori dokumen lain.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("Semua");
                    setSearchQuery("");
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-ink hover:bg-primary-hover"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tampilkan Semua Dokumen
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
