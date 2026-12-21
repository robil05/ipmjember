import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agendas, articles } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { adminReviewSchema, getFirstZodError } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Format payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const parsed = adminReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { entityType, id, action, reviewNote } = parsed.data;
    const now = new Date();

    if (entityType === "article") {
      const [existing] = await db
        .select()
        .from(articles)
        .where(eq(articles.id, id))
        .limit(1);

      if (!existing) {
        return NextResponse.json(
          { error: "Tulisan tidak ditemukan." },
          { status: 404 }
        );
      }

      if (action === "APPROVE") {
        await db
          .update(articles)
          .set({
            status: "PUBLISHED",
            reviewedById: auth.user.id,
            reviewedAt: now,
            publishedAt: existing.publishedAt ?? now,
            reviewNote: reviewNote?.trim() || null,
            updatedAt: now,
          })
          .where(eq(articles.id, id));
      } else {
        await db
          .update(articles)
          .set({
            status: "REJECTED",
            publishedAt: null,
            featured: false,
            reviewedById: auth.user.id,
            reviewedAt: now,
            reviewNote: reviewNote!.trim(),
            updatedAt: now,
          })
          .where(eq(articles.id, id));
      }

      const [updated] = await db
        .select()
        .from(articles)
        .where(eq(articles.id, id))
        .limit(1);

      return NextResponse.json({ item: updated, entityType: "article" });
    }

    const [existingAgenda] = await db
      .select()
      .from(agendas)
      .where(eq(agendas.id, id))
      .limit(1);

    if (!existingAgenda) {
      return NextResponse.json(
        { error: "Agenda kegiatan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (action === "APPROVE") {
      await db
        .update(agendas)
        .set({
          status: "PUBLISHED",
          reviewedById: auth.user.id,
          reviewedAt: now,
          publishedAt: existingAgenda.publishedAt ?? now,
          reviewNote: reviewNote?.trim() || null,
          updatedAt: now,
        })
        .where(eq(agendas.id, id));
    } else {
      await db
        .update(agendas)
        .set({
          status: "REJECTED",
          reviewedById: auth.user.id,
          reviewedAt: now,
          reviewNote: reviewNote!.trim(),
          updatedAt: now,
        })
        .where(eq(agendas.id, id));
    }

    const [updatedAgenda] = await db
      .select()
      .from(agendas)
      .where(eq(agendas.id, id))
      .limit(1);

    return NextResponse.json({ item: updatedAgenda, entityType: "agenda" });
  } catch (error) {
    console.error("POST /api/admin/review error:", error);
    return NextResponse.json(
      { error: "Gagal memproses persetujuan konten." },
      { status: 500 }
    );
  }
}
