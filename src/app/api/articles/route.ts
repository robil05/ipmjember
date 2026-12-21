import { canPublish, parseSchedule } from "@/lib/publication";
import { visibleArticle } from "@/db/visibility";
import { normalizeTags } from "@/lib/editor";
import { publicContent } from "@/lib/public-content";
import crypto from "node:crypto";
import { and, desc, eq, like, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { generateUniqueSlug } from "@/lib/utils";
import { articleCreateSchema, getFirstZodError } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");
    const mine = searchParams.get("mine");
    const typeParam = searchParams.get("type");
    const categoryParam = searchParams.get("category");
    const statusParam = searchParams.get("status");
    const queryParam = searchParams.get("q")?.trim();
    const limitRaw = Number(searchParams.get("limit") || "50");
    const limit = Number.isFinite(limitRaw)
      ? Math.min(Math.max(Math.trunc(limitRaw), 1), 100)
      : 50;

    const conditions = [];

    if (scope === "admin") {
      const auth = await requireAdmin();
      if (auth.error) return auth.error;
      if (
        statusParam &&
        ["DRAFT", "PENDING", "PUBLISHED", "REJECTED"].includes(statusParam)
      ) {
        conditions.push(
          eq(
            articles.status,
            statusParam as "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED"
          )
        );
      }
    } else if (mine === "true") {
      const auth = await requireAuth();
      if (auth.error) return auth.error;
      conditions.push(eq(articles.authorId, auth.user.id));
      if (
        statusParam &&
        ["DRAFT", "PENDING", "PUBLISHED", "REJECTED"].includes(statusParam)
      ) {
        conditions.push(
          eq(
            articles.status,
            statusParam as "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED"
          )
        );
      }
    } else {
      conditions.push(visibleArticle());
    }

    if (typeParam === "BERITA" || typeParam === "OPINI") {
      conditions.push(eq(articles.type, typeParam));
    }

    if (categoryParam && categoryParam !== "Semua") {
      conditions.push(eq(articles.category, categoryParam));
    }

    if (queryParam) {
      const pattern = `%${queryParam}%`;
      conditions.push(
        or(like(articles.title, pattern), like(articles.excerpt, pattern))
      );
    }

    const rows = await db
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
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(articles.featured), desc(articles.publishedAt), desc(articles.createdAt))
      .limit(limit);

    return NextResponse.json({ articles: scope === "admin" || mine === "true" ? rows : rows.map(publicContent) });
  } catch (error) {
    console.error("GET /api/articles error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar tulisan." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Format payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const parsed = articleCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isAdmin = canPublish(auth.user.role);
    const now = new Date();

    const scheduled = data.schedule ? parseSchedule(data.schedule,now.getTime()) : null;
    if (data.schedule !== undefined && (!isAdmin || data.status !== "PUBLISHED" || !scheduled)) {
      return NextResponse.json({error:"Jadwal harus ditetapkan redaksi untuk waktu mendatang dalam WIB."},{status:400});
    }
    // Enforce approval workflow on server: USER can never self-publish or mark featured.
    const nextStatus: "DRAFT" | "PENDING" | "PUBLISHED" = isAdmin
      ? data.status || "PENDING"
      : data.status === "DRAFT"
        ? "DRAFT"
        : "PENDING";

    const nextFeatured =
      isAdmin && data.type === "BERITA" ? Boolean(data.featured) : false;

    const slug = await generateUniqueSlug(data.title, async (candidate) => {
      const [found] = await db
        .select({ id: articles.id })
        .from(articles)
        .where(eq(articles.slug, candidate))
        .limit(1);
      return Boolean(found);
    });

    const newArticle = {
      id: `art-${crypto.randomUUID()}`,
      type: data.type,
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: data.content,
      coverImage: data.coverImage?.trim() || null,
      category: data.category,
      tags: normalizeTags(data.tags ?? "") || null,
      status: nextStatus,
      featured: nextFeatured,
      authorId: auth.user.id,
      reviewedById: nextStatus === "PUBLISHED" ? auth.user.id : null,
      reviewNote: null,
      reviewedAt: nextStatus === "PUBLISHED" ? now : null,
      publishedAt: nextStatus === "PUBLISHED" ? scheduled ?? now : null,
      views: 0,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(articles).values(newArticle);

    return NextResponse.json({ article: newArticle }, { status: 201 });
  } catch (error) {
    console.error("POST /api/articles error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan tulisan." },
      { status: 500 }
    );
  }
}
