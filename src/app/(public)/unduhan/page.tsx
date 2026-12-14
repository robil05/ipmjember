import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { db } from "@/db";
import { ensureDocumentsTable } from "@/db/documents";
import { documents } from "@/db/schema";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { UnduhanClient } from "./UnduhanClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pusat Unduhan & Arsip Dokumen",
  description:
    "Arsip dokumen resmi PD IPM Kabupaten Jember: formulir administrasi, panduan organisasi, modul perkaderan, SK & regulasi, desain & logo, serta materi kajian.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/unduhan",
    title: "Pusat Unduhan & Arsip Dokumen | PD IPM Kabupaten Jember",
    description:
      "Unduh formulir, panduan organisasi, modul perkaderan, SK & regulasi, desain logo, dan materi kajian resmi PD IPM Kabupaten Jember.",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Pusat Unduhan PD IPM Jember" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pusat Unduhan & Arsip Dokumen | PD IPM Kabupaten Jember",
    description:
      "Unduh formulir, panduan organisasi, modul perkaderan, SK & regulasi, desain logo, dan materi kajian resmi PD IPM Kabupaten Jember.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function UnduhanPage() {
  await ensureDocumentsTable();
  const docs = await db
    .select()
    .from(documents)
    .orderBy(desc(documents.createdAt));

  return <UnduhanClient initialDocuments={docs} />;
}
