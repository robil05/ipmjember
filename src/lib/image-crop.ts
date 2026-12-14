export type AspectPresetKey = "1:1" | "16:9" | "16:7" | "4:3" | "3:4";
export type CropFitMode = "cover" | "contain";
export type CropRotation = 0 | 90 | 180 | 270;

export interface CropTransform {
  rotation: CropRotation;
  zoom: number;
  offsetXNorm: number;
  offsetYNorm: number;
  fitMode: CropFitMode;
  bgColor: string;
}

export interface AspectPresetMeta {
  key: AspectPresetKey;
  label: string;
  ratio: number;
  outW: number;
  outH: number;
}

export const ASPECT_PRESETS: Record<AspectPresetKey, AspectPresetMeta> = {
  "1:1": {
    key: "1:1",
    label: "1:1 Persegi",
    ratio: 1,
    outW: 1080,
    outH: 1080,
  },
  "16:9": {
    key: "16:9",
    label: "16:9 Sampul",
    ratio: 16 / 9,
    outW: 1280,
    outH: 720,
  },
  "16:7": {
    key: "16:7",
    label: "16:7 Banner",
    ratio: 16 / 7,
    outW: 1280,
    outH: 560,
  },
  "4:3": {
    key: "4:3",
    label: "4:3 Standar",
    ratio: 4 / 3,
    outW: 1200,
    outH: 900,
  },
  "3:4": {
    key: "3:4",
    label: "3:4 Potret",
    ratio: 3 / 4,
    outW: 900,
    outH: 1200,
  },
};

export const DEFAULT_CROP_TRANSFORM: CropTransform = {
  rotation: 0,
  zoom: 1,
  offsetXNorm: 0,
  offsetYNorm: 0,
  fitMode: "cover",
  bgColor: "#18181B",
};

function computeEffectiveScale(params: {
  natW: number;
  natH: number;
  outW: number;
  outH: number;
  rotation: CropRotation;
  zoom: number;
  fitMode: CropFitMode;
}) {
  const { natW, natH, outW, outH, rotation, zoom, fitMode } = params;
  const effW = rotation % 180 !== 0 ? natH : natW;
  const effH = rotation % 180 !== 0 ? natW : natH;
  const baseScale =
    fitMode === "cover"
      ? Math.max(outW / effW, outH / effH)
      : Math.min(outW / effW, outH / effH);
  const scale = baseScale * zoom;
  return { effW, effH, baseScale, scale };
}

/** Clamp normalized pan offsets so cover crops never show blank gaps and contain fits stay in frame. */
export function clampCropOffset(params: {
  natW: number;
  natH: number;
  outW: number;
  outH: number;
  rotation: CropRotation;
  zoom: number;
  fitMode: CropFitMode;
  offsetXNorm: number;
  offsetYNorm: number;
}): { offsetXNorm: number; offsetYNorm: number } {
  const { natW, natH, outW, outH, offsetXNorm, offsetYNorm } = params;
  if (natW <= 0 || natH <= 0 || outW <= 0 || outH <= 0) {
    return { offsetXNorm: 0, offsetYNorm: 0 };
  }

  const { effW, effH, scale } = computeEffectiveScale(params);
  const drawnWRatio = (effW * scale) / outW;
  const drawnHRatio = (effH * scale) / outH;

  const maxNormX = Math.abs(drawnWRatio - 1) / 2;
  const maxNormY = Math.abs(drawnHRatio - 1) / 2;

  return {
    offsetXNorm: Math.max(-maxNormX, Math.min(maxNormX, offsetXNorm)) || 0,
    offsetYNorm: Math.max(-maxNormY, Math.min(maxNormY, offsetYNorm)) || 0,
  };
}

export function renderCroppedCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  outW: number,
  outH: number,
  transform: CropTransform
): void {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (natW <= 0 || natH <= 0 || outW <= 0 || outH <= 0) return;

  const { offsetXNorm, offsetYNorm } = clampCropOffset({
    natW,
    natH,
    outW,
    outH,
    rotation: transform.rotation,
    zoom: transform.zoom,
    fitMode: transform.fitMode,
    offsetXNorm: transform.offsetXNorm,
    offsetYNorm: transform.offsetYNorm,
  });

  const { scale } = computeEffectiveScale({
    natW,
    natH,
    outW,
    outH,
    rotation: transform.rotation,
    zoom: transform.zoom,
    fitMode: transform.fitMode,
  });

  ctx.save();
  ctx.fillStyle = transform.bgColor;
  ctx.fillRect(0, 0, outW, outH);

  ctx.translate(outW / 2 + offsetXNorm * outW, outH / 2 + offsetYNorm * outH);
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.scale(scale, scale);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, -natW / 2, -natH / 2, natW, natH);
  ctx.restore();
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

const TARGET_MAX_BYTES = 2.6 * 1024 * 1024;

export async function exportCroppedImageBlob(
  img: HTMLImageElement,
  outW: number,
  outH: number,
  transform: CropTransform
): Promise<{ blob: Blob; filename: string }> {
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser tidak mendukung pemrosesan kanvas 2D.");
  }

  renderCroppedCanvas(ctx, img, outW, outH, transform);

  let blob = await canvasToBlob(canvas, "image/webp", 0.86);
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/jpeg", 0.88);
  }

  if (!blob) {
    throw new Error("Gagal mengonversi foto hasil penyesuaian.");
  }

  if (blob.size > TARGET_MAX_BYTES) {
    const compressed = await canvasToBlob(canvas, blob.type, 0.74);
    if (compressed) {
      blob = compressed;
    }
  }

  return {
    blob,
    filename:
      blob.type === "image/webp"
        ? "foto-disesuaikan.webp"
        : "foto-disesuaikan.jpg",
  };
}
