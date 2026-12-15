import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  NO_STORE_HEADERS,
  ensureAduanTables,
  sanitizeAduanText,
} from "@/db/aduan";
import { aduanMessages, aduanThreads } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { aduanAdminReplySchema, getFirstZodError } from "@/lib/validation";

export async function POST(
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

    const parsed = aduanAdminReplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const cleanBody = sanitizeAduanText(parsed.data.body);
    const cleanSenderLabel =
      sanitizeAduanText(parsed.data.senderLabel || "") ||
      "Tim Advokasi PD IPM";

    if (cleanBody.length < 1 || cleanBody.length > 2000) {
      return NextResponse.json(
        { error: "Balasan harus berisi 1–2000 karakter." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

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

    const now = new Date();
    const newMessage = {
      id: `aduan-msg-${crypto.randomUUID()}`,
      threadId: thread.id,
      senderType: "ADMIN" as const,
      senderLabel: cleanSenderLabel,
      body: cleanBody,
      createdAt: now,
    };

    await db.insert(aduanMessages).values(newMessage);
    await db
      .update(aduanThreads)
      .set({
        status: "DITANGGAPI",
        updatedAt: now,
      })
      .where(eq(aduanThreads.id, thread.id));

    return NextResponse.json(
      {
        message: newMessage,
        thread: {
          ...thread,
          status: "DITANGGAPI" as const,
          updatedAt: now,
        },
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("POST /api/admin/aduan/[id]/reply error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim balasan." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
