import crypto from "node:crypto";
import { asc, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agendas, articles, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { normalizeBidangName, normalizeUserRole } from "@/lib/constants";
import { adminUserCreateSchema, getFirstZodError } from "@/lib/validation";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const allUsers = await db
      .select()
      .from(users)
      .orderBy(asc(users.leadershipOrder), desc(users.createdAt));

    const allArticles = await db
      .select({ authorId: articles.authorId })
      .from(articles);

    const allAgendas = await db
      .select({ authorId: agendas.authorId })
      .from(agendas);

    const articleCounts = new Map<string, number>();
    for (const row of allArticles) {
      articleCounts.set(row.authorId, (articleCounts.get(row.authorId) || 0) + 1);
    }

    const agendaCounts = new Map<string, number>();
    for (const row of allAgendas) {
      agendaCounts.set(row.authorId, (agendaCounts.get(row.authorId) || 0) + 1);
    }

    const enriched = allUsers.map((u) => ({
      ...u,
      role: normalizeUserRole(u.role),
      bidang: normalizeBidangName(u.bidang) || null,
      articleCount: articleCounts.get(u.id) || 0,
      agendaCount: agendaCounts.get(u.id) || 0,
    }));

    return NextResponse.json({ users: enriched });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pengguna." },
      { status: 500 }
    );
  }
}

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

    const parsed = adminUserCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedEmail = data.email.trim().toLowerCase();

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "Email Google tersebut sudah terdaftar di sistem." },
        { status: 409 }
      );
    }

    const now = new Date();
    const newUser = {
      id: `usr-${crypto.randomUUID()}`,
      email: normalizedEmail,
      name: data.name,
      image: null,
      role: data.role,
      jabatan: data.jabatan?.trim() || null,
      bidang: normalizeBidangName(data.bidang) || null,
      asalPimpinan: data.asalPimpinan?.trim() || "PD IPM Kabupaten Jember",
      bio: null,
      phone: null,
      instagram: null,
      isActive: true,
      showInLeadership: Boolean(data.showInLeadership),
      leadershipOrder: data.leadershipOrder ?? 50,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(users).values(newUser);

    return NextResponse.json(
      { user: { ...newUser, articleCount: 0, agendaCount: 0 } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun pengguna." },
      { status: 500 }
    );
  }
}
