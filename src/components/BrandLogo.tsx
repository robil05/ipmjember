import { PortalImage } from "@/components/PortalImage";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  dark?: boolean;
  subtitle?: string;
  nativeNavigation?: boolean;
}

export function BrandLogo({
  href = "/",
  dark = false,
  subtitle = "Griya Nawasena",
  nativeNavigation = false,
}: BrandLogoProps) {
  const isScriptSubtitle = subtitle === "Griya Nawasena";
  const className = "group inline-flex min-w-0 items-center gap-2.5 sm:gap-3";
  const content = (
    <>
      <div
        className={`shrink-0 transition-transform duration-200 group-hover:scale-105 ${
          dark ? "rounded-xl bg-white/95 p-1 shadow-xs" : ""
        }`}
      >
        <PortalImage width={36} height={36} sizes="36px" loading="eager"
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
          className={
            isScriptSubtitle
              ? `block truncate pr-0.5 font-script text-[15px] font-semibold leading-tight sm:text-base ${
                  dark ? "text-amber-300" : "text-amber-700"
                }`
              : `block truncate text-[11px] font-medium ${
                  dark ? "text-zinc-300" : "text-ink-muted"
                }`
          }
        >
          {subtitle}
        </span>
      </div>
    </>
  );

  if (nativeNavigation) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}
