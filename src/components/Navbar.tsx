"use client";

import { PortalTools } from "./PortalTools";
import { PortalImage } from "@/components/PortalImage";
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { RoleBadge } from "@/components/RoleBadge";
import { normalizeUserRole } from "@/lib/constants";
import { getInitials } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/direktori", label: "Peta Cabang dan Ranting" },
  { href: "/berita", label: "Berita" },
  { href: "/opini", label: "Opini Pelajar" },
  { href: "/agenda", label: "Agenda" },
  { href: "/galeri", label: "Galeri" },
  { href: "/unduhan", label: "Unduhan" },
  { href: "/pojok-aduan", label: "Pojok Aduan" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const mobileOpen = mobileOpenPath === pathname;
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpenPath(null);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (mobileButton.current?.getAttribute("aria-expanded") === "true") mobileButton.current.focus();
        setMenuOpenPath(null);
        setMobileOpenPath(null);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function toggleMenu() {
    setMobileOpenPath(null);
    setMenuOpenPath((prev) => (prev === pathname ? null : pathname));
  }

  function toggleMobile() {
    setMenuOpenPath(null);
    setMobileOpenPath((prev) => (prev === pathname ? null : pathname));
  }

  const userRole = session?.user
    ? normalizeUserRole(session.user.role)
    : "USER";

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-dark/25 backdrop-blur-[1px] xl:hidden"
          onClick={() => setMobileOpenPath(null)}
          aria-hidden="true"
        />
      )}

      <header className="sticky top-0 z-40 border-t-4 border-primary border-b border-line bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl 2xl:max-w-[90rem] items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Utama">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href} aria-current={isActive(item.href) ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-1.5 py-2 text-sm 2xl:px-2 transition-colors ${
                  isActive(item.href)
                    ? "bg-primary-soft font-bold text-ink"
                    : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <PortalTools />
            {session?.user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={toggleMenu}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-line bg-canvas py-1 pr-2.5 pl-1 text-left transition hover:border-primary sm:gap-2.5 sm:pr-3 sm:pl-1.5"
                >
                  {session.user.image ? (
                    <PortalImage width={32} height={32} sizes="32px"
                      src={session.user.image}
                      alt={session.user.name || "Pengguna"}
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-ink">
                      {getInitials(session.user.name || "IP")}
                    </div>
                  )}
                  <div className="hidden max-w-24 truncate text-left sm:block xl:hidden 2xl:block">
                    <span className="block max-w-[120px] truncate text-xs font-bold text-ink">
                      {session.user.name}
                    </span>
                    <span className="block text-[10px] font-semibold text-accent">
                      {userRole === "ADMIN" ? "Admin" : "User"}
                    </span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-ink-muted" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-white p-2 shadow-xl shadow-zinc-900/10">
                    <div className="border-b border-line px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-ink">
                        {session.user.name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {session.user.email}
                      </p>
                      <div className="mt-2">
                        <RoleBadge role={userRole} />
                      </div>
                    </div>

                    <div className="mt-1.5 space-y-0.5">
                      <Link
                        href="/profil-saya"
                        onClick={() => setMenuOpenPath(null)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-accent-soft"
                      >
                        <UserCircle2 className="h-4 w-4 text-accent" />
                        Profil Saya
                      </Link>

                      <Link
                        href="/dashboard"
                        onClick={() => setMenuOpenPath(null)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-accent-soft"
                      >
                        <LayoutDashboard className="h-4 w-4 text-accent" />
                        Dashboard
                      </Link>

                      {userRole === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpenPath(null)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-accent-hover hover:bg-accent-soft"
                        >
                          <ShieldCheck className="h-4 w-4 text-accent" />
                          Panel Admin &amp; Persetujuan
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpenPath(null);
                          signOut({ callbackUrl: "/" });
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-dark px-3.5 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-dark-hover sm:px-4"
              >
                <LogIn className="h-4 w-4 text-primary" />
                <span>Masuk</span>
              </Link>
            )}

            <button
              type="button"
              ref={mobileButton}
              onClick={toggleMobile}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink xl:hidden"
              aria-label="Menu navigasi"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-white px-4 py-4 xl:hidden">
            <nav className="flex flex-col gap-1" aria-label="Menu Seluler">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href} aria-current={isActive(item.href) ? "page" : undefined}
                  onClick={() => setMobileOpenPath(null)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm ${
                    isActive(item.href)
                      ? "bg-primary-soft font-bold text-ink"
                      : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-4 border-t border-line pt-4">
              {session?.user ? (
                <div className="space-y-1">
                  <p className="px-3.5 pb-1 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    Akun Saya
                  </p>
                  <Link
                    href="/profil-saya"
                    onClick={() => setMobileOpenPath(null)}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-accent-soft"
                  >
                    <UserCircle2 className="h-4 w-4 text-accent" />
                    Profil Saya
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpenPath(null)}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-accent-soft"
                  >
                    <LayoutDashboard className="h-4 w-4 text-accent" />
                    Dashboard
                  </Link>
                  {userRole === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpenPath(null)}
                      className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-accent-hover hover:bg-accent-soft"
                    >
                      <ShieldCheck className="h-4 w-4 text-accent" />
                      Panel Admin &amp; Persetujuan
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpenPath(null);
                      signOut({ callbackUrl: "/" });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpenPath(null)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-dark px-4 py-2.5 text-sm font-bold text-white transition hover:bg-dark-hover"
                >
                  <LogIn className="h-4 w-4 text-primary" />
                  Masuk Akun Google
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
