"use client";

import { PortalImage } from "@/components/PortalImage";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  PenSquare,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { signIn } from "next-auth/react";
import { useState } from "react";

interface LoginClientProps {
  googleConfigured: boolean;
  devLoginEnabled: boolean;
  errorCode: string | null;
  callbackUrl: string | null;
  whatsappUrl: string;
}

const DEMO_ACCOUNTS = [
  {
    email: "admin@ipmjember.or.id",
    label: "Admin PD IPM",
    detail:
      "Kelola persetujuan konten, pengguna (User & Admin), dokumen & profil organisasi",
    badge: "ADMIN",
  },
  {
    email: "pip@ipmjember.or.id",
    label: "Kader / Kontributor",
    detail:
      "Masuk langsung ke Dashboard tanpa persetujuan Admin untuk menulis Berita, Opini & Agenda",
    badge: "USER",
  },
];

const KADER_FEATURES = [
  "Tulis & publikasikan Berita Gerakan dan Opini Pelajar",
  "Ajukan Agenda Kegiatan Cabang & Ranting se-Jember",
  "Kelola Profil Penulis & pantau status moderasi konten",
] as const;

const ADMIN_FEATURES = [
  "Moderasi & persetujuan antrean berita, opini, dan agenda",
  "Kelola pengguna, struktur pimpinan & profil organisasi",
  "Upload & kelola arsip dokumen resmi PD IPM Jember",
] as const;

function getErrorMessage(code: string | null): string | null {
  if (!code) return null;
  if (code === "AccountDisabled") {
    return "Akun Anda saat ini dinonaktifkan oleh Admin PD IPM Jember.";
  }
  if (code === "AccessDenied") {
    return "Akses masuk ditolak oleh sistem autentikasi Google.";
  }
  if (code === "OAuthCallback" || code === "OAuthAccountNotLinked") {
    return "Autentikasi Google gagal diselesaikan. Silakan coba masuk kembali dengan akun Gmail Anda.";
  }
  if (code === "CredentialsSignin") {
    return "Gagal masuk menggunakan akun uji coba.";
  }
  return "Terjadi kendala saat masuk. Silakan coba kembali.";
}

function GoogleMark() {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white shadow-2xs">
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" aria-hidden="true">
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
    </span>
  );
}

export function LoginClient({
  googleConfigured,
  devLoginEnabled,
  errorCode,
  callbackUrl,
  whatsappUrl,
}: LoginClientProps) {
  const [loadingTarget, setLoadingTarget] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(
    getErrorMessage(errorCode)
  );

  async function handleGoogleLogin(targetKey: string, destination: string) {
    if (!googleConfigured || loadingTarget !== null) return;
    setLocalError(null);
    setLoadingTarget(targetKey);
    try {
      await signIn("google", { callbackUrl: destination });
    } catch {
      setLocalError("Gagal menghubungkan ke layanan login Google.");
      setLoadingTarget(null);
    }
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
          ? callbackUrl || "/admin"
          : callbackUrl || "/dashboard";
      window.location.replace(nextRoute);
    } catch {
      setLocalError("Terjadi kesalahan saat masuk.");
      setLoadingTarget(null);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FFFDF5] px-4 py-5 sm:px-6 sm:py-8">
      {/* Subtle golden glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 8%, rgba(250, 204, 21, 0.22) 0%, rgba(254, 249, 195, 0.14) 28%, transparent 56%), radial-gradient(circle at 86% 18%, rgba(217, 119, 6, 0.09) 0%, transparent 45%), radial-gradient(circle at 50% 95%, rgba(250, 204, 21, 0.1) 0%, transparent 48%)",
        }}
      />

      <div className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col">
        {/* Top-left floating back pill */}
        <div className="flex items-center justify-start">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-amber-200/90 bg-white/95 px-4 py-2 text-xs font-bold text-[#111827] shadow-xs backdrop-blur-xs transition hover:border-primary hover:bg-primary-soft"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-accent" />
            Kembali ke Beranda
          </a>
        </div>

        {/* Centered Brand Header */}
        <div className="mx-auto mt-6 max-w-2xl text-center sm:mt-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200/90 bg-white p-2.5 shadow-md shadow-amber-900/5 sm:h-18 sm:w-18">
            <PortalImage width={96} height={96} sizes="96px"
              src="/images/logo-ipm-jember.png"
              alt="Logo Resmi PD IPM Kabupaten Jember"
              className="h-full w-full object-contain"
            />
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            Masuk ke Portal PD IPM Jember
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
            Pilih akses portal yang sesuai menggunakan akun Google Anda.
          </p>
        </div>

        {/* Auth Error Alert */}
        {localError && (
          <div
            role="alert"
            className="mx-auto mt-6 flex w-full max-w-4xl items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 shadow-2xs"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span className="min-w-0 break-words">{localError}</span>
          </div>
        )}

        {/* Dual Portal Cards */}
        <div className="mt-7 grid w-full grid-cols-1 gap-6 md:grid-cols-2">
          {/* Card 1: Portal Kader & Kontributor */}
          <section className="group flex min-w-0 flex-col justify-between rounded-3xl border border-line border-t-4 border-t-primary bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl hover:shadow-amber-900/5 sm:p-7">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-200/80 bg-primary-soft text-accent-hover">
                  <PenSquare className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-amber-200 bg-primary-soft px-3 py-1 text-[11px] font-extrabold tracking-wider text-accent-hover uppercase">
                  KADER / KONTRIBUTOR
                </span>
              </div>

              <h2 className="mt-5 text-xl font-extrabold tracking-tight text-[#111827]">
                Portal Kader &amp; Kontributor
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Untuk kader, pengurus PC/PR, dan kontributor pelajar
                Muhammadiyah se-Kabupaten Jember.
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-ink">
                {KADER_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span className="min-w-0 break-words">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={() =>
                  handleGoogleLogin("google-kader", callbackUrl || "/dashboard")
                }
                disabled={!googleConfigured || loadingTarget !== null}
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-primary px-5 py-3.5 text-sm font-extrabold text-[#111827] shadow-xs transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingTarget === "google-kader" ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[#111827]" />
                ) : (
                  <GoogleMark />
                )}
                <span>Masuk dengan Google (Kader)</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </section>

          {/* Card 2: Portal Pimpinan & Admin */}
          <section className="group flex min-w-0 flex-col justify-between rounded-3xl border border-line border-t-4 border-t-[#111827] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-xl hover:shadow-zinc-900/5 sm:p-7">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-primary shadow-xs">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-[#111827] px-3 py-1 text-[11px] font-extrabold tracking-wider text-primary uppercase">
                  ADMIN PD IPM
                </span>
              </div>

              <h2 className="mt-5 text-xl font-extrabold tracking-tight text-[#111827]">
                Portal Pimpinan &amp; Admin
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Akses khusus jajaran Admin &amp; Pimpinan Daerah IPM Kabupaten
                Jember yang telah terdaftar.
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-ink">
                {ADMIN_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111827]" />
                    <span className="min-w-0 break-words">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={() =>
                  handleGoogleLogin("google-admin", callbackUrl || "/admin")
                }
                disabled={!googleConfigured || loadingTarget !== null}
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingTarget === "google-admin" ? (
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                ) : (
                  <GoogleMark />
                )}
                <span>Masuk dengan Google (Admin)</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </section>
        </div>

        {/* Google Not Configured Helper */}
        {!googleConfigured && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-accent-soft p-4 text-xs leading-relaxed text-ink">
            <p className="font-bold">
              Google OAuth belum dikonfigurasi di .env.local
            </p>
            <p className="mt-1 text-ink-muted">
              Isi{" "}
              <code className="rounded bg-white px-1 font-semibold text-ink">
                GOOGLE_CLIENT_ID
              </code>{" "}
              dan{" "}
              <code className="rounded bg-white px-1 font-semibold text-ink">
                GOOGLE_CLIENT_SECRET
              </code>{" "}
              dari Google Cloud Console untuk mengaktifkan tombol Login Google.
            </p>
          </div>
        )}

        {/* Bottom Info Strip */}
        <div className="mt-6 rounded-2xl border border-amber-200/80 bg-white/95 px-5 py-4 text-center text-xs leading-relaxed text-ink-muted shadow-2xs sm:text-sm">
          Login menggunakan akun Gmail Anda. Akun baru otomatis terdaftar
          sebagai Kontributor — butuh akses Admin?{" "}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-accent underline decoration-amber-300 underline-offset-4 transition hover:text-[#111827]"
          >
            Hubungi Sekretariat PD IPM Jember
          </a>
          .
        </div>

        {/* Dev Login Panel (only when ENABLE_DEV_LOGIN=true) */}
        {devLoginEnabled && (
          <div className="mt-6 rounded-3xl border border-line bg-white/95 p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
                <UserCheck className="h-4 w-4" />
                Mode Uji Coba Lokal (Dev Login)
              </span>
              <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[10px] font-bold text-ink-muted">
                ENABLE_DEV_LOGIN=true
              </span>
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              Pilih akun simulasi untuk menguji peran Kontributor/User dan Admin
              secara instan di lingkungan pengembangan.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loadingTarget !== null}
                  onClick={() => handleDemoLogin(acc.email, acc.badge)}
                  className="flex w-full min-w-0 items-center justify-between gap-3 rounded-2xl border border-line bg-canvas px-4 py-3 text-left transition hover:border-primary hover:bg-accent-soft disabled:opacity-60"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-ink">
                        {acc.label}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          acc.badge === "ADMIN"
                            ? "bg-[#111827] text-primary"
                            : "bg-primary text-[#111827]"
                        }`}
                      >
                        {acc.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 break-words text-xs text-ink-muted">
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
  );
}
