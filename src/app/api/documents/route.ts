import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { and, desc, eq, like, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  detectDocumentType,
  ensureDocumentsTable,
  sanitizeDocumentFileName,
} from "@/db/documents";
import { ensureMediaAssetsTable } from "@/db/media";
import { documents, mediaAssets } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { DOCUMENT_CATEGORIES } from "@/lib/constants";
import { documentCreateSchema, getFirstZodError } from "@/lib/validation";

const MAX_DOC_BYTES = 4 * 1024 * 1024; // 4 MB

export async function GET(request: NextRequest) {
  try {
    await ensureDocumentsTable();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.trim();
    const q = searchParams.get("q")?.trim();

    const conditions = [];
    if (
      category &&
      category !== "Semua" &&
      (DOCUMENT_CATEGORIES as readonly string[]).includes(category)
    ) {
      conditions.push(eq(documents.category, category));
    }
    if (q) {
      const pattern = `%${q}%`;
      conditions.push(
        or(
          like(documents.title, pattern),
          like(documents.description, pattern),
          like(documents.fileName, pattern)
        )
      );
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(documents)
            .where(and(...conditions))
            .orderBy(desc(documents.createdAt))
        : await db
            .select()
            .from(documents)
            .orderBy(desc(documents.createdAt));

    return NextResponse.json({ documents: rows });
  } catch (error) {
    console.error("GET /api/documents error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar dokumen." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Permintaan harus menggunakan multipart/form-data." },
        { status: 400 }
      );
    }

    const parsed = documentCreateSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File dokumen wajib dipilih." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_DOC_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file dokumen maksimal 4 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.length === 0 || buffer.length > MAX_DOC_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file dokumen maksimal 4 MB." },
        { status: 400 }
      );
    }

    const detected = detectDocumentType(file.name, file.type, buffer);
    if (!detected) {
      return NextResponse.json(
        {
          error:
            "Format dokumen hanya mendukung PDF, DOCX, PNG, SVG, atau ZIP yang valid.",
        },
        { status: 400 }
      );
    }

    const id = `doc-${crypto.randomUUID()}`;
    const safeFileName = sanitizeDocumentFileName(file.name, detected.ext);

    let fileUrl = "";
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`documents/${id}-${safeFileName}`, buffer, {
        access: "public",
        contentType: detected.contentType,
      });
      fileUrl = blob.url;
    } else {
      const assetId = crypto.randomUUID();
      await ensureMediaAssetsTable();
      await db.insert(mediaAssets).values({
        id: assetId,
        contentType: detected.contentType,
        sizeBytes: buffer.length,
        dataBase64: buffer.toString("base64"),
        uploadedById: auth.user.id,
        createdAt: new Date(),
      });
      fileUrl = `/api/media/${assetId}`;
    }

    await ensureDocumentsTable();
    const newDoc = {
      id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      fileUrl,
      fileName: safeFileName,
      fileType: detected.fileType,
      fileSize: buffer.length,
      downloadCount: 0,
      uploadedById: auth.user.id,
      createdAt: new Date(),
    };

    await db.insert(documents).values(newDoc);

    return NextResponse.json({ document: newDoc }, { status: 201 });
  } catch (error) {
    console.error("POST /api/documents error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah dokumen." },
      { status: 500 }
    );
  }
}
