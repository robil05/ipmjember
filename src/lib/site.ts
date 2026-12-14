export const DEFAULT_SITE_URL = "https://pdipmjember.vercel.app";
export const DEFAULT_OG_IMAGE = "/images/logo-ipm-jember.png";

/** Resolve canonical public origin from env with safe HTTPS fallback. */
export function getSiteUrl(): string {
  const raw = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    DEFAULT_SITE_URL
  )
    .trim()
    .replace(/\/+$/, "");

  if (/^https?:\/\/[^/\s]+/i.test(raw)) {
    return raw;
  }
  return DEFAULT_SITE_URL;
}

/** Return raster/non-SVG image URL for Open Graph previews, falling back to PNG logo. */
export function resolveOgImage(imageUrl?: string | null): string {
  const trimmed = imageUrl?.trim();
  if (!trimmed) return DEFAULT_OG_IMAGE;

  const cleanPath = trimmed.split("?")[0].split("#")[0].toLowerCase();
  if (cleanPath.endsWith(".svg")) {
    return DEFAULT_OG_IMAGE;
  }
  return trimmed;
}

export function buildInstagramUrl(handle: string): string {
  const clean = handle
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "");
  return `https://instagram.com/${clean || "pdipmjember"}`;
}

export function buildWhatsAppUrl(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (!digits) return "https://wa.me/6285234001961";
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits;
  return `https://wa.me/${normalized}`;
}

export function buildGoogleMapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
}
