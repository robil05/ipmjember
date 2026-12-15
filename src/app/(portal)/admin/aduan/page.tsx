import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureAduanTables } from "@/db/aduan";
import { aduanMessages, aduanThreads } from "@/db/schema";
import { AdminAduanClient, type EnrichedAduanThread } from "./AdminAduanClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pojok Aduan — Panel Admin",
};

const STATUS_PRIORITY: Record<string, number> = {
  BARU: 0,
  DITANGGAPI: 1,
  SELESAI: 2,
};

export default async function AdminAduanPage() {
  await ensureAduanTables();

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

  const enriched: EnrichedAduanThread[] = [...allThreads]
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

  return <AdminAduanClient initialThreads={enriched} initialCounts={counts} />;
}
