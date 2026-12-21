import { visibleArticle } from "@/db/visibility";
import { ProfilePhoto } from "@/components/ProfilePhoto";
import { and, desc, eq } from "drizzle-orm";
import { ArrowLeft, AtSign, Building2, Layers, PenLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { RoleBadge } from "@/components/RoleBadge";
import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { normalizeBidangName } from "@/lib/constants";
import { resolveOgImage } from "@/lib/site";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const [author] = await db
    .select({
      name: users.name,
      jabatan: users.jabatan,
      bidang: users.bidang,
      bio: users.bio,
      image: users.image,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!author) {
    return { title: "Penulis Tidak Ditemukan" };
  }

  const normalizedBidang = normalizeBidangName(author.bidang);
  const title = author.jabatan
    ? `${author.name} — ${author.jabatan}`
    : author.name;
  const fallbackDesc = [
    `Profil ${author.name}`,
    author.jabatan,
    normalizedBidang,
    "PD IPM Kabupaten Jember.",
  ]
    .filter(Boolean)
    .join(" — ");
  const description =
    author.bio?.replace(/\s+/g, " ").trim().slice(0, 160) || fallbackDesc;
  const ogImage = resolveOgImage(author.image);

  return {
    title,
    description,
    openGraph: {
      type: "profile",
      locale: "id_ID",
      url: `/penulis/${id}`,
      title,
      description,
      images: [{ url: ogImage, alt: author.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function AuthorProfilePage({
  params, searchParams,
}: {
  searchParams: Promise<{ q?: string; bidang?: string }>;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { q, bidang } = await searchParams;
  const filters = new URLSearchParams();
  if (typeof q === "string" && q) filters.set("q", q);
  if (typeof bidang === "string" && bidang) filters.set("bidang", bidang);

  const [author] = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!author) {
    notFound();
  }

  const publishedPosts = await db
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
      and(eq(articles.authorId, author.id), visibleArticle())
    )
    .orderBy(desc(articles.publishedAt), desc(articles.createdAt));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={filters.size ? "/profil?" + filters + "#pimpinan" : "/profil"}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Profil PD IPM
      </Link>

      <div className="mt-6 rounded-3xl border border-line border-t-4 border-t-primary bg-white p-5 sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {author.image ? (
            <ProfilePhoto width={96} height={96} sizes="96px"
              src={author.image}
              alt={author.name}
              referrerPolicy="no-referrer"
              className="h-24 w-24 shrink-0 rounded-full object-cover ring-4 ring-primary-soft"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-dark text-2xl font-extrabold text-primary ring-4 ring-primary-soft">
              {getInitials(author.name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="break-words text-2xl font-extrabold text-ink sm:text-3xl">
                {author.name}
              </h1>
              <RoleBadge role={author.role} />
            </div>

            {author.jabatan && (
              <p className="mt-1.5 break-words text-base font-bold text-accent">
                {author.jabatan}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-muted sm:gap-3">
              {normalizeBidangName(author.bidang) && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 font-medium">
                  <Layers className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="break-words">
                    {normalizeBidangName(author.bidang)}
                  </span>
                </span>
              )}
              {author.asalPimpinan && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 font-medium">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="break-words">{author.asalPimpinan}</span>
                </span>
              )}
              {author.instagram && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 font-medium">
                  <AtSign className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="break-words">{author.instagram}</span>
                </span>
              )}
            </div>

            {author.bio && (
              <p className="mt-4 max-w-3xl break-words text-sm leading-relaxed text-ink-muted sm:text-base">
                {author.bio}
              </p>
            )}
          </div>
        </div>
      </div>

      <section className="mt-12">
        <div className="flex items-center gap-2">
          <PenLine className="h-5 w-5 text-accent" />
          <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
            Karya Tulisan Diterbitkan ({publishedPosts.length})
          </h2>
        </div>

        {publishedPosts.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publishedPosts.map((post) => (
              <ArticleCard key={post.id} article={post} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-line bg-white p-10 text-center text-sm text-ink-muted">
            Belum ada berita atau opini yang diterbitkan oleh penulis ini.
          </div>
        )}
      </section>
    </div>
  );
}
