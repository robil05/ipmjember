import { visibleArticle } from "@/db/visibility";
import { and, desc, eq, sql, count } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BarChart3, Eye, Files, Users } from "lucide-react";
import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { formatDateID } from "@/lib/utils";
import { Pagination } from "@/components/Pagination";
import { pageNumber, PAGE_SIZE } from "@/lib/pagination";

export const metadata = { title: "Statistik redaksi" };

export default async function Stats({ searchParams }: {
  searchParams: Promise<{ jenis?: string; page?: string; urut?: string; daftar?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const sp = await searchParams;
  const type = sp.jenis === "BERITA" || sp.jenis === "OPINI" ? sp.jenis : undefined;
  const own = user.role === "USER" || sp.daftar === "saya";
  const page = pageNumber(sp.page);
  const recent = sp.urut === "baru";
  const filter = and(visibleArticle(),
    own ? eq(articles.authorId, user.id) : undefined,
    type ? eq(articles.type, type) : undefined);
  const views = sql<number>`coalesce(sum(${articles.views}),0)`;
  const [[summary], categories, rows] = await Promise.all([
    db.select({ total: count(), views, authors: sql<number>`count(distinct ${articles.authorId})` })
      .from(articles).where(filter),
    db.select({ category: articles.category, views, total: count() }).from(articles)
      .where(filter).groupBy(articles.category).orderBy(desc(views), articles.category).limit(5),
    db.select({ id: articles.id, title: articles.title, type: articles.type, date: articles.publishedAt,
      author: users.name, views: articles.views, slug: articles.slug })
      .from(articles).leftJoin(users, eq(articles.authorId, users.id)).where(filter)
      .orderBy(recent ? desc(articles.publishedAt) : desc(articles.views), desc(articles.id))
      .limit(PAGE_SIZE).offset((page-1)*PAGE_SIZE),
  ]);
  const fmt = (n: number) => n.toLocaleString("id-ID");
  const cards = [
    [Eye, "Tayangan", summary.views],
    [Files, "Tulisan terbit", summary.total],
    [BarChart3, "Rata-rata per tulisan", Math.round(summary.views / (summary.total || 1))],
    [Users, "Penulis", summary.authors],
  ] as const;
  const field = "rounded-xl border border-line bg-white px-3 py-3 text-sm font-semibold";
  return <div className="space-y-6">
    <header>
      <p className="text-xs font-bold uppercase tracking-widest text-accent-hover">{own ? "Tulisan saya" : "Semua penulis"}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Statistik redaksi</h1>
      <p className="mt-2 text-sm text-ink-muted">Total tayangan sejak terbit untuk tulisan yang masih tayang. Pembacaan berulang ikut dihitung.</p>
    </header>
    <form className="flex flex-wrap gap-2">
      {user.role !== "USER" && <select aria-label="Cakupan" name="daftar" className={field} defaultValue={own?"saya":"semua"}>
        <option value="semua">Semua penulis</option><option value="saya">Tulisan saya</option>
      </select>}
      <select aria-label="Jenis tulisan" name="jenis" className={field} defaultValue={type??""}>
        <option value="">Berita dan opini</option><option value="BERITA">Berita</option><option value="OPINI">Opini</option>
      </select>
      <select aria-label="Urutan" name="urut" className={field} defaultValue={recent?"baru":"populer"}>
        <option value="populer">Terpopuler</option><option value="baru">Terbaru</option>
      </select>
      <button className="rounded-xl bg-primary px-5 py-3 text-sm font-bold">Terapkan</button>
    </form>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map(([Icon,label,n],i)=><div key={label} className={"rounded-2xl border border-line p-4 sm:p-5 "+(i?"bg-white":"bg-[#111827] text-white")}>
        <Icon size={21} className={i?"text-amber-700":"text-primary"}/>
        <strong className="mt-5 block break-all text-2xl sm:text-3xl">{fmt(n)}</strong>
        <p className="mt-1 text-sm">{label}</p>
      </div>)}
    </div>
    <div className="grid items-start gap-5 xl:grid-cols-[1.8fr_1fr]">
      <section className="min-w-0 rounded-2xl border border-line bg-white p-5">
        <h2 className="mb-4 text-lg font-extrabold">Performa tulisan</h2>
        {rows.map(row=><div key={row.id} className="flex items-center justify-between gap-3 border-t border-line py-4">
          <div className="min-w-0">
            <Link prefetch={false} href={"/"+row.type.toLowerCase()+"/"+row.slug} className="break-words font-bold hover:underline">{row.title}</Link>
            <p className="mt-1 text-xs text-ink-muted">{row.author} · {row.date && formatDateID(row.date)}</p>
            <Link href={"/dashboard/tulis/"+row.id} className="mt-2 inline-block text-xs font-bold text-accent-hover">Edit tulisan</Link>
          </div>
          <span className="shrink-0 text-right font-bold">{fmt(row.views)}<small className="block font-normal">tayangan</small></span>
        </div>)}
        {!rows.length && <p>Belum ada tulisan di halaman ini.</p>}
        <Pagination page={page} more={page*PAGE_SIZE<summary.total} filters={{jenis:type,urut:sp.urut,daftar:sp.daftar}}/>
      </section>
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="text-lg font-extrabold">Kategori teratas</h2>
        {!categories.length && <p className="mt-3 text-sm">Data muncul setelah tulisan terbit.</p>}
        {categories.map(c=><div className="mt-5" key={c.category}>
          <div className="flex justify-between gap-3 text-sm"><strong className="break-words">{c.category}</strong><span>{fmt(c.views)}</span></div>
          <div className="my-2 h-2 rounded-full bg-zinc-100"><div className="h-2 rounded-full bg-primary" style={{width:100*c.views/(categories[0].views||1)+"%"}}/></div>
          <p className="text-xs text-ink-muted">{c.total} tulisan · {Math.round(100*c.views/(summary.views||1))}% tayangan</p>
        </div>)}
      </section>
    </div>
  </div>;
}
