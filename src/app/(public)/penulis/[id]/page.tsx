import { and, desc, eq } from "drizzle-orm";
import { ArrowLeft, AtSign, Building2, Layers, PenLine } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { RoleBadge } from "@/components/RoleBadge";
import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AuthorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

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
      and(eq(articles.authorId, author.id), eq(articles.status, "PUBLISHED"))
    )
    .orderBy(desc(articles.publishedAt), desc(articles.createdAt));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/profil"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Profil PD IPM
      </Link>

      <div className="mt-6 rounded-3xl border border-line border-t-4 border-t-primary bg-white p-7 sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {author.image ? (
            <img
              src={author.image}
              alt={author.name}
              className="h-24 w-24 shrink-0 rounded-full object-cover ring-4 ring-primary-soft"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-dark text-2xl font-extrabold text-primary ring-4 ring-primary-soft">
              {getInitials(author.name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
                {author.name}
              </h1>
              <RoleBadge role={author.role} />
            </div>

            {author.jabatan && (
              <p className="mt-1.5 text-base font-bold text-accent">
                {author.jabatan}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink-muted">
              {author.bidang && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 font-medium">
                  <Layers className="h-3.5 w-3.5 text-accent" />
                  {author.bidang}
                </span>
              )}
              {author.asalPimpinan && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 font-medium">
                  <Building2 className="h-3.5 w-3.5 text-accent" />
                  {author.asalPimpinan}
                </span>
              )}
              {author.instagram && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 font-medium">
                  <AtSign className="h-3.5 w-3.5 text-accent" />
                  {author.instagram}
                </span>
              )}
            </div>

            {author.bio && (
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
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
