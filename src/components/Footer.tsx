import { eq } from "drizzle-orm";
import { AtSign, LogIn, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { db } from "@/db";
import { orgProfile } from "@/db/schema";
import {
  buildGoogleMapsUrl,
  buildInstagramUrl,
  buildWhatsAppUrl,
} from "@/lib/site";

const FALLBACK_CONTACT = {
  address:
    "Gedung Dakwah Muhammadiyah, Jl. Bondoyudo No. 11, Patrang, Jember",
  email: "sekretariat@ipmjember.or.id",
  phone: "+62 852-3400-1961",
  instagram: "@pdipmjember",
};

export async function Footer() {
  let profile: {
    address: string;
    email: string;
    phone: string;
    instagram: string;
  } | null = null;

  try {
    const [row] = await db
      .select({
        address: orgProfile.address,
        email: orgProfile.email,
        phone: orgProfile.phone,
        instagram: orgProfile.instagram,
      })
      .from(orgProfile)
      .where(eq(orgProfile.id, "pd-ipm-jember"))
      .limit(1);
    if (row) profile = row;
  } catch {
    profile = null;
  }

  const address = profile?.address || FALLBACK_CONTACT.address;
  const email = profile?.email || FALLBACK_CONTACT.email;
  const phone = profile?.phone || FALLBACK_CONTACT.phone;
  const instagram = profile?.instagram || FALLBACK_CONTACT.instagram;

  const mapsHref = buildGoogleMapsUrl(address);
  const mailHref = `mailto:${email.trim()}`;
  const waHref = buildWhatsAppUrl(phone);
  const igHref = buildInstagramUrl(instagram);

  return (
    <footer className="mt-auto border-t-4 border-primary bg-[#111827] text-zinc-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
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

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-12 sm:gap-6 lg:col-span-8 lg:gap-8">
            <div className="sm:col-span-3">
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
                  <Link href="/direktori" className="hover:text-primary">Peta Cabang dan Ranting</Link>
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
                <li>
                  <Link href="/unduhan" className="hover:text-primary">
                    Pusat Unduhan
                  </Link>
                </li>
                <li>
                  <Link href="/pojok-aduan" className="hover:text-primary">
                    Pojok Aduan
                  </Link>
                </li>
              </ul>
            </div>

            <div className="sm:col-span-4">
              <h3 className="text-xs font-bold tracking-wider text-primary uppercase">
                Portal Akun
              </h3>
              <div className="mt-4 space-y-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-primary transition hover:border-primary hover:bg-primary hover:text-[#111827]"
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0" />
                  <span>Masuk Portal</span>
                </Link>
                <p className="text-xs leading-relaxed text-zinc-400">
                  Akses dashboard penulis berita/opini, pengajuan agenda, serta
                  moderasi pimpinan melalui satu pintu login Google.
                </p>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-5">
              <h3 className="text-xs font-bold tracking-wider text-primary uppercase">
                Sekretariat
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 break-words underline-offset-4 transition hover:text-primary hover:underline"
                  >
                    {address}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <a
                    href={mailHref}
                    className="min-w-0 break-all underline-offset-4 transition hover:text-primary hover:underline sm:text-[13px] sm:whitespace-nowrap sm:break-normal lg:text-sm"
                  >
                    {email}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 break-words underline-offset-4 transition hover:text-primary hover:underline"
                  >
                    {phone}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <AtSign className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <a
                    href={igHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 break-words underline-offset-4 transition hover:text-primary hover:underline"
                  >
                    {instagram}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-zinc-400 sm:flex-row sm:text-left">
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
