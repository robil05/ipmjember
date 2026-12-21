import { visibleArticle } from "@/db/visibility";
import { Pagination } from "@/components/Pagination";
import { PAGE_SIZE, pageNumber } from "@/lib/pagination";
import { and, desc, eq, sql, or } from "drizzle-orm";
import type { Metadata } from "next";
import { Newspaper, Search } from "lucide-react";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { BERITA_CATEGORIES } from "@/lib/constants";
import { DEFAULT_OG_IMAGE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita Gerakan",
  description:
    "Kabar terbaru kegiatan, perkaderan, prestasi ranting, dan gerakan dakwah pelajar PD IPM Kabupaten Jember.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/berita",
    title: "Berita Gerakan | PD IPM Kabupaten Jember",
    description:
      "Kabar terbaru kegiatan, perkaderan, prestasi ranting, dan gerakan dakwah pelajar PD IPM Kabupaten Jember.",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Berita Gerakan PD IPM Jember" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Berita Gerakan | PD IPM Kabupaten Jember",
    description:
      "Kabar terbaru kegiatan, perkaderan, prestasi ranting, dan gerakan dakwah pelajar PD IPM Kabupaten Jember.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function BeritaListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const selectedCategory =
    typeof sp.category === "string" && sp.category.trim()
      ? sp.category.trim()
      : "Semua";
  const searchQuery = typeof sp.q === "string" ? sp.q.trim() : "";

  const conditions = [
    visibleArticle(),
    eq(articles.type, "BERITA"),
  ];

  if (selectedCategory !== "Semua") {
    conditions.push(eq(articles.category, selectedCategory));
  }

  if (searchQuery) {
    conditions.push(
      or(
        sql`instr(lower(${articles.title}), lower(${searchQuery})) > 0`,
        sql`instr(lower(${articles.excerpt}), lower(${searchQuery})) > 0`
      )!
    );
  }

  const page = pageNumber(sp.page);
  const results = await db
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
    .where(and(...conditions))
    .orderBy(desc(articles.featured), desc(articles.publishedAt), desc(articles.createdAt), desc(articles.id))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);
  const rows = results.slice(0, PAGE_SIZE);

  const hasActiveFilter = selectedCategory !== "Semua" || searchQuery !== "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="rounded-3xl border border-line border-t-4 border-t-primary bg-white p-5 sm:p-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase">
          <Newspaper className="h-4 w-4" />
          Kanal Warta Daerah
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Berita Gerakan PD IPM Jember
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-base">
          Liputan resmi agenda daerah, perkaderan Taruna Melati, aksi sosial,
          dan geliat Pimpinan Cabang serta Ranting se-Kabupaten Jember.
        </p>

        <form
          action="/berita"
          method="get"
          className="mt-6 flex flex-col gap-3 sm:flex-row"
        >
          {selectedCategory !== "Semua" && (
            <input type="hidden" name="category" value={selectedCategory} />
          )}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Cari berita kegiatan atau cabang..."
              className="w-full rounded-xl border border-line-strong bg-canvas py-2.5 pr-4 pl-10 text-sm text-ink outline-none focus:border-accent focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-primary-hover sm:w-auto"
          >
            Cari Berita
          </button>
        </form>

        <div className="mt-5 flex flex-wrap gap-2">
          {["Semua", ...BERITA_CATEGORIES].map((cat) => {
            const href =
              cat === "Semua"
                ? searchQuery
                  ? `/berita?q=${encodeURIComponent(searchQuery)}`
                  : "/berita"
                : `/berita?category=${encodeURIComponent(cat)}${
                    searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ""
                  }`;
            const active = selectedCategory === cat;
            return (
              <Link
                key={cat}
                href={href}
                className={`inline-flex min-h-[34px] items-center rounded-full border px-3.5 py-1.5 text-xs transition ${
                  active
                    ? "border-primary bg-primary font-bold text-ink"
                    : "border-line bg-canvas font-semibold text-ink-muted hover:border-primary hover:text-ink"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>

        {hasActiveFilter && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-ink-muted">
            <span>
              Menampilkan <strong className="text-ink">{rows.length}</strong>{" "}
              berita
              {selectedCategory !== "Semua" ? ` pada kategori "${selectedCategory}"` : ""}
              {searchQuery ? ` untuk kata kunci "${searchQuery}"` : ""}.
            </span>
            <Link
              href="/berita"
              className="font-bold text-accent-hover hover:underline"
            >
              Reset Filter
            </Link>
          </div>
        )}
      </div>

      {rows.length > 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rows.map((item) => (
            <ArticleCard key={item.id} article={item} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-line bg-white p-12 text-center">
          <Newspaper className="mx-auto h-10 w-10 text-ink-muted" />
          <p className="mt-3 text-base font-semibold text-ink">
            Tidak ada berita yang cocok dengan filter ini.
          </p>
          <Link
            href="/berita"
            className="mt-3 inline-block text-sm font-bold text-accent hover:underline"
          >
            Tampilkan semua berita
          </Link>
        </div>
      )}
      <Pagination page={page} more={results.length > PAGE_SIZE} filters={{ category: sp.category, q: sp.q }} />
    </div>
  );
}
