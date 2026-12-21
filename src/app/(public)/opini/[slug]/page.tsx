import { visibleArticle } from "@/db/visibility";
import { ReadingProgress } from "@/components/ReadingProgress";
import { PortalImage } from "@/components/PortalImage";
import { ProfilePhoto } from "@/components/ProfilePhoto";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { ArrowLeft, Calendar, Clock, Eye, Feather, Tag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { RichContent } from "@/components/RichContent";
import { ShareButton } from "@/components/ShareButton";
import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { resolveOgImage } from "@/lib/site";
import {
  estimateReadingTime,
  formatDateID,
  getInitials,
  parseTags,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [article] = await db
    .select({
      title: articles.title,
      excerpt: articles.excerpt,
      coverImage: articles.coverImage,
      publishedAt: articles.publishedAt,
      updatedAt: articles.updatedAt,
    })
    .from(articles)
    .where(
      and(
        eq(articles.slug, slug),
        eq(articles.type, "OPINI"),
        visibleArticle()
      )
    )
    .limit(1);

  if (!article) return { title: "Opini Tidak Ditemukan" };

  const ogImage = resolveOgImage(article.coverImage);
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      type: "article",
      locale: "id_ID",
      url: `/opini/${slug}`,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.updatedAt?.toISOString(),
      images: [{ url: ogImage, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [ogImage],
    },
  };
}

export default async function OpiniDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [article] = await db
    .select({
      id: articles.id,
      type: articles.type,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      coverImage: articles.coverImage,
      category: articles.category,
      tags: articles.tags,
      publishedAt: articles.publishedAt,
      createdAt: articles.createdAt,
      views: articles.views,
      author: {
        id: users.id,
        name: users.name,
        jabatan: users.jabatan,
        bidang: users.bidang,
        bio: users.bio,
        image: users.image,
      },
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(
      and(
        eq(articles.slug, slug),
        eq(articles.type, "OPINI"),
        visibleArticle()
      )
    )
    .limit(1);

  if (!article) {
    notFound();
  }

  await db
    .update(articles)
    .set({ views: sql`${articles.views} + 1` })
    .where(eq(articles.id, article.id));

  const otherOpini = await db
    .select({
      id: articles.id,
      type: articles.type,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      coverImage: articles.coverImage,
      category: articles.category,
      publishedAt: articles.publishedAt,
      createdAt: articles.createdAt,
      views: articles.views,
      featured: articles.featured,
      author: {
        id: users.id,
        name: users.name,
        jabatan: users.jabatan,
        image: users.image,
      },
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(
      and(
        visibleArticle(),
        eq(articles.type, "OPINI"),
        ne(articles.id, article.id)
      )
    )
    .orderBy(desc(articles.publishedAt))
    .limit(3);

  const tags = parseTags(article.tags);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/opini"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Mimbar Opini Pelajar
      </Link>

      <article className="mt-6 rounded-3xl border border-line border-t-4 border-t-primary bg-white p-5 sm:p-12">
        <ReadingProgress />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-accent-soft px-3.5 py-1 text-xs font-bold text-accent-hover">
            <Feather className="h-3.5 w-3.5 text-accent" />
            Opini • {article.category}
          </span>
          <ShareButton title={article.title} />
        </div>

        <h1 className="mt-5 break-words font-serif text-2xl font-bold leading-tight text-ink sm:text-4xl">
          {article.title}
        </h1>

        <p className="mt-4 break-words font-serif text-base italic leading-relaxed text-ink-muted sm:text-lg">
          {article.excerpt}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-line py-4 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-accent" />
            {formatDateID(article.publishedAt ?? article.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-accent" />
            {estimateReadingTime(article.content)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-accent" />
            {article.views + 1} kali dibaca
          </span>
        </div>

        {article.coverImage && (
          <div className="mt-7 overflow-hidden rounded-2xl border border-line">
            <PortalImage width={1200} height={600} sizes="(min-width: 1200px) 1200px, 100vw" loading="eager"
              src={article.coverImage}
              alt={article.title}
              className="aspect-[16/8] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-8 max-w-3xl">
          <RichContent content={article.content} variant="opini" />
        </div>

        {tags.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-6">
            <Tag className="h-4 w-4 text-accent" />
            {tags.map((t) => (
              <span
                key={t}
                className="break-words rounded-lg bg-canvas px-2.5 py-1 text-xs font-medium text-ink-muted"
              >
                #{t}
              </span>
            ))}
          </div>
        )}

        {article.author && (
          <div className="mt-9 rounded-2xl border border-line bg-canvas-warm p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              {article.author.image ? (
                <ProfilePhoto width={64} height={64} sizes="64px"
                  src={article.author.image}
                  alt={article.author.name}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-primary"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-dark text-lg font-bold text-primary">
                  {getInitials(article.author.name)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold tracking-wider text-accent uppercase">
                  Tentang Penulis
                </span>
                <Link
                  href={`/penulis/${article.author.id}`}
                  className="mt-0.5 block truncate text-lg font-bold text-ink hover:text-accent"
                >
                  {article.author.name}
                </Link>
                {article.author.jabatan && (
                  <p className="truncate text-xs font-bold text-accent">
                    {article.author.jabatan}
                  </p>
                )}
                {article.author.bio && (
                  <p className="mt-2 break-words text-sm leading-relaxed text-ink-muted">
                    {article.author.bio}
                  </p>
                )}
              </div>
              <Link
                href={`/penulis/${article.author.id}`}
                className="w-full shrink-0 rounded-xl border border-line bg-white px-4 py-2 text-center text-xs font-bold text-ink hover:border-primary hover:bg-accent-soft sm:w-auto"
              >
                Profil Penulis
              </Link>
            </div>
          </div>
        )}
      </article>

      {otherOpini.length > 0 && (
        <section className="mt-14">
          <h2 className="font-serif text-2xl font-bold text-ink">
            Bacaan Opini Pelajar Lainnya
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {otherOpini.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
