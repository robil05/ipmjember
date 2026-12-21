import { prepareImage } from "@/lib/upload-image";
import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  detectImageMime,
  ensureMediaAssetsTable,
} from "@/db/media";
import { mediaAssets } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    if (Number(request.headers.get("content-length")) > MAX_BYTES + 65536) {
      return NextResponse.json({ error: "Ukuran gambar maksimal 3 MB." }, { status: 413 });
    }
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

    if (file.type && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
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
    const input = Buffer.from(bytes);

    const mime = detectImageMime(input);
    if (!mime || (file.type && file.type !== mime)) {
      return NextResponse.json({ error: "Format gambar tidak sesuai." }, { status: 400 });
    }
    const buffer = await prepareImage(input, mime).catch(() => null);
    if (!buffer || buffer.length > MAX_BYTES) {
      return NextResponse.json(
        { error: "Gunakan gambar statis yang valid, maksimal 25 megapiksel dan 3 MB." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const detectedMime = "image/webp";
    const ext = "webp";

    if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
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
