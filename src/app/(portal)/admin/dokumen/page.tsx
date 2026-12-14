import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDocumentsTable } from "@/db/documents";
import { documents } from "@/db/schema";
import { AdminDocumentsManager } from "./AdminDocumentsManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kelola Dokumen — Panel Admin",
};

export default async function AdminDokumenPage() {
  await ensureDocumentsTable();
  const docs = await db
    .select()
    .from(documents)
    .orderBy(desc(documents.createdAt));

  return <AdminDocumentsManager initialDocuments={docs} />;
}
