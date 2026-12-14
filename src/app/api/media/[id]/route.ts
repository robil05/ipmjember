import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureMediaAssetsTable } from "@/db/media";
import { mediaAssets } from "@/db/schema";

const MEDIA_ID_REGEX = /^[a-zA-Z0-9-]{8,80}$/;
const ATTACHMENT_MIMES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/zip",
  "image/svg+xml",
]);

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!MEDIA_ID_REGEX.test(id)) {
      return NextResponse.json(
        { error: "ID media tidak valid." },
        { status: 400 }
      );
    }

    await ensureMediaAssetsTable();

    const [asset] = await db
      .select({
        contentType: mediaAssets.contentType,
        dataBase64: mediaAssets.dataBase64,
      })
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);

    if (!asset) {
      return NextResponse.json(
        { error: "File tidak ditemukan." },
        { status: 404 }
      );
    }

    const buf = Buffer.from(asset.dataBase64, "base64");
    const headers: Record<string, string> = {
      "Content-Type": asset.contentType,
      "Content-Length": String(buf.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    };

    if (ATTACHMENT_MIMES.has(asset.contentType)) {
      headers["Content-Disposition"] = "attachment";
    }
    if (asset.contentType === "image/svg+xml") {
      headers["Content-Security-Policy"] = "sandbox";
    }

    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("GET /api/media/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat file." },
      { status: 500 }
    );
  }
}
