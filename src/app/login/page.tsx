import { isLocalPath } from "@/lib/validation";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { orgProfile } from "@/db/schema";
import {
  getCurrentUser,
  isDevLoginEnabled,
  isGoogleAuthConfigured,
} from "@/lib/auth";
import { buildWhatsAppUrl } from "@/lib/site";
import { LoginClient } from "./LoginClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Masuk ke Portal PD IPM Jember",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const user = await getCurrentUser();
  const sp = await searchParams;

  if (user && !sp.error) {
    redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  let phone = "+62 852-3400-1961";
  try {
    const [row] = await db
      .select({ phone: orgProfile.phone })
      .from(orgProfile)
      .where(eq(orgProfile.id, "pd-ipm-jember"))
      .limit(1);
    if (row?.phone) {
      phone = row.phone;
    }
  } catch {
    phone = "+62 852-3400-1961";
  }

  const safeCallbackUrl =
    typeof sp.callbackUrl === "string" &&
    isLocalPath(sp.callbackUrl)
      ? sp.callbackUrl
      : null;

  return (
    <LoginClient
      googleConfigured={isGoogleAuthConfigured()}
      devLoginEnabled={isDevLoginEnabled()}
      errorCode={typeof sp.error === "string" ? sp.error : null}
      callbackUrl={safeCallbackUrl}
      whatsappUrl={buildWhatsAppUrl(phone)}
    />
  );
}
