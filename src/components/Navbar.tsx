"use client";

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
import { getInitials } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/berita", label: "Berita" },
  { href: "/opini", label: "Opini Pelajar" },
  { href: "/agenda", label: "Agenda" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-t-4 border-primary border-b border-line bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Utama">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-xl px-3.5 py-2 text-sm transition-colors ${
                isActive(item.href)
                  ? "bg-primary-soft font-bold text-ink"
                  : "font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {status === "loading" ? (
            <div className="h-9 w-28 animate-pulse rounded-xl bg-zinc-200" />
          ) : session?.user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-line bg-canvas py-1 pr-3 pl-1.5 text-left transition hover:border-primary"
              >
                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || "Pengguna"}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-ink">
                    {getInitials(session.user.name || "IP")}
                  </div>
                )}
                <div className="hidden text-left sm:block">
                  <span className="block max-w-[120px] truncate text-xs font-bold text-ink">
                    {session.user.name}
                  </span>
                  <span className="block text-[10px] font-semibold text-accent">
                    {session.user.role === "ADMIN"
                      ? "Admin PD IPM"
                      : session.user.role === "PIMPINAN"
                        ? "Pimpinan IPM"
                        : "Anggota"}
                  </span>
                </div>
                <ChevronDown className="h-4 w-4 text-ink-muted" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-line bg-white p-2 shadow-xl shadow-zinc-900/10">
                  <div className="border-b border-line px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-ink">
                      {session.user.name}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {session.user.email}
                    </p>
                    <div className="mt-2">
                      <RoleBadge role={session.user.role} />
                    </div>
                  </div>

                  <div className="mt-1.5 space-y-0.5">
                    <Link
                      href="/profil-saya"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-accent-soft"
                    >
                      <UserCircle2 className="h-4 w-4 text-accent" />
                      Profil Saya
                    </Link>

                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-accent-soft"
                    >
                      <LayoutDashboard className="h-4 w-4 text-accent" />
                      Dashboard Pimpinan
                    </Link>

                    {session.user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-accent-hover hover:bg-accent-soft"
                      >
                        <ShieldCheck className="h-4 w-4 text-accent" />
                        Panel Admin &amp; Persetujuan
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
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
              className="inline-flex items-center gap-2 rounded-xl bg-dark px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-dark-hover"
            >
              <LogIn className="h-4 w-4 text-primary" />
              <span className="hidden sm:inline">Masuk Pimpinan</span>
              <span className="sm:hidden">Masuk</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink md:hidden"
            aria-label="Toggle menu navigasi"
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
        <div className="border-t border-line bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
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
        </div>
      )}
    </header>
  );
}
