"use client";

import {
  AlertTriangle,
  Check,
  Loader2,
  Maximize2,
  Minimize2,
  Move,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ASPECT_PRESETS,
  DEFAULT_CROP_TRANSFORM,
  clampCropOffset,
  exportCroppedImageBlob,
  renderCroppedCanvas,
  type AspectPresetKey,
  type CropRotation,
  type CropTransform,
} from "@/lib/image-crop";

interface ImageCropperModalProps {
  sourceUrl: string;
  title?: string;
  cropShape: "round" | "rect";
  initialAspect: AspectPresetKey;
  allowAspectChange: boolean;
  exportSizeOverride?: { width: number; height: number };
  onCancel: () => void;
  onConfirm: (file: File) => Promise<void>;
}

const ASPECT_ORDER: AspectPresetKey[] = ["16:9", "16:7", "4:3", "1:1", "3:4"];

function clampZoom(z: number): number {
  return Math.max(1, Math.min(3, Math.round(z * 100) / 100));
}

export function ImageCropperModal({
  sourceUrl,
  title = "Sesuaikan Foto",
  cropShape,
  initialAspect,
  allowAspectChange,
  exportSizeOverride,
  onCancel,
  onConfirm,
}: ImageCropperModalProps) {
  const [aspect, setAspect] = useState<AspectPresetKey>(initialAspect);
  const [transform, setTransform] = useState<CropTransform>(
    DEFAULT_CROP_TRANSFORM
  );
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  const transformRef = useRef(transform);
  const submittingRef = useRef(submitting);

  useEffect(() => {
    transformRef.current = transform;
  }, [transform]);

  useEffect(() => {
    submittingRef.current = submitting;
  }, [submitting]);

  const preset = ASPECT_PRESETS[aspect];
  const outWidth =
    exportSizeOverride && aspect === initialAspect
      ? exportSizeOverride.width
      : preset.outW;
  const outHeight =
    exportSizeOverride && aspect === initialAspect
      ? exportSizeOverride.height
      : preset.outH;

  // Lock body scroll and close on Escape while modal is mounted.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submittingRef.current) {
        onCancel();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCancel]);

  // Load source image safely; state updates occur only inside async callbacks.
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    if (!sourceUrl.startsWith("blob:") && !sourceUrl.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }

    img.onload = () => {
      if (!cancelled) {
        setLoadedImg(img);
        setLoadError(null);
      }
    };

    img.onerror = () => {
      if (!cancelled) {
        setLoadedImg(null);
        setLoadError(
          "Foto gagal dimuat untuk disesuaikan (atau diblokir izin lintas-domain). Silakan pilih atau unggah file foto dari perangkat Anda."
        );
      }
    };

    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  // Track responsive stage pixel dimensions.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [aspect, loadedImg]);

  // Draw live preview onto canvas with DPR scaling.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg || stageSize.width <= 0 || stageSize.height <= 0) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(stageSize.width * dpr));
    canvas.height = Math.max(1, Math.round(stageSize.height * dpr));

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderCroppedCanvas(ctx, loadedImg, stageSize.width, stageSize.height, transform);
  }, [loadedImg, stageSize.width, stageSize.height, transform]);

  const applyTransformUpdate = useCallback(
    (
      updater: (prev: CropTransform) => CropTransform,
      targetAspect: AspectPresetKey = aspect
    ) => {
      const targetPreset = ASPECT_PRESETS[targetAspect];
      const targetOutW =
        exportSizeOverride && targetAspect === initialAspect
          ? exportSizeOverride.width
          : targetPreset.outW;
      const targetOutH =
        exportSizeOverride && targetAspect === initialAspect
          ? exportSizeOverride.height
          : targetPreset.outH;

      setTransform((prev) => {
        const next = updater(prev);
        if (!loadedImg) return next;
        const clamped = clampCropOffset({
          natW: loadedImg.naturalWidth || loadedImg.width,
          natH: loadedImg.naturalHeight || loadedImg.height,
          outW: targetOutW,
          outH: targetOutH,
          rotation: next.rotation,
          zoom: next.zoom,
          fitMode: next.fitMode,
          offsetXNorm: next.offsetXNorm,
          offsetYNorm: next.offsetYNorm,
        });
        return { ...next, ...clamped };
      });
    },
    [aspect, exportSizeOverride, initialAspect, loadedImg]
  );

  // Wheel zoom with passive: false so scrolling the modal does not jump.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !loadedImg) return;

    function handleWheel(e: WheelEvent) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      applyTransformUpdate((prev) => ({
        ...prev,
        zoom: clampZoom(prev.zoom + delta),
      }));
    }

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [applyTransformUpdate, loadedImg]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!loadedImg || submitting) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore environments where pointer capture is unavailable
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      lastPointRef.current = { x: e.clientX, y: e.clientY };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = { dist, zoom: transformRef.current.zoom };
      lastPointRef.current = null;
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(e.pointerId) || !loadedImg) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size >= 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (pinchStartRef.current.dist > 0) {
        const nextZoom = clampZoom(
          pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist)
        );
        applyTransformUpdate((prev) => ({ ...prev, zoom: nextZoom }));
      }
      return;
    }

    if (
      pointersRef.current.size === 1 &&
      lastPointRef.current &&
      stageSize.width > 0 &&
      stageSize.height > 0
    ) {
      const dx = e.clientX - lastPointRef.current.x;
      const dy = e.clientY - lastPointRef.current.y;
      lastPointRef.current = { x: e.clientX, y: e.clientY };
      const deltaNormX = dx / stageSize.width;
      const deltaNormY = dy / stageSize.height;

      applyTransformUpdate((prev) => ({
        ...prev,
        offsetXNorm: prev.offsetXNorm + deltaNormX,
        offsetYNorm: prev.offsetYNorm + deltaNormY,
      }));
    }
  }

  function handlePointerRelease(e: React.PointerEvent<HTMLDivElement>) {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 1) {
      const remaining = Array.from(pointersRef.current.values())[0];
      lastPointRef.current = { x: remaining.x, y: remaining.y };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 0) {
      lastPointRef.current = null;
      pinchStartRef.current = null;
    }
  }

  function rotateBy(deltaDeg: -90 | 90) {
    applyTransformUpdate((prev) => {
      const nextRot = (((prev.rotation + deltaDeg) % 360 + 360) %
        360) as CropRotation;
      return { ...prev, rotation: nextRot };
    });
  }

  function handleAspectChange(nextKey: AspectPresetKey) {
    setAspect(nextKey);
    applyTransformUpdate(
      (prev) => ({ ...prev, offsetXNorm: 0, offsetYNorm: 0 }),
      nextKey
    );
  }

  function handleReset() {
    setAspect(initialAspect);
    setTransform(DEFAULT_CROP_TRANSFORM);
    setSubmitError(null);
  }

  async function handleConfirmClick() {
    if (!loadedImg || submitting) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const { blob, filename } = await exportCroppedImageBlob(
        loadedImg,
        outWidth,
        outHeight,
        transform
      );
      const croppedFile = new File([blob], filename, { type: blob.type });
      await onConfirm(croppedFile);
    } catch (err) {
      const isSecurity =
        err instanceof DOMException && err.name === "SecurityError";
      setSubmitError(
        isSecurity
          ? "Foto dari tautan luar tidak diizinkan diproses oleh browser. Silakan unggah ulang foto langsung dari perangkat Anda."
          : err instanceof Error
            ? err.message
            : "Gagal menyimpan dan mengunggah foto."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={() => {
        if (!submitting) onCancel();
      }}
    >
      <div
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-white p-4 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-ink sm:text-xl">
              {title}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
              <Move className="h-3.5 w-3.5 shrink-0 text-accent" />
              Geser posisi foto, perbesar dengan slider atau cubitan jari, dan
              putar sesuai kebutuhan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!submitting) onCancel();
            }}
            disabled={submitting}
            aria-label="Tutup editor foto"
            className="rounded-xl p-1.5 text-ink-muted transition hover:bg-canvas hover:text-ink disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Interactive Stage */}
        <div className="mt-4 rounded-2xl border border-line bg-zinc-950 p-2 sm:p-3">
          {loadError ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 p-6 text-center text-sm text-red-200">
              <AlertTriangle className="h-7 w-7 text-amber-400" />
              <p className="max-w-md leading-relaxed">{loadError}</p>
            </div>
          ) : (
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              style={{
                aspectRatio: String(preset.ratio),
                maxWidth: `min(100%, calc(44dvh * ${preset.ratio.toFixed(4)}))`,
              }}
              className="relative mx-auto w-full touch-none select-none overflow-hidden rounded-xl bg-zinc-900 cursor-grab active:cursor-grabbing"
            >
              {!loadedImg ? (
                <div className="flex h-full min-h-[180px] items-center justify-center gap-2 text-xs font-medium text-zinc-300">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Memuat foto...
                </div>
              ) : (
                <>
                  <canvas
                    ref={canvasRef}
                    className="block h-full w-full"
                  />

                  {cropShape === "round" ? (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div
                        className="h-full w-full rounded-full border-2 border-primary/90"
                        style={{
                          boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.56)",
                        }}
                      />
                    </div>
                  ) : (
                    <div className="pointer-events-none absolute inset-0 border border-white/40">
                      <div className="absolute inset-y-0 left-1/3 w-px bg-white/20" />
                      <div className="absolute inset-y-0 left-2/3 w-px bg-white/20" />
                      <div className="absolute inset-x-0 top-1/3 h-px bg-white/20" />
                      <div className="absolute inset-x-0 top-2/3 h-px bg-white/20" />
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Zoom Controls */}
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-canvas px-3 py-2.5">
            <button
              type="button"
              onClick={() =>
                applyTransformUpdate((prev) => ({
                  ...prev,
                  zoom: clampZoom(prev.zoom - 0.15),
                }))
              }
              disabled={!loadedImg || submitting}
              aria-label="Perkecil foto"
              className="rounded-lg p-1.5 text-ink transition hover:bg-white disabled:opacity-40"
            >
              <ZoomOut className="h-4 w-4" />
            </button>

            <input
              type="range"
              min={1}
              max={3}
              step={0.02}
              value={transform.zoom}
              disabled={!loadedImg || submitting}
              onChange={(e) => {
                const nextZoom = Number(e.target.value);
                applyTransformUpdate((prev) => ({ ...prev, zoom: nextZoom }));
              }}
              aria-label="Tingkat perbesaran foto"
              className="h-2 flex-1 cursor-pointer accent-accent"
            />

            <button
              type="button"
              onClick={() =>
                applyTransformUpdate((prev) => ({
                  ...prev,
                  zoom: clampZoom(prev.zoom + 0.15),
                }))
              }
              disabled={!loadedImg || submitting}
              aria-label="Perbesar foto"
              className="rounded-lg p-1.5 text-ink transition hover:bg-white disabled:opacity-40"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <span className="w-12 shrink-0 text-right text-xs font-extrabold tabular-nums text-ink">
              {Math.round(transform.zoom * 100)}%
            </span>
          </div>

          {/* Aspect Ratio Chips */}
          {allowAspectChange && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-ink-muted">Rasio Bingkai</p>
              <div className="flex flex-wrap gap-1.5">
                {ASPECT_ORDER.map((key) => {
                  const meta = ASPECT_PRESETS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={!loadedImg || submitting}
                      onClick={() => handleAspectChange(key)}
                      className={`min-h-[34px] rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        aspect === key
                          ? "border-dark bg-primary text-ink"
                          : "border-line bg-white text-ink-muted hover:border-primary hover:text-ink"
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Rotate, Fit Mode, Background & Reset Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!loadedImg || submitting}
              onClick={() => rotateBy(-90)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-primary disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5 text-accent" />
              Putar Kiri
            </button>

            <button
              type="button"
              disabled={!loadedImg || submitting}
              onClick={() => rotateBy(90)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-primary disabled:opacity-50"
            >
              <RotateCw className="h-3.5 w-3.5 text-accent" />
              Putar Kanan
            </button>

            <button
              type="button"
              disabled={!loadedImg || submitting}
              onClick={() =>
                applyTransformUpdate((prev) => ({
                  ...prev,
                  fitMode: prev.fitMode === "cover" ? "contain" : "cover",
                  zoom: 1,
                  offsetXNorm: 0,
                  offsetYNorm: 0,
                }))
              }
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                transform.fitMode === "contain"
                  ? "border-dark bg-primary-soft text-accent-hover"
                  : "border-line bg-white text-ink hover:border-primary"
              }`}
            >
              {transform.fitMode === "cover" ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5 text-accent" />
                  Muat Utuh
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5 text-accent" />
                  Isi Penuh
                </>
              )}
            </button>

            {transform.fitMode === "contain" && (
              <button
                type="button"
                disabled={!loadedImg || submitting}
                onClick={() =>
                  setTransform((prev) => ({
                    ...prev,
                    bgColor: prev.bgColor === "#18181B" ? "#FFFDF5" : "#18181B",
                  }))
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-primary disabled:opacity-50"
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-zinc-400"
                  style={{ backgroundColor: transform.bgColor }}
                />
                {transform.bgColor === "#18181B" ? "Latar Gelap" : "Latar Terang"}
              </button>
            )}

            <button
              type="button"
              disabled={!loadedImg || submitting}
              onClick={handleReset}
              className="ml-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted transition hover:bg-zinc-200/70 hover:text-ink disabled:opacity-50"
            >
              Reset
            </button>
          </div>
        </div>

        {submitError && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="inline-flex w-full items-center justify-center rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-50 sm:w-auto"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!loadedImg || submitting}
            onClick={handleConfirmClick}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            {submitting ? "Mengunggah..." : "Simpan & Unggah Foto"}
          </button>
        </div>
      </div>
    </div>
  );
}
