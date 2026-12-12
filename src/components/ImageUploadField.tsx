"use client";

import { ImagePlus, Loader2, Sparkles, X } from "lucide-react";
import { useRef, useState } from "react";
import { COVER_PRESETS } from "@/lib/constants";

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  allowUpload?: boolean;
  showPresets?: boolean;
}

export function ImageUploadField({
  label = "Gambar Sampul",
  value,
  onChange,
  allowUpload = true,
  showPresets = true,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal mengunggah gambar.");
      } else {
        onChange(json.url);
      }
    } catch {
      setError("Terjadi kesalahan saat mengunggah gambar.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-ink">{label}</label>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/banner-rakerda.svg atau https://..."
          className="flex-1 rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
        />
        {allowUpload && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
              {uploading ? "Mengunggah..." : "Unggah Foto"}
            </button>
          </>
        )}
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-semibold text-ink-muted hover:bg-zinc-200"
            title="Hapus gambar"
          >
            <X className="h-4 w-4" />
            Hapus
          </button>
        )}
      </div>

      {error && (
        <p className="text-xs font-semibold text-red-600">{error}</p>
      )}

      {showPresets && (
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Atau pilih ilustrasi resmi PD IPM Jember:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {COVER_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => onChange(preset.url)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  value === preset.url
                    ? "border-dark bg-primary text-ink"
                    : "border-line bg-white text-ink-muted hover:border-primary hover:text-ink"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {value && (
        <div className="overflow-hidden rounded-xl border border-line bg-canvas">
          <img
            src={value}
            alt="Pratinjau gambar sampul"
            className="h-44 w-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
