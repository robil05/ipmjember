import { z } from "zod";
import { ADUAN_CATEGORIES, DOCUMENT_CATEGORIES } from "./constants";

export function isHttpUrl(value: string) {
  if (!/^https?:\/\//i.test(value) || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password && !!url.hostname;
  } catch {
    return false;
  }
}

export function isLocalPath(value: string) {
  return value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") && !/\s/.test(value);
}

const optionalMediaUrlSchema = z
  .string()
  .trim()
  .max(500, "URL gambar terlalu panjang")
  .refine(
    (val) =>
      val === "" ||
      isLocalPath(val) || isHttpUrl(val),
    "URL harus berupa path lokal (/images/...) atau tautan http/https yang valid"
  )
  .optional()
  .nullable();

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500, "Tautan terlalu panjang")
  .refine(
    (val) =>
      val === "" || isHttpUrl(val),
    "Tautan pendaftaran harus diawali https:// atau http://"
  )
  .optional()
  .nullable();

export const articleCreateSchema = z.object({
  schedule: z.string().max(16).optional(),
  type: z.enum(["BERITA", "OPINI"]),
  title: z
    .string()
    .trim()
    .min(5, "Judul minimal 5 karakter")
    .max(180, "Judul maksimal 180 karakter"),
  excerpt: z
    .string()
    .trim()
    .min(10, "Ringkasan minimal 10 karakter")
    .max(400, "Ringkasan maksimal 400 karakter"),
  content: z
    .string()
    .trim()
    .min(30, "Isi tulisan minimal 30 karakter")
    .max(40000, "Isi tulisan terlalu panjang"),
  category: z.string().trim().min(2, "Kategori wajib dipilih").max(80),
  tags: z.string().trim().max(240).optional().nullable(),
  coverImage: optionalMediaUrlSchema,
  status: z.enum(["DRAFT", "PENDING", "PUBLISHED"]).optional(),
  featured: z.boolean().optional(),
});

export const articleUpdateSchema = articleCreateSchema.partial().extend({
  revisionNote: z.string().trim().min(5).max(1000).optional(),
  expectedUpdate: z.number().int().optional(),
  featured: z.boolean().optional(),
  status: z.enum(["DRAFT", "PENDING", "PUBLISHED", "REJECTED"]).optional(),
});

export const agendaCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Nama kegiatan minimal 5 karakter")
    .max(180, "Nama kegiatan maksimal 180 karakter"),
  description: z
    .string()
    .trim()
    .min(15, "Deskripsi kegiatan minimal 15 karakter")
    .max(15000, "Deskripsi terlalu panjang"),
  coverImage: optionalMediaUrlSchema,
  startDate: z.string().trim().min(1, "Tanggal mulai wajib diisi"),
  endDate: z.string().trim().optional().nullable(),
  timeText: z
    .string()
    .trim()
    .min(2, "Waktu pelaksanaan wajib diisi")
    .max(120),
  location: z
    .string()
    .trim()
    .min(3, "Lokasi kegiatan wajib diisi")
    .max(240),
  organizer: z
    .string()
    .trim()
    .min(3, "Penyelenggara wajib diisi")
    .max(160),
  category: z.string().trim().min(2, "Kategori agenda wajib dipilih").max(80),
  registrationUrl: optionalHttpUrlSchema,
  contactPerson: z.string().trim().max(160).optional().nullable(),
  status: z.enum(["DRAFT", "PENDING", "PUBLISHED"]).optional(),
});

export const agendaUpdateSchema = agendaCreateSchema.partial().extend({
  status: z.enum(["DRAFT", "PENDING", "PUBLISHED", "REJECTED"]).optional(),
});

export const adminReviewSchema = z
  .object({
    entityType: z.enum(["article", "agenda"]),
    id: z.string().trim().min(1, "ID konten wajib diisi"),
    action: z.enum(["APPROVE", "REJECT"]),
    reviewNote: z.string().trim().max(1000).optional().nullable(),
  })
  .refine(
    (data) =>
      data.action === "APPROVE" ||
      Boolean(data.reviewNote && data.reviewNote.trim().length >= 5),
    {
      message: "Catatan revisi minimal 5 karakter saat mengembalikan konten",
      path: ["reviewNote"],
    }
  );

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(120, "Nama lengkap maksimal 120 karakter"),
  jabatan: z.string().trim().max(120).optional().nullable(),
  bidang: z.string().trim().max(120).optional().nullable(),
  asalPimpinan: z.string().trim().max(160).optional().nullable(),
  bio: z.string().trim().max(1000).optional().nullable(),
  phone: z.string().trim().max(40).optional().nullable(),
  instagram: z.string().trim().max(80).optional().nullable(),
  image: optionalMediaUrlSchema,
});

export const adminUserCreateSchema = z.object({
  email: z.string().trim().email("Format email Google tidak valid"),
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  role: z.enum(["ADMIN", "EDITOR", "USER"]).default("USER"),
  jabatan: z.string().trim().max(120).optional().nullable(),
  bidang: z.string().trim().max(120).optional().nullable(),
  asalPimpinan: z.string().trim().max(160).optional().nullable(),
  showInLeadership: z.boolean().optional(),
  leadershipOrder: z.number().int().min(1).max(999).optional(),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(["ADMIN", "EDITOR", "USER"]).optional(),
  jabatan: z.string().trim().max(120).optional().nullable(),
  bidang: z.string().trim().max(120).optional().nullable(),
  asalPimpinan: z.string().trim().max(160).optional().nullable(),
  isActive: z.boolean().optional(),
  showInLeadership: z.boolean().optional(),
  leadershipOrder: z.number().int().min(1).max(999).optional(),
});

export const orgProfileUpdateSchema = z.object({
  name: z.string().trim().min(5).max(200),
  shortName: z.string().trim().min(3).max(80),
  periode: z.string().trim().min(3).max(120),
  tagline: z.string().trim().min(5).max(220),
  about: z.string().trim().min(20).max(5000),
  vision: z.string().trim().min(10).max(2000),
  mission: z.string().trim().min(10).max(4000),
  history: z.string().trim().min(20).max(5000),
  address: z.string().trim().min(5).max(500),
  email: z.string().trim().email("Email organisasi tidak valid"),
  phone: z.string().trim().min(5).max(60),
  instagram: z.string().trim().max(100),
  youtube: z.string().trim().max(120),
  kaderAktif: z
    .string()
    .trim()
    .min(1, "Jumlah kader aktif wajib diisi")
    .max(30, "Jumlah kader aktif maksimal 30 karakter")
    .default("500+"),
  pimpinanCabang: z
    .string()
    .trim()
    .min(1, "Jumlah pimpinan cabang wajib diisi")
    .max(30, "Jumlah pimpinan cabang maksimal 30 karakter")
    .default("12"),
  pimpinanRanting: z
    .string()
    .trim()
    .min(1, "Jumlah pimpinan ranting wajib diisi")
    .max(30, "Jumlah pimpinan ranting maksimal 30 karakter")
    .default("30+"),
});

export const documentCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul dokumen minimal 3 karakter")
    .max(180, "Judul dokumen maksimal 180 karakter"),
  description: z
    .string()
    .trim()
    .min(5, "Deskripsi dokumen minimal 5 karakter")
    .max(1000, "Deskripsi dokumen maksimal 1000 karakter"),
  category: z.enum(DOCUMENT_CATEGORIES, {
    message: "Kategori dokumen wajib dipilih",
  }),
});

export const aduanCreateSchema = z.object({
  category: z.enum(ADUAN_CATEGORIES, {
    message: "Kategori aduan wajib dipilih",
  }),
  subject: z
    .string()
    .trim()
    .min(3, "Judul singkat minimal 3 karakter")
    .max(150, "Judul singkat maksimal 150 karakter"),
  alias: z
    .string()
    .trim()
    .max(40, "Nama samaran maksimal 40 karakter")
    .optional()
    .nullable(),
  body: z
    .string()
    .trim()
    .min(10, "Isi curhat atau aduan minimal 10 karakter")
    .max(2000, "Pesan maksimal 2000 karakter"),
  website: z.string().optional().nullable(),
});

export const aduanMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Pesan tidak boleh kosong")
    .max(2000, "Pesan maksimal 2000 karakter"),
});

export const aduanAdminReplySchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Balasan tidak boleh kosong")
    .max(2000, "Balasan maksimal 2000 karakter"),
  senderLabel: z
    .string()
    .trim()
    .max(60, "Nama pengirim maksimal 60 karakter")
    .optional()
    .nullable(),
});

export const aduanStatusUpdateSchema = z.object({
  status: z.enum(["BARU", "DITANGGAPI", "SELESAI"], {
    message: "Status aduan tidak valid",
  }),
});

export function getFirstZodError(error: z.ZodError): string {
  return error.issues[0]?.message || "Data yang dikirim tidak valid.";
}
