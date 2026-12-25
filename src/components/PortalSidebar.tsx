"use client";

import { ProfilePhoto } from "@/components/ProfilePhoto";
import {
  BarChart3,
  Newspaper,
  Building,
  Network,
  CalendarPlus,
  CheckSquare,
  ExternalLink,
  FileStack,
  FolderDown,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  PenSquare,
  UserCircle2,
  Users,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { RoleBadge } from "@/components/RoleBadge";
import type { UserRole } from "@/lib/constants";
import { getInitials } from "@/lib/utils";

interface PortalSidebarProps {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
    jabatan: string | null;
  };
  pendingCount: number;
  newAduanCount?: number;
}

export function PortalSidebar({
  user,
  pendingCount,
  newAduanCount = 0,
}: PortalSidebarProps) {
  const pathname = usePathname();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);

  const mobileOpen = mobileOpenPath === pathname;
  const isAdmin = user.role === "ADMIN";

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpenPath(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  function isActive(href: string) {
    if (href === "/dashboard" || href === "/admin") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const navContent = (
    <div className="flex min-h-full flex-col justify-between gap-6 p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <BrandLogo href="/" subtitle="Portal User & Admin" />
          <button
            type="button"
            onClick={() => setMobileOpenPath(null)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas hover:text-ink lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-line bg-canvas p-3.5">
          <div className="flex items-center gap-3">
            {user.image ? (
              <ProfilePhoto width={40} height={40} sizes="40px"
                src={user.image}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-ink">
                {getInitials(user.name)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-ink-muted">
                {user.jabatan || user.email}
              </p>
            </div>
          </div>
          <div className="mt-2.5">
            <RoleBadge role={user.role} />
          </div>
        </div>

        <div className="space-y-1">
          <p className="px-3 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
            Menu Utama
          </p>

          <Link
            href="/profil-saya"
            onClick={() => setMobileOpenPath(null)}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
              isActive("/profil-saya")
                ? "bg-primary font-bold text-ink"
                : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
            }`}
          >
            <UserCircle2 className="h-4 w-4" />
            Profil Saya
          </Link>

          <Link
            href="/dashboard"
            onClick={() => setMobileOpenPath(null)}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
              isActive("/dashboard")
                ? "bg-primary font-bold text-ink"
                : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>

          {user.role !== "USER" && <Link href="/dashboard/redaksi"
            onClick={()=>setMobileOpenPath(null)}
            className={"flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold "+
            (isActive("/dashboard/redaksi")?"bg-primary":"text-ink-muted hover:bg-canvas")}>
            <Newspaper size={16}/> Meja redaksi
          </Link>}

          <Link
            href="/dashboard/statistik"
            onClick={()=>setMobileOpenPath(null)}
            className={"flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm " +
              (isActive("/dashboard/statistik") ? "bg-primary font-bold text-ink" : "font-semibold text-ink-muted hover:bg-canvas")}
          >
            <BarChart3 className="h-4 w-4"/>
            Statistik redaksi
          </Link>

          <Link
            href="/dashboard/tulis"
            onClick={() => setMobileOpenPath(null)}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
              isActive("/dashboard/tulis")
                ? "bg-primary font-bold text-ink"
                : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
            }`}
          >
            <PenSquare className="h-4 w-4" />
            Tulis Berita / Opini
          </Link>

          <Link
            href="/dashboard/agenda/baru"
            onClick={() => setMobileOpenPath(null)}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
              isActive("/dashboard/agenda")
                ? "bg-primary font-bold text-ink"
                : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
            }`}
          >
            <CalendarPlus className="h-4 w-4" />
            Ajukan Agenda
          </Link>
        </div>

        {isAdmin && (
          <div className="space-y-1">
            <p className="px-3 text-[11px] font-bold tracking-wider text-accent uppercase">
              Panel Admin
            </p>

            <Link
              href="/admin"
              onClick={() => setMobileOpenPath(null)}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive("/admin")
                  ? "bg-primary font-bold text-ink"
                  : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CheckSquare className="h-4 w-4" />
                Antrean Persetujuan
              </span>
              {pendingCount > 0 && (
                <span className="rounded-full bg-dark px-2 py-0.5 text-[11px] font-extrabold text-primary">
                  {pendingCount}
                </span>
              )}
            </Link>

            <Link
              href="/admin/konten"
              onClick={() => setMobileOpenPath(null)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive("/admin/konten")
                  ? "bg-primary font-bold text-ink"
                  : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <FileStack className="h-4 w-4" />
              Semua Konten
            </Link>

            <Link
              href="/admin/dokumen"
              onClick={() => setMobileOpenPath(null)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive("/admin/dokumen")
                  ? "bg-primary font-bold text-ink"
                  : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <FolderDown className="h-4 w-4" />
              Kelola Dokumen
            </Link>

            <Link
              href="/admin/aduan"
              onClick={() => setMobileOpenPath(null)}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive("/admin/aduan")
                  ? "bg-primary font-bold text-ink"
                  : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <MessageSquareHeart className="h-4 w-4" />
                Pojok Aduan
              </span>
              {newAduanCount > 0 && (
                <span className="rounded-full bg-dark px-2 py-0.5 text-[11px] font-extrabold text-primary">
                  {newAduanCount}
                </span>
              )}
            </Link>

            <Link href="/admin/direktori" onClick={()=>setMobileOpenPath(null)}
              className={"flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold "+(isActive("/admin/direktori")?"bg-primary":"text-ink-muted hover:bg-canvas")}>
              <Network size={16}/>Kelola Peta Cabang dan Ranting
            </Link>
            <Link
              href="/admin/pengguna"
              onClick={() => setMobileOpenPath(null)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive("/admin/pengguna")
                  ? "bg-primary font-bold text-ink"
                  : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <Users className="h-4 w-4" />
              Kelola Pengguna
            </Link>

            <Link
              href="/admin/profil-organisasi"
              onClick={() => setMobileOpenPath(null)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive("/admin/profil-organisasi")
                  ? "bg-primary font-bold text-ink"
                  : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <Building className="h-4 w-4" />
              Profil Organisasi
            </Link>
          </div>
        )}
      </div>

      <div className="space-y-1 border-t border-line pt-4">
        <Link
          href="/"
          onClick={() => setMobileOpenPath(null)}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
        >
          <ExternalLink className="h-4 w-4" />
          Website Publik
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-t-4 border-primary border-b border-line bg-white px-4 py-3 lg:hidden">
        <BrandLogo href="/" subtitle="Portal PD IPM" />
        <button
          type="button"
          onClick={() =>
            setMobileOpenPath((prev) => (prev === pathname ? null : pathname))
          }
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line text-ink"
          aria-label="Toggle menu portal"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-dark/40"
            onClick={() => setMobileOpenPath(null)}
          />
          <aside className="relative z-50 h-full w-72 max-w-[85vw] overflow-y-auto border-t-4 border-primary bg-white shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-line bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto border-t-4 border-primary">
          {navContent}
        </div>
      </aside>
    </>
  );
}
