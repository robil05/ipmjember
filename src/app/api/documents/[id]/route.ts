import { del } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDocumentsTable } from "@/db/documents";
import { ensureMediaAssetsTable } from "@/db/media";
import { documents, mediaAssets } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    await ensureDocumentsTable();

    const [doc] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, id))
      .limit(1);

    if (!doc) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      process.env.BLOB_READ_WRITE_TOKEN &&
      doc.fileUrl.startsWith("https://") &&
      doc.fileUrl.includes(".blob.vercel-storage.com")
    ) {
      await del(doc.fileUrl).catch(() => undefined);
    } else if (doc.fileUrl.startsWith("/api/media/")) {
      const assetId = doc.fileUrl.replace("/api/media/", "").trim();
      if (assetId) {
        await ensureMediaAssetsTable();
        await db
          .delete(mediaAssets)
          .where(eq(mediaAssets.id, assetId))
          .catch(() => undefined);
      }
    }

    await db.delete(documents).where(eq(documents.id, id));

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/documents/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus dokumen." },
      { status: 500 }
    );
  }
}
