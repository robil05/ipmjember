import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  NO_STORE_HEADERS,
  ensureAduanTables,
  generateTicketCode,
  sanitizeAduanText,
} from "@/db/aduan";
import { aduanMessages, aduanThreads } from "@/db/schema";
import { aduanCreateSchema, getFirstZodError } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Format payload tidak valid." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Honeypot anti-spam field check (must stay empty for humans)
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json(
        { error: "Permintaan tidak valid." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const parsed = aduanCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const cleanSubject = sanitizeAduanText(parsed.data.subject);
    const cleanAlias =
      sanitizeAduanText(parsed.data.alias || "") || "Pelajar Anonim";
    const cleanBody = sanitizeAduanText(parsed.data.body);

    if (cleanSubject.length < 3) {
      return NextResponse.json(
        { error: "Judul singkat minimal 3 karakter." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (cleanBody.length < 10 || cleanBody.length > 2000) {
      return NextResponse.json(
        { error: "Isi curhat atau aduan harus 10–2000 karakter." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await ensureAduanTables();

    let ticketCode = "";
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const candidate = generateTicketCode();
      const [existing] = await db
        .select({ id: aduanThreads.id })
        .from(aduanThreads)
        .where(eq(aduanThreads.ticketCode, candidate))
        .limit(1);
      if (!existing) {
        ticketCode = candidate;
        break;
      }
    }

    if (!ticketCode) {
      return NextResponse.json(
        { error: "Gagal membuat kode tiket unik. Silakan coba lagi." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const now = new Date();
    const threadId = `aduan-${crypto.randomUUID()}`;
    const messageId = `aduan-msg-${crypto.randomUUID()}`;

    const newThread = {
      id: threadId,
      ticketCode,
      alias: cleanAlias,
      category: parsed.data.category,
      subject: cleanSubject,
      status: "BARU" as const,
      createdAt: now,
      updatedAt: now,
    };

    const firstMessage = {
      id: messageId,
      threadId,
      senderType: "PELAJAR" as const,
      senderLabel: cleanAlias,
      body: cleanBody,
      createdAt: now,
    };

    await db.insert(aduanThreads).values(newThread);
    await db.insert(aduanMessages).values(firstMessage);

    return NextResponse.json(
      {
        ticketCode,
        thread: newThread,
        messages: [firstMessage],
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("POST /api/aduan error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim aduan. Silakan coba kembali." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
