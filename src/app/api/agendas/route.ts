import { publicContent } from "@/lib/public-content";
import crypto from "node:crypto";
import { and, asc, desc, eq, gte, sql, lt } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agendas, users } from "@/db/schema";
import { requireAdmin, requireAuth } from "@/lib/auth";
import {
  generateUniqueSlug,
  getStartOfTodayWIB,
  parseWibDateInput,
} from "@/lib/utils";
import { agendaCreateSchema, getFirstZodError } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");
    const mine = searchParams.get("mine");
    const timeframe = searchParams.get("timeframe"); // upcoming | past | all
    const categoryParam = searchParams.get("category");
    const statusParam = searchParams.get("status");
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
            agendas.status,
            statusParam as "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED"
          )
        );
      }
    } else if (mine === "true") {
      const auth = await requireAuth();
      if (auth.error) return auth.error;
      conditions.push(eq(agendas.authorId, auth.user.id));
    } else {
      conditions.push(eq(agendas.status, "PUBLISHED"));
    }

    if (categoryParam && categoryParam !== "Semua") {
      conditions.push(eq(agendas.category, categoryParam));
    }

    const startOfToday = getStartOfTodayWIB();

    if (timeframe === "upcoming") {
      conditions.push(gte(sql<number>`coalesce(${agendas.endDate}, ${agendas.startDate})`, startOfToday.getTime()));
    } else if (timeframe === "past") {
      conditions.push(lt(sql<number>`coalesce(${agendas.endDate}, ${agendas.startDate})`, startOfToday.getTime()));
    }

    const rows = await db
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
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(
        timeframe === "upcoming"
          ? asc(agendas.startDate)
          : desc(agendas.startDate)
      )
      .limit(limit);

    return NextResponse.json({ agendas: scope === "admin" || mine === "true" ? rows : rows.map(publicContent) });
  } catch (error) {
    console.error("GET /api/agendas error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar agenda." },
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

    const parsed = agendaCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const startDate = parseWibDateInput(data.startDate);
    if (Number.isNaN(startDate.getTime())) {
      return NextResponse.json(
        { error: "Tanggal mulai kegiatan tidak valid." },
        { status: 400 }
      );
    }

    let endDate: Date | null = null;
    if (data.endDate && data.endDate.trim() !== "") {
      endDate = parseWibDateInput(data.endDate);
      if (Number.isNaN(endDate.getTime())) {
        return NextResponse.json(
          { error: "Tanggal selesai kegiatan tidak valid." },
          { status: 400 }
        );
      }
      if (endDate.getTime() < startDate.getTime()) {
        return NextResponse.json(
          { error: "Tanggal selesai tidak boleh lebih awal dari tanggal mulai." },
          { status: 400 }
        );
      }
    }

    const isAdmin = auth.user.role === "ADMIN";
    const now = new Date();
    const nextStatus: "DRAFT" | "PENDING" | "PUBLISHED" = isAdmin
      ? data.status || "PENDING"
      : data.status === "DRAFT"
        ? "DRAFT"
        : "PENDING";

    const slug = await generateUniqueSlug(data.title, async (candidate) => {
      if (candidate === "kalender") return true;
      const [found] = await db
        .select({ id: agendas.id })
        .from(agendas)
        .where(eq(agendas.slug, candidate))
        .limit(1);
      return Boolean(found);
    });

    const newAgenda = {
      id: `agd-${crypto.randomUUID()}`,
      title: data.title,
      slug,
      description: data.description,
      coverImage: data.coverImage?.trim() || null,
      startDate,
      endDate,
      timeText: data.timeText,
      location: data.location,
      organizer: data.organizer,
      category: data.category,
      registrationUrl: data.registrationUrl?.trim() || null,
      contactPerson: data.contactPerson?.trim() || null,
      status: nextStatus,
      authorId: auth.user.id,
      reviewedById: nextStatus === "PUBLISHED" ? auth.user.id : null,
      reviewNote: null,
      reviewedAt: nextStatus === "PUBLISHED" ? now : null,
      publishedAt: nextStatus === "PUBLISHED" ? now : null,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(agendas).values(newAgenda);

    return NextResponse.json({ agenda: newAgenda }, { status: 201 });
  } catch (error) {
    console.error("POST /api/agendas error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan agenda kegiatan." },
      { status: 500 }
    );
  }
}
