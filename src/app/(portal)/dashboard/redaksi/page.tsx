import { and, desc, eq, gt } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { visibleArticle } from "@/db/visibility";
import { canPublish, publicationLabel } from "@/lib/publication";
import { Pagination } from "@/components/Pagination";
import { pageNumber, PAGE_SIZE } from "@/lib/pagination";

export const metadata = { title: "Meja redaksi" };

export default async function EditorialQueue({searchParams}:{
  searchParams:Promise<{tab?:string;page?:string}>
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!canPublish(user.role)) redirect("/dashboard");
  const sp = await searchParams;
  const page = pageNumber(sp.page);
  const tab = sp.tab==="jadwal" || sp.tab==="terbit" ? sp.tab : "masuk";
  const rows = await db.select({ id:articles.id, title:articles.title, type:articles.type,
    author:users.name, date:articles.publishedAt, updated:articles.updatedAt, excerpt:articles.excerpt })
    .from(articles).leftJoin(users,eq(users.id,articles.authorId))
    .where(tab==="jadwal" ? and(eq(articles.status,"PUBLISHED"),gt(articles.publishedAt,new Date())) :
      tab==="terbit" ? visibleArticle() : eq(articles.status,"PENDING"))
    .orderBy(tab==="jadwal" ? articles.publishedAt : desc(articles.updatedAt),articles.id)
    .limit(PAGE_SIZE+1).offset((page-1)*PAGE_SIZE);
  return <div className="space-y-6">
    <header>
      <p className="text-xs font-bold uppercase tracking-widest text-accent-hover">Berita &amp; opini</p>
      <h1 className="mt-2 text-3xl font-extrabold">Meja redaksi</h1>
      <p className="mt-2 text-sm text-ink-muted">Buka tulisan untuk memeriksa isi, meminta revisi, atau mengatur waktu terbit.</p>
    </header>
    <nav aria-label="Status penerbitan" className="flex flex-wrap gap-2">
      {[["masuk","Perlu ditinjau"],["jadwal","Terjadwal"],["terbit","Sudah tayang"]].map(([key,label])=>
        <Link key={key} href={"?tab="+key} aria-current={key===tab?"page":undefined}
          className={"rounded-xl px-4 py-3 text-sm font-bold "+(key===tab?"bg-primary":"border border-line bg-white")}>{label}</Link>)}
    </nav>
    {!rows.length && <p className="rounded-2xl border border-line bg-white p-6">Belum ada tulisan di halaman ini.</p>}
    {rows.slice(0,PAGE_SIZE).map(row=><Link className="block rounded-2xl border border-line bg-white p-5 hover:border-amber-500"
      key={row.id} href={"/dashboard/tulis/"+row.id}>
      <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold">
        <span>{row.type} · {row.author}</span>
        <span className="text-accent-hover">{tab==="jadwal"?"Terbit ":""}{publicationLabel(tab==="masuk"?row.updated:row.date??row.updated)}</span>
      </div>
      <h2 className="mt-3 break-words text-lg font-bold">{row.title}</h2>
      <p className="mt-2 line-clamp-2 break-words text-sm text-ink-muted">{row.excerpt}</p>
      <span className="mt-4 inline-block text-sm font-bold">Buka tulisan →</span>
    </Link>)}
    <Pagination page={page} more={rows.length>PAGE_SIZE} filters={{tab}}/>
  </div>;
}
