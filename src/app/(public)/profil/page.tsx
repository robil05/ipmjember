import { asc, eq } from "drizzle-orm";
import {
  AtSign,
  Compass,
  History,
  Layers,
  Mail,
  MapPin,
  Phone,
  PlayCircle,
  Target,
  Users,
} from "lucide-react";
import Link from "next/link";
import { db } from "@/db";
import { orgProfile, users } from "@/db/schema";
import {
  BIDANG_DETAILS,
  PENGURUS_HARIAN_ROLES,
  normalizeBidangName,
} from "@/lib/constants";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profil PD IPM Kabupaten Jember",
  description:
    "Visi, misi, sejarah singkat, bidang pengurus harian, 10 bidang gerakan, dan struktur pimpinan Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Jember.",
};

export default async function ProfilPage() {
  const [profile] = await db
    .select()
    .from(orgProfile)
    .where(eq(orgProfile.id, "pd-ipm-jember"))
    .limit(1);

  const leaders = await db
    .select()
    .from(users)
    .where(eq(users.showInLeadership, true))
    .orderBy(asc(users.leadershipOrder), asc(users.name));

  const missionLines = (profile?.mission || "")
    .split("\n")
    .map((m) => m.trim())
    .filter(Boolean);

  return (
    <div className="pb-16">
      {/* Header - Clean Editorial Warm White */}
      <section className="relative overflow-hidden border-b border-line bg-canvas-warm py-10 text-ink sm:py-14">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 90% 10%, rgba(250, 204, 21, 0.24) 0%, rgba(254, 249, 195, 0.16) 28%, transparent 56%), radial-gradient(circle at 6% 92%, rgba(250, 204, 21, 0.08) 0%, transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <span className="inline-flex rounded-full border border-amber-200 bg-primary-soft px-3.5 py-1 text-xs font-bold tracking-wider text-accent-hover uppercase">
                {profile?.periode || "Periode Berjalan"}
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {profile?.name ||
                  "Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Jember"}
              </h1>
              <p className="mt-3 font-serif text-lg font-semibold italic text-accent">
                {profile?.tagline ||
                  "Nuun, walqalami wama yasturun — Pelajar Jember Berkemajuan"}
              </p>
              <p className="mt-4 text-base leading-relaxed text-ink-muted">
                {profile?.about}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-center rounded-3xl border border-line bg-white p-5 shadow-lg shadow-zinc-900/5">
              <img
                src="/images/logo-ipm-jember.png"
                alt="Logo Resmi PD IPM Kabupaten Jember Griya Nawasena"
                className="h-36 w-36 object-contain sm:h-40 sm:w-40"
              />
              <span className="mt-3 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold text-accent-hover">
                Griya Nawasena • PD IPM Jember
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-amber-200/80 bg-accent-soft p-7 lg:col-span-5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-ink">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-ink">
              Visi Gerakan
            </h2>
            <p className="mt-3 font-serif text-lg leading-relaxed text-ink">
              &ldquo;{profile?.vision}&rdquo;
            </p>
          </div>

          <div className="rounded-3xl border border-line bg-white p-7 lg:col-span-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-dark text-primary">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-ink">
              Misi &amp; Arah Perjuangan
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              {missionLines.map((item, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-line bg-canvas px-4 py-3 text-ink"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Sejarah Singkat */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-line bg-white p-7 sm:p-9">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-accent-hover">
              <History className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
              Jejak &amp; Khittah Gerakan di Jember
            </h2>
          </div>
          <p className="mt-4 leading-relaxed text-ink-muted">
            {profile?.history}
          </p>
        </div>
      </section>

      {/* Bidang Pengurus Harian & 10 Bidang Gerakan */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-accent uppercase">
          <Layers className="h-4 w-4" />
          Struktur Organisasi &amp; Program
        </div>
        <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Bidang Pengurus Harian &amp; 10 Bidang Gerakan
        </h2>

        <div className="mt-7 rounded-2xl border border-amber-200/80 bg-accent-soft p-5 sm:p-6">
          <span className="inline-flex rounded-full border border-amber-200 bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-accent-hover uppercase">
            Pengurus Harian
          </span>
          <h3 className="mt-2.5 text-lg font-extrabold text-ink sm:text-xl">
            Bidang Pengurus Harian
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            Unsur pimpinan inti pengarah kebijakan, administrasi, dan tata
            kelola keuangan PD IPM Kabupaten Jember.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PENGURUS_HARIAN_ROLES.map((roleName, idx) => (
              <div
                key={roleName}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-amber-200/80 bg-white px-4 py-3"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-extrabold text-ink">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 break-words text-sm font-bold text-ink">
                  {roleName}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-ink sm:text-xl">
            10 Bidang Gerakan PD IPM Jember
          </h3>
          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-accent-hover">
            10 Bidang
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BIDANG_DETAILS.map((b) => (
            <div
              key={b.name}
              className="min-w-0 rounded-2xl border border-line bg-white p-5 transition hover:border-amber-300"
            >
              <span className="inline-flex rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-bold text-accent-hover">
                {b.name}
              </span>
              <h4 className="mt-3 break-words text-base font-bold text-ink">
                {b.fullName}
              </h4>
              <p className="mt-2 break-words text-xs leading-relaxed text-ink-muted">
                {b.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Struktur Pimpinan */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-accent uppercase">
          <Users className="h-4 w-4" />
          Dewan Pimpinan
        </div>
        <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Struktur Pimpinan Daerah
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          Klik profil pimpinan untuk melihat biodata dan karya tulisan yang
          telah diterbitkan.
        </p>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {leaders.map((leader) => (
            <Link
              key={leader.id}
              href={`/penulis/${leader.id}`}
              className="group rounded-2xl border border-line bg-white p-6 text-center transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-zinc-900/5"
            >
              {leader.image ? (
                <img
                  src={leader.image}
                  alt={leader.name}
                  referrerPolicy="no-referrer"
                  className="mx-auto h-20 w-20 rounded-full object-cover ring-4 ring-primary-soft"
                />
              ) : (
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-dark text-xl font-extrabold text-primary ring-4 ring-primary-soft">
                  {getInitials(leader.name)}
                </div>
              )}

              <h3 className="mt-4 text-base font-bold text-ink group-hover:text-accent">
                {leader.name}
              </h3>
              <p className="mt-1 text-xs font-bold text-accent">
                {leader.jabatan || "Pimpinan Daerah"}
              </p>
              {normalizeBidangName(leader.bidang) && (
                <p className="mt-1 break-words text-xs text-ink-muted">
                  {normalizeBidangName(leader.bidang)}
                </p>
              )}
              {leader.instagram && (
                <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-ink-muted">
                  <AtSign className="h-3 w-3 text-accent" />
                  {leader.instagram}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Kontak & Sekretariat */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-line bg-canvas-warm p-7 sm:p-9">
          <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
            Sekretariat &amp; Kontak Resmi
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-muted uppercase">
                  Alamat
                </p>
                <p className="mt-1 break-words text-sm text-ink">
                  {profile?.address}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-muted uppercase">
                  Email
                </p>
                <p className="mt-1 break-all text-sm text-ink sm:break-words">
                  {profile?.email}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-muted uppercase">
                  WhatsApp / Telepon
                </p>
                <p className="mt-1 break-words text-sm text-ink">
                  {profile?.phone}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
              <PlayCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-muted uppercase">
                  Media Sosial
                </p>
                <p className="mt-1 break-words text-sm text-ink">
                  IG: {profile?.instagram}
                </p>
                <p className="break-words text-xs text-ink-muted">
                  YT: {profile?.youtube}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
