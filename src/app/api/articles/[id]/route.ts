import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { getCurrentUser, requirePimpinanOrAdmin } from "@/lib/auth";
import { articleUpdateSchema, getFirstZodError } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const [row] = await db
      .select({
        id: articles.id,
        type: articles.type,
        title: articles.title,
        slug: articles.slug,
        excerpt: articles.excerpt,
        content: articles.content,
        coverImage: articles.coverImage,
        category: articles.category,
        tags: articles.tags,
        status: articles.status,
        featured: articles.featured,
        authorId: articles.authorId,
        reviewedById: articles.reviewedById,
        reviewNote: articles.reviewNote,
        reviewedAt: articles.reviewedAt,
        publishedAt: articles.publishedAt,
        views: articles.views,
        createdAt: articles.createdAt,
        updatedAt: articles.updatedAt,
        author: {
          id: users.id,
          name: users.name,
          jabatan: users.jabatan,
          bidang: users.bidang,
          image: users.image,
        },
      })
      .from(articles)
      .leftJoin(users, eq(articles.authorId, users.id))
      .where(eq(articles.id, id))
      .limit(1);

    if (!row) {
      return NextResponse.json(
        { error: "Tulisan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (row.status !== "PUBLISHED") {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        return NextResponse.json(
          { error: "Silakan masuk untuk mengakses tulisan ini." },
          { status: 401 }
        );
      }
      if (currentUser.role !== "ADMIN" && currentUser.id !== row.authorId) {
        return NextResponse.json(
          { error: "Anda tidak memiliki izin melihat tulisan ini." },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({ article: row });
  } catch (error) {
    console.error("GET /api/articles/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail tulisan." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePimpinanOrAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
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

    const isAdmin = auth.user.role === "ADMIN";
    if (!isAdmin && existing.authorId !== auth.user.id) {
      return NextResponse.json(
        { error: "Anda hanya dapat mengubah tulisan milik sendiri." },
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

    const parsed = articleUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const now = new Date();
    const nextType = data.type ?? existing.type;

    let nextStatus = existing.status;
    let nextFeatured = existing.featured;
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
      if (typeof data.featured === "boolean") {
        nextFeatured = nextType === "BERITA" ? data.featured : false;
      } else if (nextType !== "BERITA") {
        nextFeatured = false;
      }
    } else {
      // PIMPINAN cannot publish directly; editing any article returns to DRAFT or PENDING.
      nextStatus = data.status === "DRAFT" ? "DRAFT" : "PENDING";
      nextFeatured = false;
      nextPublishedAt = null;
      nextReviewedById = null;
      nextReviewedAt = null;
      nextReviewNote = null;
    }

    await db
      .update(articles)
      .set({
        type: nextType,
        title: data.title ?? existing.title,
        excerpt: data.excerpt ?? existing.excerpt,
        content: data.content ?? existing.content,
        coverImage:
          data.coverImage !== undefined
            ? data.coverImage?.trim() || null
            : existing.coverImage,
        category: data.category ?? existing.category,
        tags:
          data.tags !== undefined
            ? data.tags?.trim() || null
            : existing.tags,
        status: nextStatus,
        featured: nextFeatured,
        publishedAt: nextPublishedAt,
        reviewedById: nextReviewedById,
        reviewedAt: nextReviewedAt,
        reviewNote: nextReviewNote,
        updatedAt: now,
      })
      .where(eq(articles.id, id));

    const [updated] = await db
      .select()
      .from(articles)
      .where(eq(articles.id, id))
      .limit(1);

    return NextResponse.json({ article: updated });
  } catch (error) {
    console.error("PATCH /api/articles/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui tulisan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePimpinanOrAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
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

    if (auth.user.role !== "ADMIN" && existing.authorId !== auth.user.id) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin menghapus tulisan ini." },
        { status: 403 }
      );
    }

    await db.delete(articles).where(eq(articles.id, id));
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/articles/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus tulisan." },
      { status: 500 }
    );
  }
}
