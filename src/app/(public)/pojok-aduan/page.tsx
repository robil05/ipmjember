import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { PojokAduanClient } from "./PojokAduanClient";

export const metadata: Metadata = {
  title: "Pojok Aduan — Curhat & Advokasi Pelajar Anonim",
  description:
    "Layanan curhat, konsultasi, dan pengaduan pelajar PD IPM Kabupaten Jember yang 100% rahasia dan tanpa login, ditangani oleh Tim Advokasi & Satgas Teman Sebaya.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/pojok-aduan",
    title: "Pojok Aduan — Curhat & Advokasi Pelajar Anonim | PD IPM Jember",
    description:
      "Ruang aman pelajar untuk bercerita dan menyampaikan aduan secara anonim tanpa login dengan sistem Kode Tiket Rahasia.",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Pojok Aduan PD IPM Jember" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pojok Aduan — Curhat & Advokasi Pelajar Anonim | PD IPM Jember",
    description:
      "Ruang aman pelajar untuk bercerita dan menyampaikan aduan secara anonim tanpa login dengan sistem Kode Tiket Rahasia.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function PojokAduanPage() {
  return <PojokAduanClient />;
}
