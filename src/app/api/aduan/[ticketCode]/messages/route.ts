import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  NO_STORE_HEADERS,
  ensureAduanTables,
  isValidTicketCode,
  normalizeTicketCode,
  sanitizeAduanText,
} from "@/db/aduan";
import { aduanMessages, aduanThreads } from "@/db/schema";
import { aduanMessageSchema, getFirstZodError } from "@/lib/validation";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ ticketCode: string }> }
) {
  try {
    const { ticketCode } = await context.params;
    const normalized = normalizeTicketCode(ticketCode);

    if (!isValidTicketCode(normalized)) {
      return NextResponse.json(
        { error: "Tiket aduan tidak ditemukan." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Format payload tidak valid." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const parsed = aduanMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const cleanBody = sanitizeAduanText(parsed.data.body);
    if (cleanBody.length < 1 || cleanBody.length > 2000) {
      return NextResponse.json(
        { error: "Pesan harus berisi 1–2000 karakter." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await ensureAduanTables();

    const [thread] = await db
      .select()
      .from(aduanThreads)
      .where(eq(aduanThreads.ticketCode, normalized))
      .limit(1);

    if (!thread) {
      return NextResponse.json(
        { error: "Tiket aduan tidak ditemukan." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (thread.status === "SELESAI") {
      return NextResponse.json(
        {
          error:
            "Tiket ini sudah ditandai selesai. Silakan buat aduan baru jika masih memerlukan bantuan.",
        },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const now = new Date();
    const nextStatus =
      thread.status === "DITANGGAPI" ? ("BARU" as const) : thread.status;

    const newMessage = {
      id: `aduan-msg-${crypto.randomUUID()}`,
      threadId: thread.id,
      senderType: "PELAJAR" as const,
      senderLabel: thread.alias,
      body: cleanBody,
      createdAt: now,
    };

    await db.insert(aduanMessages).values(newMessage);
    await db
      .update(aduanThreads)
      .set({
        status: nextStatus,
        updatedAt: now,
      })
      .where(eq(aduanThreads.id, thread.id));

    return NextResponse.json(
      {
        message: newMessage,
        thread: {
          ...thread,
          status: nextStatus,
          updatedAt: now,
        },
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("POST /api/aduan/[ticketCode]/messages error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pesan balasan." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
