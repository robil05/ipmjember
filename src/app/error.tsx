"use client";

import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-line border-t-4 border-t-primary bg-canvas-warm p-7 text-center shadow-lg shadow-zinc-900/5 sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Terjadi Kendala Saat Memuat Halaman
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
          Mohon maaf, sistem mengalami gangguan sementara saat memproses
          permintaan Anda. Silakan muat ulang atau kembali ke beranda.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-bold text-ink transition hover:border-primary hover:bg-accent-soft sm:w-auto"
          >
            <Home className="h-4 w-4 text-accent" />
            Ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
