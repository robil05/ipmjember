import { asc, desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { NO_STORE_HEADERS, ensureAduanTables } from "@/db/aduan";
import { aduanMessages, aduanThreads } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

const STATUS_PRIORITY: Record<string, number> = {
  BARU: 0,
  DITANGGAPI: 1,
  SELESAI: 2,
};

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await ensureAduanTables();

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status")?.trim() || "ALL";
    const categoryFilter = searchParams.get("category")?.trim() || "Semua";
    const q = searchParams.get("q")?.trim().toLowerCase() || "";

    const [allThreads, allMessages] = await Promise.all([
      db.select().from(aduanThreads).orderBy(desc(aduanThreads.updatedAt)),
      db.select().from(aduanMessages).orderBy(asc(aduanMessages.createdAt)),
    ]);

    const counts = {
      total: allThreads.length,
      baru: allThreads.filter((t) => t.status === "BARU").length,
      ditanggapi: allThreads.filter((t) => t.status === "DITANGGAPI").length,
      selesai: allThreads.filter((t) => t.status === "SELESAI").length,
    };

    const msgMeta = new Map<
      string,
      { count: number; lastPreview: string; lastAt: Date | null }
    >();
    for (const msg of allMessages) {
      const existing = msgMeta.get(msg.threadId);
      const preview = msg.body.replace(/\s+/g, " ").trim().slice(0, 110);
      if (!existing) {
        msgMeta.set(msg.threadId, {
          count: 1,
          lastPreview: preview,
          lastAt: msg.createdAt,
        });
      } else {
        existing.count += 1;
        existing.lastPreview = preview;
        existing.lastAt = msg.createdAt;
      }
    }

    const filtered = allThreads
      .filter((t) => {
        if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
        if (categoryFilter !== "Semua" && t.category !== categoryFilter) {
          return false;
        }
        if (q) {
          const hay =
            `${t.ticketCode} ${t.subject} ${t.alias} ${t.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const pa = STATUS_PRIORITY[a.status] ?? 9;
        const pb = STATUS_PRIORITY[b.status] ?? 9;
        if (pa !== pb) return pa - pb;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      })
      .map((t) => {
        const meta = msgMeta.get(t.id);
        return {
          ...t,
          messageCount: meta?.count ?? 0,
          lastMessagePreview: meta?.lastPreview ?? "",
          lastMessageAt: meta?.lastAt ?? t.updatedAt,
        };
      });

    return NextResponse.json(
      { threads: filtered, counts },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("GET /api/admin/aduan error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar aduan." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
