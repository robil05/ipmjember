import { ArrowLeft, Newspaper } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-line border-t-4 border-t-primary bg-canvas-warm p-7 text-center shadow-lg shadow-zinc-900/5 sm:p-10">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <p className="mt-6 text-xs font-extrabold tracking-widest text-accent uppercase">
          Kesalahan 404
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          Tautan yang Anda buka mungkin sudah dipindahkan, dihapus, atau alamat
          URL-nya kurang tepat.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/berita"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-bold text-ink transition hover:border-primary hover:bg-accent-soft sm:w-auto"
          >
            <Newspaper className="h-4 w-4 text-accent" />
            Lihat Berita
          </Link>
        </div>
      </div>
    </div>
  );
}
