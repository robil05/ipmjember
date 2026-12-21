import { PortalImage } from "@/components/PortalImage";
import { ProfilePhoto } from "@/components/ProfilePhoto";
import { Clock, Eye, Quote } from "lucide-react";
import Link from "next/link";
import {
  estimateReadingTime,
  formatDateID,
  getInitials,
} from "@/lib/utils";

export interface ArticleCardItem {
  id: string;
  type: "BERITA" | "OPINI";
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  category: string;
  publishedAt: Date | number | string | null;
  createdAt: Date | number | string;
  views: number;
  featured?: boolean;
  author: {
    id: string;
    name: string;
    jabatan: string | null;
    image: string | null;
  } | null;
}

export function ArticleCard({ article }: { article: ArticleCardItem }) {
  const isOpini = article.type === "OPINI";
  const href = isOpini ? `/opini/${article.slug}` : `/berita/${article.slug}`;
  const displayDate = formatDateID(article.publishedAt ?? article.createdAt);
  const readTime = estimateReadingTime(article.content);

  if (isOpini) {
    return (
      <article className="group flex flex-col justify-between rounded-2xl border border-line border-l-4 border-l-primary bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:border-l-primary hover:shadow-lg hover:shadow-zinc-900/5">
        <div>
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-accent-soft px-3 py-1 text-xs font-bold text-accent-hover">
              <Quote className="h-3 w-3 text-accent" />
              {article.category}
            </span>
            <span className="text-xs font-medium text-ink-muted">
              {readTime}
            </span>
          </div>

          <Link href={href} className="block">
            <h3 className="break-words font-serif text-xl font-bold leading-snug text-ink transition-colors group-hover:text-accent">
              {article.title}
            </h3>
          </Link>

          <p className="mt-3 line-clamp-3 break-words text-sm leading-relaxed text-ink-muted">
            {article.excerpt}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            {article.author?.image ? (
              <ProfilePhoto width={36} height={36} sizes="36px" loading="lazy" decoding="async"
                src={article.author.image}
                alt={article.author.name}
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-primary-soft"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-dark text-xs font-bold text-primary">
                {getInitials(article.author?.name || "IPM")}
              </div>
            )}
            <div className="min-w-0">
              <Link
                href={article.author ? `/penulis/${article.author.id}` : "#"}
                className="block truncate text-xs font-bold text-ink hover:text-accent"
              >
                {article.author?.name || "Kader IPM Jember"}
              </Link>
              <span className="block truncate text-[11px] text-ink-muted">
                {article.author?.jabatan || "Penulis Pelajar"}
              </span>
            </div>
          </div>
          <span className="text-[11px] font-medium text-ink-muted">
            {displayDate}
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-zinc-900/5">
      <Link href={href} className="relative block aspect-[16/9] overflow-hidden bg-dark">
        <PortalImage width={1200} height={600} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" loading="lazy" decoding="async"
          src={article.coverImage || "/images/banner-rakerda.svg"}
          alt={article.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-[11px] font-extrabold tracking-wide text-ink shadow-xs">
          {article.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="mb-2 flex items-center gap-3 text-xs text-ink-muted">
            <span>{displayDate}</span>
            <span className="text-zinc-300">•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-accent" />
              {readTime}
            </span>
          </div>

          <Link href={href}>
            <h3 className="line-clamp-2 break-words text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent">
              {article.title}
            </h3>
          </Link>

          <p className="mt-2.5 line-clamp-2 break-words text-sm leading-relaxed text-ink-muted">
            {article.excerpt}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-line pt-3.5 text-xs text-ink-muted">
          <Link
            href={article.author ? `/penulis/${article.author.id}` : "#"}
            className="font-semibold text-ink hover:text-accent"
          >
            {article.author?.name || "Redaksi PD IPM"}
          </Link>
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5 text-accent" />
            {article.views}
          </span>
        </div>
      </div>
    </article>
  );
}
