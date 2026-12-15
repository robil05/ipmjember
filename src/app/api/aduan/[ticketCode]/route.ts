import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  NO_STORE_HEADERS,
  ensureAduanTables,
  isValidTicketCode,
  normalizeTicketCode,
} from "@/db/aduan";
import { aduanMessages, aduanThreads } from "@/db/schema";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ ticketCode: string }> }
) {
  try {
    const { ticketCode } = await context.params;
    const normalized = normalizeTicketCode(ticketCode);

    if (!isValidTicketCode(normalized)) {
      return NextResponse.json(
        { error: "Kode tiket tidak ditemukan." },
        { status: 404, headers: NO_STORE_HEADERS }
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
    console.error("GET /api/aduan/[ticketCode] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat ruang chat aduan." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
