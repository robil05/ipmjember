import { AtSign, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  return (
    <footer className="mt-auto border-t-4 border-primary bg-dark text-zinc-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BrandLogo dark subtitle="Ikatan Pelajar Muhammadiyah" />
            <p className="mt-4 max-w-md font-serif text-base italic text-primary">
              &ldquo;Nuun, walqalami wama yasturun&rdquo;
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-300">
              Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Jember —
              menggerakkan dakwah pelajar, literasi ilmu, dan kaderisasi yang
              berkemajuan di seluruh sekolah dan cabang Muhammadiyah se-Jember.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-primary uppercase">
                Navigasi
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li>
                  <Link href="/" className="hover:text-primary">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link href="/profil" className="hover:text-primary">
                    Profil Organisasi
                  </Link>
                </li>
                <li>
                  <Link href="/berita" className="hover:text-primary">
                    Berita Gerakan
                  </Link>
                </li>
                <li>
                  <Link href="/opini" className="hover:text-primary">
                    Opini Pelajar
                  </Link>
                </li>
                <li>
                  <Link href="/agenda" className="hover:text-primary">
                    Agenda Kegiatan
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-primary uppercase">
                Portal Kader
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li>
                  <Link href="/login" className="hover:text-primary">
                    Masuk Akun Google
                  </Link>
                </li>
                <li>
                  <Link href="/profil-saya" className="hover:text-primary">
                    Profil Saya
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-primary">
                    Dashboard Pimpinan
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-primary">
                    Panel Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-bold tracking-wider text-primary uppercase">
                Sekretariat
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    Gedung Dakwah Muhammadiyah, Jl. Bondoyudo No. 11, Patrang,
                    Jember
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-primary" />
                  <span>sekretariat@ipmjember.or.id</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-primary" />
                  <span>+62 852-3400-1961</span>
                </li>
                <li className="flex items-center gap-2">
                  <AtSign className="h-4 w-4 shrink-0 text-primary" />
                  <span>@pdipmjember</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Pimpinan Daerah Ikatan Pelajar
            Muhammadiyah Kabupaten Jember.
          </p>
          <p className="font-semibold text-primary/90">
            Pelajar Berkemajuan • Jawa Timur
          </p>
        </div>
      </div>
    </footer>
  );
}
