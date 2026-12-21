"use client";

import { PortalImage } from "@/components/PortalImage";
import {
  AlertTriangle,
  Crop,
  ImagePlus,
  UploadCloud,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import { COVER_PRESETS } from "@/lib/constants";
import type { AspectPresetKey } from "@/lib/image-crop";

const ALLOWED_INPUT_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_RAW_BYTES = 15 * 1024 * 1024; // 15 MB raw input before canvas resize/export

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  allowUpload?: boolean;
  showPresets?: boolean;
  variant?: "cover" | "avatar";
  defaultAspect?: AspectPresetKey;
}

export function ImageUploadField({
  label = "Gambar Sampul",
  value,
  onChange,
  allowUpload = true,
  showPresets = true,
  variant = "cover",
  defaultAspect,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cropSession, setCropSession] = useState<{
    url: string;
    isObjectUrl: boolean;
  } | null>(null);

  const previewBroken = Boolean(value && brokenUrl === value);
  const resolvedAspect: AspectPresetKey =
    defaultAspect ?? (variant === "avatar" ? "1:1" : "16:9");

  useEffect(() => {
    return () => {
      if (cropSession?.isObjectUrl) {
        URL.revokeObjectURL(cropSession.url);
      }
    };
  }, [cropSession]);

  function openCropForFile(file: File) {
    setError(null);
    if (file.type && !ALLOWED_INPUT_TYPES.has(file.type)) {
      setError("Format gambar hanya mendukung JPG, PNG, atau WebP.");
      return;
    }
    if (file.size === 0 || file.size > MAX_RAW_BYTES) {
      setError("Ukuran file mentah maksimal 15 MB sebelum disesuaikan.");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setCropSession({ url: objectUrl, isObjectUrl: true });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    openCropForFile(file);
  }

  async function uploadAdjustedFile(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(json?.error || "Gagal mengunggah gambar.");
    }
    setBrokenUrl(null);
    setError(null);
    onChange(json.url);
    setCropSession(null);
  }

  return (
    <div
      className={`space-y-3 rounded-2xl transition ${
        isDragging ? "ring-2 ring-primary bg-accent-soft/50 p-3 -m-3" : ""
      }`}
      onDragOver={(e) => {
        if (!allowUpload) return;
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (!allowUpload) return;
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsDragging(false);
        }
      }}
      onDrop={(e) => {
        if (!allowUpload) return;
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) openCropForFile(file);
      }}
    >
      <label className="block text-sm font-semibold text-ink">{label}</label>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setError(null);
            onChange(e.target.value);
          }}
          placeholder={
            variant === "avatar"
              ? "https://... atau klik Unggah Foto"
              : "/images/banner-rakerda.svg atau https://..."
          }
          className="min-w-0 flex-1 rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover sm:w-auto"
            >
              <ImagePlus className="h-4 w-4" />
              Unggah Foto
            </button>
          </>
        )}

        {allowUpload && value && !previewBroken && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setCropSession({ url: value, isObjectUrl: false });
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-xs font-bold text-ink transition hover:border-primary hover:bg-accent-soft sm:w-auto"
          >
            <Crop className="h-4 w-4 text-accent" />
            Sesuaikan
          </button>
        )}

        {value && (
          <button
            type="button"
            onClick={() => {
              setBrokenUrl(null);
              onChange("");
            }}
            className="inline-flex w-full items-center justify-center gap-1 rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-semibold text-ink-muted hover:bg-zinc-200 sm:w-auto"
            title="Hapus gambar"
          >
            <X className="h-4 w-4" />
            Hapus
          </button>
        )}
      </div>

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

      {showPresets && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-ink-muted">
            Atau pilih ilustrasi resmi PD IPM Jember:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {COVER_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  setBrokenUrl(null);
                  onChange(preset.url);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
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

      {!value && allowUpload && (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-line-strong bg-canvas/70 px-3.5 py-2.5 text-xs text-ink-muted">
          <UploadCloud className="h-4 w-4 shrink-0 text-accent" />
          <span>
            Seret foto JPG/PNG/WebP ke sini atau klik <strong>Unggah Foto</strong>{" "}
            untuk menggeser, memutar, dan menyesuaikan bingkai sebelum tersimpan.
          </span>
        </div>
      )}

      {value &&
        (previewBroken ? (
          <div className="overflow-hidden rounded-xl border border-line bg-canvas">
            <div className="flex items-center gap-2.5 p-4 text-xs font-medium text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
              <span>
                Gambar tidak dapat dimuat dari tautan ini. Periksa kembali URL
                atau unggah ulang gambar.
              </span>
            </div>
          </div>
        ) : variant === "avatar" ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-canvas p-4 sm:flex-row">
            <PortalImage width={96} height={96} sizes="96px"
              src={value}
              alt="Pratinjau foto profil"
              referrerPolicy="no-referrer"
              onError={() => setBrokenUrl(value)}
              onLoad={() => setBrokenUrl(null)}
              className="h-24 w-24 shrink-0 rounded-full object-cover ring-4 ring-primary-soft sm:h-28 sm:w-28"
            />
            <div className="space-y-2 text-center sm:text-left">
              <p className="text-xs font-medium leading-relaxed text-ink-muted">
                Foto profil tampil berbentuk lingkaran di kartu pimpinan,
                artikel, dan halaman penulis.
              </p>
              {allowUpload && (
                <button
                  type="button"
                  onClick={() =>
                    setCropSession({ url: value, isObjectUrl: false })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:border-primary hover:bg-accent-soft"
                >
                  <Crop className="h-3.5 w-3.5 text-accent" />
                  Sesuaikan Foto
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-line bg-canvas">
            <PortalImage width={1200} height={600} sizes="(min-width: 1200px) 1200px, 100vw"
              src={value}
              alt="Pratinjau gambar sampul"
              referrerPolicy="no-referrer"
              onError={() => setBrokenUrl(value)}
              onLoad={() => setBrokenUrl(null)}
              className="max-h-56 w-full object-cover"
            />
          </div>
        ))}

      {cropSession && (
        <ImageCropperModal
          key={cropSession.url}
          sourceUrl={cropSession.url}
          title={
            variant === "avatar"
              ? "Sesuaikan Foto Profil"
              : "Sesuaikan Gambar Sampul"
          }
          cropShape={variant === "avatar" ? "round" : "rect"}
          initialAspect={resolvedAspect}
          allowAspectChange={variant === "cover"}
          exportSizeOverride={
            variant === "avatar" ? { width: 600, height: 600 } : undefined
          }
          onCancel={() => setCropSession(null)}
          onConfirm={uploadAdjustedFile}
        />
      )}
    </div>
  );
}
