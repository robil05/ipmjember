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
    <Link href={href} className="inline-flex items-center gap-3 group">
      <div
        className={`shrink-0 transition-transform duration-200 group-hover:scale-105 ${
          dark ? "rounded-xl bg-white/95 p-1 shadow-xs" : ""
        }`}
      >
        <img
          src="/images/logo-ipm-jember.png"
          alt="Logo PD IPM Kabupaten Jember"
          className="h-11 w-11 object-contain"
        />
      </div>
      <div className="leading-tight">
        <span
          className={`block text-sm font-extrabold tracking-tight ${
            dark ? "text-primary" : "text-ink"
          }`}
        >
          PD IPM JEMBER
        </span>
        <span
          className={`block text-[11px] font-medium ${
            dark ? "text-zinc-300" : "text-ink-muted"
          }`}
        >
          {subtitle}
        </span>
      </div>
    </Link>
  );
}
