export type ContentStatus = "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED";
export type UserRole = "ADMIN" | "EDITOR" | "USER";
export type ArticleType = "BERITA" | "OPINI";

export function normalizeUserRole(role?: string | null): UserRole {
  return role === "ADMIN" || role === "EDITOR" ? role : "USER";
}

export const PENGURUS_HARIAN_ROLES = [
  "Ketua Umum",
  "Sekretaris Umum",
  "Bendahara Umum",
  "Bendahara 1",
] as const;

export const BIDANG_OPTIONS = [
  "Bidang Pengurus Harian",
  "Bidang Organisasi",
  "Bidang Perkaderan",
  "Bidang Kajian Dakwah Islam (KDI)",
  "Bidang Pengkajian Ilmu Pengetahuan (PIP)",
  "Bidang Advokasi dan Kebijakan Publik",
  "Bidang Lingkungan Hidup",
  "Bidang Seni Budaya",
  "Bidang Pengarusutamaan Gender (PUG)",
  "Bidang Pengembangan Prestasi Keolahragaan (PPK)",
  "Bidang Ekonomi Kreatif (Ekraf)",
] as const;

const LEGACY_BIDANG_MAP: Record<string, string> = {
  "Pimpinan Harian": "Bidang Pengurus Harian",
  "Bidang Ipmawati": "Bidang Pengarusutamaan Gender (PUG)",
  "Bidang Pengembangan Kreativitas dan Kewirausahaan (PKK)":
    "Bidang Ekonomi Kreatif (Ekraf)",
  "Bidang Apresiasi Seni, Budaya, dan Olahraga (ASBO)": "Bidang Seni Budaya",
};

/** Normalize legacy bidang names stored in existing DB rows. */
export function normalizeBidangName(bidang?: string | null): string {
  const trimmed = bidang?.trim() || "";
  if (!trimmed) return "";
  return LEGACY_BIDANG_MAP[trimmed] ?? trimmed;
}

export const BIDANG_DETAILS = [
  {
    name: "Organisasi",
    fullName: "Bidang Organisasi",
    summary:
      "Penguatan kelembagaan, administrasi, dan tata kelola organisasi.",
  },
  {
    name: "Perkaderan",
    fullName: "Bidang Perkaderan",
    summary:
      "Pembinaan dan pengkaderan pelajar/remaja agar memiliki kapasitas kepemimpinan.",
  },
  {
    name: "KDI",
    fullName: "Bidang Kajian Dakwah Islam (KDI)",
    summary: "Penguatan pemahaman keislaman dan dakwah pelajar.",
  },
  {
    name: "PIP",
    fullName: "Bidang Pengkajian Ilmu Pengetahuan (PIP)",
    summary: "Pengembangan tradisi intelektual, riset, dan literasi.",
  },
  {
    name: "Advokasi",
    fullName: "Bidang Advokasi dan Kebijakan Publik",
    summary:
      "Pendampingan isu pelajar serta respons terhadap kebijakan publik.",
  },
  {
    name: "Lingkungan Hidup",
    fullName: "Bidang Lingkungan Hidup",
    summary: "Kepedulian dan aksi pelestarian lingkungan.",
  },
  {
    name: "Seni Budaya",
    fullName: "Bidang Seni Budaya",
    summary: "Pengembangan apresiasi dan kreasi seni serta budaya.",
  },
  {
    name: "PUG",
    fullName: "Bidang Pengarusutamaan Gender (PUG)",
    summary:
      "Transformasi dari Bidang Ipmawati yang berfokus pada gerakan kesetaraan gender serta perlindungan hak perempuan dan anak di kalangan pelajar.",
  },
  {
    name: "PPK",
    fullName: "Bidang Pengembangan Prestasi Keolahragaan (PPK)",
    summary:
      "Pembinaan minat, bakat, serta pengembangan prestasi olahraga di kalangan pelajar.",
  },
  {
    name: "Ekraf",
    fullName: "Bidang Ekonomi Kreatif (Ekraf)",
    summary:
      "Transformasi dari Bidang Pengembangan Kreativitas dan Kewirausahaan (PKK) yang berfokus pada pengembangan jiwa kewirausahaan, inovasi karya, dan kemandirian ekonomi pelajar.",
  },
] as const;

export const BERITA_CATEGORIES = [
  "Organisasi",
  "Perkaderan",
  "Literasi & PIP",
  "Dakwah Pelajar",
  "Sosial & Lingkungan",
  "Prestasi & Ranting",
] as const;

export const OPINI_CATEGORIES = [
  "Pendidikan",
  "Keislaman & Dakwah",
  "Literasi & Budaya",
  "Sosial & Kebangsaan",
  "Ekologi Pelajar",
  "Refleksi Kader",
] as const;

export const AGENDA_CATEGORIES = [
  "Perkaderan",
  "Kajian & Diskusi",
  "Musyawarah & Rapat",
  "Pelatihan & Workshop",
  "Aksi Sosial",
  "Seni & Olahraga",
] as const;

export const DOCUMENT_CATEGORIES = [
  "Formulir",
  "Panduan",
  "Modul Perkaderan",
  "SK & Regulasi",
  "Desain & Logo",
  "Materi Kajian",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const ADUAN_CATEGORIES = [
  "Curhat & Kesehatan Mental",
  "Perundungan (Bullying)",
  "Masalah Sekolah / Akademik",
  "Keluarga & Pertemanan",
  "Advokasi Hak Pelajar",
  "Lainnya",
] as const;

export type AduanCategory = (typeof ADUAN_CATEGORIES)[number];
export type AduanStatus = "BARU" | "DITANGGAPI" | "SELESAI";
export type AduanSenderType = "PELAJAR" | "ADMIN";

export const ADUAN_STATUS_META: Record<
  AduanStatus,
  { label: string; adminLabel: string; badgeClass: string }
> = {
  BARU: {
    label: "Menunggu Balasan",
    adminLabel: "Baru",
    badgeClass: "bg-primary-soft text-accent-hover border-amber-300",
  },
  DITANGGAPI: {
    label: "Sudah Dibalas",
    adminLabel: "Ditanggapi",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  SELESAI: {
    label: "Selesai",
    adminLabel: "Selesai",
    badgeClass: "bg-zinc-100 text-zinc-700 border-line",
  },
};

export const STATUS_META: Record<
  ContentStatus,
  { label: string; description: string; badgeClass: string }
> = {
  DRAFT: {
    label: "Draft",
    description: "Belum diajukan ke admin",
    badgeClass: "bg-zinc-100 text-zinc-600 border-line",
  },
  PENDING: {
    label: "Menunggu Persetujuan",
    description: "Sedang dalam antrean verifikasi admin",
    badgeClass: "bg-primary-soft text-accent-hover border-amber-300",
  },
  PUBLISHED: {
    label: "Tayang",
    description: "Disetujui dan tampil di website publik",
    badgeClass: "bg-dark text-primary border-dark",
  },
  REJECTED: {
    label: "Perlu Revisi",
    description: "Dikembalikan admin dengan catatan perbaikan",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
};

export const ROLE_META: Record<
  UserRole,
  { label: string; badgeClass: string }
> = {
  EDITOR: {label:"Editor",badgeClass:"bg-indigo-50 text-indigo-800 border-indigo-200"},
  ADMIN: {
    label: "Admin",
    badgeClass: "bg-dark text-primary border-dark",
  },
  USER: {
    label: "User",
    badgeClass: "bg-primary text-ink border-primary",
  },
};

export const COVER_PRESETS = [
  { label: "Banner Rakerda & Konsolidasi", url: "/images/banner-rakerda.svg" },
  { label: "Banner Taruna Melati / Perkaderan", url: "/images/banner-taruna-melati.svg" },
  { label: "Banner Literasi & Bidang PIP", url: "/images/banner-literasi.svg" },
  { label: "Banner Pena & Opini Pelajar", url: "/images/banner-opini.svg" },
  { label: "Banner Ekologi & Bakti Sosial", url: "/images/banner-lingkungan.svg" },
  { label: "Banner Agenda Kegiatan", url: "/images/banner-agenda.svg" },
] as const;
