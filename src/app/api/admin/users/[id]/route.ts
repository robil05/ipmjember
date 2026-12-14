import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDocumentsTable } from "@/db/documents";
import { ensureMediaAssetsTable } from "@/db/media";
import {
  agendas,
  articles,
  documents,
  mediaAssets,
  users,
} from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { normalizeBidangName, normalizeUserRole } from "@/lib/constants";
import { adminUserUpdateSchema, getFirstZodError } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Akun pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Format payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const parsed = adminUserUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (id === auth.user.id && data.isActive === false) {
      return NextResponse.json(
        { error: "Tidak dapat menonaktifkan akun Admin Anda sendiri." },
        { status: 400 }
      );
    }

    const removingAdminStatus =
      existing.role === "ADMIN" &&
      existing.isActive &&
      ((data.role && data.role !== "ADMIN") || data.isActive === false);

    if (removingAdminStatus) {
      const activeAdmins = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.role, "ADMIN"), eq(users.isActive, true)));

      if (activeAdmins.length <= 1) {
        return NextResponse.json(
          { error: "Minimal harus ada satu Admin aktif di sistem." },
          { status: 400 }
        );
      }
    }

    await db
      .update(users)
      .set({
        name: data.name ?? existing.name,
        role: data.role ?? existing.role,
        jabatan:
          data.jabatan !== undefined
            ? data.jabatan?.trim() || null
            : existing.jabatan,
        bidang:
          data.bidang !== undefined
            ? normalizeBidangName(data.bidang) || null
            : existing.bidang,
        asalPimpinan:
          data.asalPimpinan !== undefined
            ? data.asalPimpinan?.trim() || null
            : existing.asalPimpinan,
        isActive:
          typeof data.isActive === "boolean" ? data.isActive : existing.isActive,
        showInLeadership:
          typeof data.showInLeadership === "boolean"
            ? data.showInLeadership
            : existing.showInLeadership,
        leadershipOrder:
          typeof data.leadershipOrder === "number"
            ? data.leadershipOrder
            : existing.leadershipOrder,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));

    const [updated] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return NextResponse.json({
      user: updated
        ? {
            ...updated,
            role: normalizeUserRole(updated.role),
            bidang: normalizeBidangName(updated.bidang) || null,
          }
        : updated,
    });
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui data pengguna." },
      { status: 500 }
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

    if (id === auth.user.id) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun Admin Anda sendiri yang sedang login." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Akun pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    if (normalizeUserRole(existing.role) === "ADMIN" && existing.isActive) {
      const activeAdmins = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.role, "ADMIN"), eq(users.isActive, true)));

      if (activeAdmins.length <= 1) {
        return NextResponse.json(
          { error: "Minimal harus ada satu Admin aktif di sistem." },
          { status: 400 }
        );
      }
    }

    const now = new Date();
    const transferredArticles = await db
      .update(articles)
      .set({ authorId: auth.user.id, updatedAt: now })
      .where(eq(articles.authorId, id))
      .returning({ id: articles.id });

    await db
      .update(articles)
      .set({ reviewedById: null })
      .where(eq(articles.reviewedById, id));

    const transferredAgendas = await db
      .update(agendas)
      .set({ authorId: auth.user.id, updatedAt: now })
      .where(eq(agendas.authorId, id))
      .returning({ id: agendas.id });

    await db
      .update(agendas)
      .set({ reviewedById: null })
      .where(eq(agendas.reviewedById, id));

    await ensureDocumentsTable();
    await db
      .update(documents)
      .set({ uploadedById: null })
      .where(eq(documents.uploadedById, id));

    await ensureMediaAssetsTable();
    await db
      .update(mediaAssets)
      .set({ uploadedById: null })
      .where(eq(mediaAssets.uploadedById, id));

    await db.delete(users).where(eq(users.id, id));

    return NextResponse.json({
      deleted: true,
      transferredArticles: transferredArticles.length,
      transferredAgendas: transferredAgendas.length,
    });
  } catch (error) {
    console.error("DELETE /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus akun pengguna." },
      { status: 500 }
    );
  }
}
