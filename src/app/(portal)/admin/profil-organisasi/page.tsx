import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orgProfile } from "@/db/schema";
import { OrgProfileForm } from "./OrgProfileForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Profil Organisasi — Panel Admin",
};

export default async function AdminOrgProfilePage() {
  const [profile] = await db
    .select()
    .from(orgProfile)
    .where(eq(orgProfile.id, "pd-ipm-jember"))
    .limit(1);

  return <OrgProfileForm initialProfile={profile ?? null} />;
}
