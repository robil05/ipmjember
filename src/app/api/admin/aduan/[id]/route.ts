import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { NO_STORE_HEADERS, ensureAduanTables } from "@/db/aduan";
import { aduanMessages, aduanThreads } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { aduanStatusUpdateSchema, getFirstZodError } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    await ensureAduanTables();

    const [thread] = await db
      .select()
      .from(aduanThreads)
      .where(eq(aduanThreads.id, id))
      .limit(1);

    if (!thread) {
      return NextResponse.json(
        { error: "Tiket aduan tidak ditemukan." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const messages = await db
      .select()
      .from(aduanMessages)
      .where(eq(aduanMessages.threadId, thread.id))
      .orderBy(asc(aduanMessages.createdAt));

    return NextResponse.json(
      { thread, messages },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("GET /api/admin/aduan/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail aduan." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Format payload JSON tidak valid." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const parsed = aduanStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await ensureAduanTables();

    const [existing] = await db
      .select()
      .from(aduanThreads)
      .where(eq(aduanThreads.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Tiket aduan tidak ditemukan." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const now = new Date();
    await db
      .update(aduanThreads)
      .set({
        status: parsed.data.status,
        updatedAt: now,
      })
      .where(eq(aduanThreads.id, id));

    return NextResponse.json(
      {
        thread: {
          ...existing,
          status: parsed.data.status,
          updatedAt: now,
        },
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("PATCH /api/admin/aduan/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah status aduan." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    await ensureAduanTables();

    const [existing] = await db
      .select({ id: aduanThreads.id })
      .from(aduanThreads)
      .where(eq(aduanThreads.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Tiket aduan tidak ditemukan." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    await db.delete(aduanMessages).where(eq(aduanMessages.threadId, id));
    await db.delete(aduanThreads).where(eq(aduanThreads.id, id));

    return NextResponse.json(
      { deleted: true },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("DELETE /api/admin/aduan/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus tiket aduan." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
