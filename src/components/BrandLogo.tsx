import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  dark?: boolean;
  subtitle?: string;
}

export function BrandLogo({
  href = "/",
  dark = false,
  subtitle = "Kabupaten Jember",
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className="group inline-flex min-w-0 items-center gap-2.5 sm:gap-3"
    >
      <div
        className={`shrink-0 transition-transform duration-200 group-hover:scale-105 ${
          dark ? "rounded-xl bg-white/95 p-1 shadow-xs" : ""
        }`}
      >
        <img
          src="/images/logo-ipm-jember.png"
          alt="Logo PD IPM Kabupaten Jember"
          className="h-9 w-9 object-contain sm:h-11 sm:w-11"
        />
      </div>
      <div className="min-w-0 leading-tight">
        <span
          className={`block truncate text-sm font-extrabold tracking-tight ${
            dark ? "text-primary" : "text-ink"
          }`}
        >
          PD IPM JEMBER
        </span>
        <span
          className={`block truncate text-[11px] font-medium ${
            dark ? "text-zinc-300" : "text-ink-muted"
          }`}
        >
          {subtitle}
        </span>
      </div>
    </Link>
  );
}
