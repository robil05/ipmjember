export type ContentStatus = "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED";
export type UserRole = "ADMIN" | "PIMPINAN" | "ANGGOTA";
export type ArticleType = "BERITA" | "OPINI";

export const BIDANG_OPTIONS = [
  "Pimpinan Harian",
  "Bidang Perkaderan",
  "Bidang Pengkajian Ilmu Pengetahuan (PIP)",
  "Bidang Kajian Dakwah Islam (KDI)",
  "Bidang Apresiasi Seni, Budaya, dan Olahraga (ASBO)",
  "Bidang Advokasi dan Kebijakan Publik",
  "Bidang Ipmawati",
  "Bidang Lingkungan Hidup",
  "Bidang Pengembangan Kreativitas dan Kewirausahaan (PKK)",
] as const;

export const BIDANG_DETAILS = [
  {
    name: "Perkaderan",
    fullName: "Bidang Perkaderan",
    summary:
      "Menggerakkan sistem perkaderan Taruna Melati I–III, pendampingan PC dan PR IPM se-Jember, serta regenerasi kepemimpinan pelajar.",
  },
  {
    name: "PIP",
    fullName: "Bidang Pengkajian Ilmu Pengetahuan (PIP)",
    summary:
      "Menghidupkan tradisi literasi, komunitas baca, diskusi ilmiah, dan penerbitan gagasan pelajar Muhammadiyah Jember.",
  },
  {
    name: "KDI",
    fullName: "Bidang Kajian Dakwah Islam (KDI)",
    summary:
      "Mengembangkan dakwah pelajar yang menggembirakan, kajian keislaman moderat, serta gerakan dakwah digital di sekolah dan madrasah.",
  },
  {
    name: "ASBO",
    fullName: "Bidang Apresiasi Seni, Budaya, dan Olahraga (ASBO)",
    summary:
      "Mewadahi bakat seni, sastra, olahraga, dan ekspresi budaya positif pelajar Muhammadiyah Kabupaten Jember.",
  },
  {
    name: "Advokasi",
    fullName: "Bidang Advokasi dan Kebijakan Publik",
    summary:
      "Mengawal isu hak pelajar, pendidikan aman ramah anak, anti-perundungan, serta partisipasi pelajar dalam kebijakan daerah.",
  },
  {
    name: "Ipmawati",
    fullName: "Bidang Ipmawati",
    summary:
      "Memberdayakan pelajar putri melalui ruang kepemimpinan, kesetaraan, kesehatan remaja, dan literasi keperempuanan berkemajuan.",
  },
  {
    name: "Lingkungan Hidup",
    fullName: "Bidang Lingkungan Hidup",
    summary:
      "Menginisiasi sekolah hijau, kampanye pengurangan plastik, konservasi air, dan aksi tanggap ekologi di wilayah Jember.",
  },
  {
    name: "PKK",
    fullName: "Bidang Pengembangan Kreativitas dan Kewirausahaan (PKK)",
    summary:
      "Mendorong kemandirian ekonomi kader muda, inkubasi karya kreatif pelajar, dan ekosistem kewirausahaan sekolah.",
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
  ADMIN: {
    label: "Admin PD IPM",
    badgeClass: "bg-dark text-primary border-dark",
  },
  PIMPINAN: {
    label: "Pimpinan IPM",
    badgeClass: "bg-primary text-ink border-primary",
  },
  ANGGOTA: {
    label: "Anggota / Kader",
    badgeClass: "bg-accent-soft text-accent-hover border-amber-200",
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
