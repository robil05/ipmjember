import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDocumentsTable } from "@/db/documents";
import { documents } from "@/db/schema";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await ensureDocumentsTable();

    const updated = await db
      .update(documents)
      .set({ downloadCount: sql`${documents.downloadCount} + 1` })
      .where(eq(documents.id, id))
      .returning({
        downloadCount: documents.downloadCount,
        fileUrl: documents.fileUrl,
        fileName: documents.fileName,
      });

    if (!updated.length) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      downloadCount: updated[0].downloadCount,
      fileUrl: updated[0].fileUrl,
      fileName: updated[0].fileName,
    });
  } catch (error) {
    console.error("POST /api/documents/[id]/download error:", error);
    return NextResponse.json(
      { error: "Gagal memproses unduhan dokumen." },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await ensureDocumentsTable();

    const updated = await db
      .update(documents)
      .set({ downloadCount: sql`${documents.downloadCount} + 1` })
      .where(eq(documents.id, id))
      .returning({
        fileUrl: documents.fileUrl,
      });

    if (!updated.length) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    const target = updated[0].fileUrl;
    const redirectUrl = target.startsWith("http")
      ? target
      : new URL(target, request.url).toString();

    return NextResponse.redirect(redirectUrl, { status: 302 });
  } catch (error) {
    console.error("GET /api/documents/[id]/download error:", error);
    return NextResponse.json(
      { error: "Gagal mengunduh dokumen." },
      { status: 500 }
    );
  }
}
