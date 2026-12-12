import { redirect } from "next/navigation";
import {
  getCurrentUser,
  isDevLoginEnabled,
  isGoogleAuthConfigured,
} from "@/lib/auth";
import { LoginClient } from "./LoginClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Masuk Portal Pimpinan & Admin",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const user = await getCurrentUser();
  const sp = await searchParams;

  if (user && !sp.error) {
    redirect(user.role === "ANGGOTA" ? "/profil-saya" : "/dashboard");
  }

  return (
    <LoginClient
      googleConfigured={isGoogleAuthConfigured()}
      devLoginEnabled={isDevLoginEnabled()}
      errorCode={typeof sp.error === "string" ? sp.error : null}
      callbackUrl={
        typeof sp.callbackUrl === "string" && sp.callbackUrl.startsWith("/")
          ? sp.callbackUrl
          : "/dashboard"
      }
    />
  );
}
