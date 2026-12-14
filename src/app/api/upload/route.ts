import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  detectImageMime,
  ensureMediaAssetsTable,
  type AllowedImageMime,
} from "@/db/media";
import { mediaAssets } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

const MIME_TO_EXT: Record<AllowedImageMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Permintaan harus menggunakan multipart/form-data." },
        { status: 400 }
      );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    if (file.type && !(file.type in MIME_TO_EXT)) {
      return NextResponse.json(
        { error: "Format gambar hanya mendukung JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Ukuran gambar maksimal 3 MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
      return NextResponse.json(
        { error: "Ukuran gambar maksimal 3 MB." },
        { status: 400 }
      );
    }

    const detectedMime = detectImageMime(buffer);
    if (!detectedMime) {
      return NextResponse.json(
        { error: "Isi file tidak valid sebagai gambar JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const ext = MIME_TO_EXT[detectedMime];

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`uploads/${id}.${ext}`, buffer, {
        access: "public",
        contentType: detectedMime,
      });
      return NextResponse.json({ url: blob.url }, { status: 201 });
    }

    await ensureMediaAssetsTable();
    await db.insert(mediaAssets).values({
      id,
      contentType: detectedMime,
      sizeBytes: buffer.length,
      dataBase64: buffer.toString("base64"),
      uploadedById: auth.user.id,
      createdAt: new Date(),
    });

    return NextResponse.json({ url: `/api/media/${id}` }, { status: 201 });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah gambar." },
      { status: 500 }
    );
  }
}
