import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agendas, articles, users } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { normalizeBidangName, normalizeUserRole } from "@/lib/constants";
import { getFirstZodError, profileUpdateSchema } from "@/lib/validation";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const myArticles = await db
      .select({ status: articles.status })
      .from(articles)
      .where(eq(articles.authorId, auth.user.id));

    const myAgendas = await db
      .select({ status: agendas.status })
      .from(agendas)
      .where(eq(agendas.authorId, auth.user.id));

    const stats = {
      articleCount: myArticles.length,
      agendaCount: myAgendas.length,
      publishedCount:
        myArticles.filter((a) => a.status === "PUBLISHED").length +
        myAgendas.filter((a) => a.status === "PUBLISHED").length,
      pendingCount:
        myArticles.filter((a) => a.status === "PENDING").length +
        myAgendas.filter((a) => a.status === "PENDING").length,
    };

    return NextResponse.json({ user: auth.user, stats });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { error: "Gagal memuat profil akun." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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

    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const now = new Date();

    await db
      .update(users)
      .set({
        name: data.name,
        jabatan:
          data.jabatan !== undefined
            ? data.jabatan?.trim() || null
            : auth.user.jabatan,
        bidang:
          data.bidang !== undefined
            ? normalizeBidangName(data.bidang) || null
            : auth.user.bidang,
        asalPimpinan:
          data.asalPimpinan !== undefined
            ? data.asalPimpinan?.trim() || null
            : auth.user.asalPimpinan,
        bio:
          data.bio !== undefined ? data.bio?.trim() || null : auth.user.bio,
        phone:
          data.phone !== undefined
            ? data.phone?.trim() || null
            : auth.user.phone,
        instagram:
          data.instagram !== undefined
            ? data.instagram?.trim() || null
            : auth.user.instagram,
        image:
          data.image !== undefined
            ? data.image?.trim() || null
            : auth.user.image,
        updatedAt: now,
      })
      .where(eq(users.id, auth.user.id));

    const [updated] = await db
      .select()
      .from(users)
      .where(eq(users.id, auth.user.id))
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
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui profil." },
      { status: 500 }
    );
  }
}
