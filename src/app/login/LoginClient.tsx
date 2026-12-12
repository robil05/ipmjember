"use client";

import { AlertCircle, ArrowLeft, Loader2, Shield, UserCheck } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

interface LoginClientProps {
  googleConfigured: boolean;
  devLoginEnabled: boolean;
  errorCode: string | null;
  callbackUrl: string;
}

const DEMO_ACCOUNTS = [
  {
    email: "admin@ipmjember.or.id",
    label: "Admin PD IPM (Ketua Umum)",
    detail: "Setujui/tolak konten, kelola akun Google pimpinan & profil organisasi",
    badge: "ADMIN",
  },
  {
    email: "pip@ipmjember.or.id",
    label: "Pimpinan Bidang PIP",
    detail: "Tulis Berita & Opini Pelajar, ajukan ke antrean persetujuan Admin",
    badge: "PIMPINAN",
  },
  {
    email: "perkaderan@ipmjember.or.id",
    label: "Pimpinan Bidang Perkaderan",
    detail: "Kelola agenda Taruna Melati & berita perkaderan",
    badge: "PIMPINAN",
  },
  {
    email: "kader@ipmjember.or.id",
    label: "Anggota / Kader PC Sumbersari",
    detail: "Status menunggu verifikasi pimpinan; dapat mengedit profil sendiri",
    badge: "ANGGOTA",
  },
];

function getErrorMessage(code: string | null): string | null {
  if (!code) return null;
  if (code === "AccountDisabled") {
    return "Akun Anda saat ini dinonaktifkan oleh Admin PD IPM Jember.";
  }
  if (code === "AccessDenied") {
    return "Akses masuk ditolak oleh sistem autentikasi Google.";
  }
  if (code === "CredentialsSignin") {
    return "Gagal masuk menggunakan akun uji coba.";
  }
  return "Terjadi kendala saat masuk. Silakan coba kembali.";
}

export function LoginClient({
  googleConfigured,
  devLoginEnabled,
  errorCode,
  callbackUrl,
}: LoginClientProps) {
  const router = useRouter();
  const [loadingTarget, setLoadingTarget] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(
    getErrorMessage(errorCode)
  );

  async function handleGoogleLogin() {
    setLocalError(null);
    setLoadingTarget("google");
    await signIn("google", { callbackUrl });
  }

  async function handleDemoLogin(email: string, roleBadge: string) {
    setLocalError(null);
    setLoadingTarget(email);
    try {
      const res = await signIn("demo-login", {
        email,
        redirect: false,
      });
      if (!res || res.error) {
        setLocalError(
          res?.error === "AccountDisabled"
            ? "Akun ini sedang dinonaktifkan oleh Admin."
            : "Gagal masuk dengan akun uji coba."
        );
        setLoadingTarget(null);
        return;
      }
      const nextRoute =
        roleBadge === "ADMIN"
          ? "/admin"
          : roleBadge === "ANGGOTA"
            ? "/profil-saya"
            : callbackUrl;
      router.push(nextRoute);
      router.refresh();
    } catch {
      setLocalError("Terjadi kesalahan saat masuk.");
      setLoadingTarget(null);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda Publik
          </Link>
        </div>

        <div className="rounded-3xl border border-line border-t-4 border-t-primary bg-white p-7 shadow-xl shadow-zinc-900/5 sm:p-9">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-primary-soft px-3 py-1 text-xs font-bold text-accent-hover">
            <Shield className="h-3.5 w-3.5 text-accent" />
            Portal Pimpinan &amp; Admin
          </span>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Masuk dengan Akun Google
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Gunakan akun Google resmi atau akun yang telah didaftarkan oleh
            Admin PD IPM Kabupaten Jember untuk mengelola profil, mengirim
            berita/opini, dan mengajukan agenda kegiatan.
          </p>

          {localError && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{localError}</span>
            </div>
          )}

          <div className="mt-6">
            {googleConfigured ? (
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loadingTarget !== null}
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-line-strong bg-white px-5 py-3.5 text-sm font-bold text-ink shadow-xs transition hover:border-primary hover:bg-accent-soft disabled:opacity-60"
              >
                {loadingTarget === "google" ? (
                  <Loader2 className="h-5 w-5 animate-spin text-accent" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                )}
                Masuk dengan Akun Google
              </button>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-accent-soft p-4 text-xs leading-relaxed text-ink">
                <p className="font-bold">
                  Google OAuth belum dikonfigurasi di .env.local
                </p>
                <p className="mt-1 text-ink-muted">
                  Isi <code className="rounded bg-white px-1 font-semibold text-ink">GOOGLE_CLIENT_ID</code>{" "}
                  dan <code className="rounded bg-white px-1 font-semibold text-ink">GOOGLE_CLIENT_SECRET</code>{" "}
                  dari Google Cloud Console (lihat panduan di{" "}
                  <code className="rounded bg-white px-1 font-semibold text-ink">README.md</code>)
                  untuk mengaktifkan tombol Login Google secara langsung.
                </p>
              </div>
            )}
          </div>

          {devLoginEnabled && (
            <div className="mt-8 border-t border-line pt-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
                  <UserCheck className="h-4 w-4" />
                  Mode Uji Coba Lokal (Dev Login)
                </span>
                <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[10px] font-bold text-ink-muted">
                  ENABLE_DEV_LOGIN=true
                </span>
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">
                Pilih akun simulasi untuk menguji alur pengiriman konten
                Pimpinan hingga persetujuan Admin secara instan.
              </p>

              <div className="mt-4 space-y-2.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loadingTarget !== null}
                    onClick={() => handleDemoLogin(acc.email, acc.badge)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-canvas px-4 py-3 text-left transition hover:border-primary hover:bg-accent-soft disabled:opacity-60"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-bold text-ink">
                          {acc.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            acc.badge === "ADMIN"
                              ? "bg-dark text-primary"
                              : acc.badge === "PIMPINAN"
                                ? "bg-primary text-ink"
                                : "border border-amber-200 bg-accent-soft text-accent-hover"
                          }`}
                        >
                          {acc.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-ink-muted">
                        {acc.detail}
                      </p>
                    </div>
                    {loadingTarget === acc.email && (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-accent" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
