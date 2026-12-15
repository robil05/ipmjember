import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureOrgProfileStatsColumns } from "@/db/org-profile";
import { orgProfile } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getFirstZodError, orgProfileUpdateSchema } from "@/lib/validation";

const ORG_ID = "pd-ipm-jember";

export async function GET() {
  try {
    await ensureOrgProfileStatsColumns();

    const [profile] = await db
      .select()
      .from(orgProfile)
      .where(eq(orgProfile.id, ORG_ID))
      .limit(1);

    return NextResponse.json({ profile: profile || null });
  } catch (error) {
    console.error("GET /api/admin/org-profile error:", error);
    return NextResponse.json(
      { error: "Gagal memuat profil organisasi." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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

    const parsed = orgProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await ensureOrgProfileStatsColumns();

    const now = new Date();
    const [existing] = await db
      .select({ id: orgProfile.id })
      .from(orgProfile)
      .where(eq(orgProfile.id, ORG_ID))
      .limit(1);

    if (existing) {
      await db
        .update(orgProfile)
        .set({
          ...parsed.data,
          updatedAt: now,
        })
        .where(eq(orgProfile.id, ORG_ID));
    } else {
      await db.insert(orgProfile).values({
        id: ORG_ID,
        ...parsed.data,
        updatedAt: now,
      });
    }

    const [updated] = await db
      .select()
      .from(orgProfile)
      .where(eq(orgProfile.id, ORG_ID))
      .limit(1);

    revalidatePath("/");
    revalidatePath("/profil");

    return NextResponse.json({ profile: updated });
  } catch (error) {
    console.error("PATCH /api/admin/org-profile error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui profil organisasi." },
      { status: 500 }
    );
  }
}
