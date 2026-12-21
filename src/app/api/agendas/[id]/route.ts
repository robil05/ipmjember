import { publicContent } from "@/lib/public-content";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agendas, users } from "@/db/schema";
import { getCurrentUser, requireAuth } from "@/lib/auth";
import { parseWibDateInput } from "@/lib/utils";
import { agendaUpdateSchema, getFirstZodError } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const [row] = await db
      .select({
        id: agendas.id,
        title: agendas.title,
        slug: agendas.slug,
        description: agendas.description,
        coverImage: agendas.coverImage,
        startDate: agendas.startDate,
        endDate: agendas.endDate,
        timeText: agendas.timeText,
        location: agendas.location,
        organizer: agendas.organizer,
        category: agendas.category,
        registrationUrl: agendas.registrationUrl,
        contactPerson: agendas.contactPerson,
        status: agendas.status,
        authorId: agendas.authorId,
        reviewedById: agendas.reviewedById,
        reviewNote: agendas.reviewNote,
        reviewedAt: agendas.reviewedAt,
        publishedAt: agendas.publishedAt,
        createdAt: agendas.createdAt,
        updatedAt: agendas.updatedAt,
        author: {
          id: users.id,
          name: users.name,
          jabatan: users.jabatan,
          bidang: users.bidang,
        },
      })
      .from(agendas)
      .leftJoin(users, eq(agendas.authorId, users.id))
      .where(eq(agendas.id, id))
      .limit(1);

    if (!row) {
      return NextResponse.json(
        { error: "Agenda kegiatan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (row.status !== "PUBLISHED") {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        return NextResponse.json(
          { error: "Silakan masuk untuk mengakses agenda ini." },
          { status: 401 }
        );
      }
      if (currentUser.role !== "ADMIN" && currentUser.id !== row.authorId) {
        return NextResponse.json(
          { error: "Anda tidak memiliki izin melihat agenda ini." },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({ agenda: row.status === "PUBLISHED" ? publicContent(row) : row });
  } catch (error) {
    console.error("GET /api/agendas/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail agenda." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const [existing] = await db
      .select()
      .from(agendas)
      .where(eq(agendas.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Agenda kegiatan tidak ditemukan." },
        { status: 404 }
      );
    }

    const isAdmin = auth.user.role === "ADMIN";
    if (!isAdmin && existing.authorId !== auth.user.id) {
      return NextResponse.json(
        { error: "Anda hanya dapat mengubah agenda milik sendiri." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Format payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const parsed = agendaUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const nextStartDate = data.startDate
      ? parseWibDateInput(data.startDate)
      : existing.startDate;
    if (Number.isNaN(nextStartDate.getTime())) {
      return NextResponse.json(
        { error: "Tanggal mulai tidak valid." },
        { status: 400 }
      );
    }

    let nextEndDate = existing.endDate;
    if (data.endDate !== undefined) {
      if (!data.endDate || data.endDate.trim() === "") {
        nextEndDate = null;
      } else {
        nextEndDate = parseWibDateInput(data.endDate);
        if (Number.isNaN(nextEndDate.getTime())) {
          return NextResponse.json(
            { error: "Tanggal selesai tidak valid." },
            { status: 400 }
          );
        }
        if (nextEndDate.getTime() < nextStartDate.getTime()) {
          return NextResponse.json(
            {
              error:
                "Tanggal selesai tidak boleh lebih awal dari tanggal mulai.",
            },
            { status: 400 }
          );
        }
      }
    }

    const now = new Date();
    let nextStatus = existing.status;
    let nextPublishedAt = existing.publishedAt;
    let nextReviewedById = existing.reviewedById;
    let nextReviewedAt = existing.reviewedAt;
    let nextReviewNote = existing.reviewNote;

    if (isAdmin) {
      if (data.status) {
        nextStatus = data.status;
        if (data.status === "PUBLISHED") {
          nextPublishedAt = existing.publishedAt ?? now;
          nextReviewedById = auth.user.id;
          nextReviewedAt = now;
        }
      }
    } else {
      nextStatus = data.status === "DRAFT" ? "DRAFT" : "PENDING";
      nextPublishedAt = null;
      nextReviewedById = null;
      nextReviewedAt = null;
      nextReviewNote = null;
    }

    await db
      .update(agendas)
      .set({
        title: data.title ?? existing.title,
        description: data.description ?? existing.description,
        coverImage:
          data.coverImage !== undefined
            ? data.coverImage?.trim() || null
            : existing.coverImage,
        startDate: nextStartDate,
        endDate: nextEndDate,
        timeText: data.timeText ?? existing.timeText,
        location: data.location ?? existing.location,
        organizer: data.organizer ?? existing.organizer,
        category: data.category ?? existing.category,
        registrationUrl:
          data.registrationUrl !== undefined
            ? data.registrationUrl?.trim() || null
            : existing.registrationUrl,
        contactPerson:
          data.contactPerson !== undefined
            ? data.contactPerson?.trim() || null
            : existing.contactPerson,
        status: nextStatus,
        publishedAt: nextPublishedAt,
        reviewedById: nextReviewedById,
        reviewedAt: nextReviewedAt,
        reviewNote: nextReviewNote,
        updatedAt: now,
      })
      .where(eq(agendas.id, id));

    const [updated] = await db
      .select()
      .from(agendas)
      .where(eq(agendas.id, id))
      .limit(1);

    return NextResponse.json({ agenda: updated });
  } catch (error) {
    console.error("PATCH /api/agendas/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui agenda kegiatan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const [existing] = await db
      .select()
      .from(agendas)
      .where(eq(agendas.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Agenda kegiatan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (auth.user.role !== "ADMIN" && existing.authorId !== auth.user.id) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin menghapus agenda ini." },
        { status: 403 }
      );
    }

    await db.delete(agendas).where(eq(agendas.id, id));
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/agendas/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus agenda kegiatan." },
      { status: 500 }
    );
  }
}
