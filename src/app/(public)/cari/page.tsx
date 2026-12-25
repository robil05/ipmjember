import { getUnits } from "@/db/directory";
import { filterDirectory } from "@/lib/directory";
import { visibleArticle } from "@/db/visibility";
import { and, desc, eq, or, sql, type AnyColumn } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { ensureDocumentsTable } from "@/db/documents";
import { articles, agendas, documents } from "@/db/schema";
import { Pagination } from "@/components/Pagination";
import { pageNumber, PAGE_SIZE } from "@/lib/pagination";

export const metadata = { title: "Jelajahi IPM Jember", robots: { index: false } };

export default async function Search({ searchParams }: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const page = pageNumber(sp.page);
  const match = (column: AnyColumn) => sql`instr(lower(${column}), lower(${q})) > 0`;
  if (q) await ensureDocumentsTable();
  const matches = q && page===1 ? filterDirectory(await getUnits(),q,"","","") : [];
  const rows = q ? await db.select({
    id: articles.id, title: articles.title, date: articles.createdAt,
    kind: sql<string>`case when ${articles.type} = 'OPINI' then 'Opini' else 'Berita' end`.as("kind"),
    slug: articles.slug,
  }).from(articles).where(and(visibleArticle(), or(match(articles.title), match(articles.excerpt), match(articles.content))))
  .unionAll(db.select({id: agendas.id,title: agendas.title,date: agendas.createdAt,
    kind: sql<string>`'Agenda'`,slug: agendas.slug
  }).from(agendas).where(and(eq(agendas.status,"PUBLISHED"),or(match(agendas.title),match(agendas.description),match(agendas.location)))))
  .unionAll(db.select({id: documents.id,title: documents.title,date: documents.createdAt,
    kind: sql<string>`'Dokumen'`,slug: documents.id
  }).from(documents).where(or(match(documents.title),match(documents.description),match(documents.fileName))))
  .orderBy(desc(articles.createdAt),desc(articles.id)).limit(PAGE_SIZE+1).offset((page-1)*PAGE_SIZE) : [];
  return <div className="mx-auto max-w-4xl px-5 py-12">
    <h1 className="text-3xl font-extrabold">Jelajahi IPM Jember</h1>
    <form action="/cari" className="my-7 flex gap-2">
      <input required name="q" aria-label="Kata kunci" placeholder="Apa yang ingin kamu cari?" maxLength={100} className="min-w-0 flex-1 rounded-xl border border-line bg-white px-4 py-3" defaultValue={q}/>
      <button className="rounded-xl bg-primary px-6 font-bold text-[#132e29]">Cari</button>
    </form>
    {matches.length>0 && <section className="mb-4 rounded-2xl border border-line bg-white p-5">
      <h2 className="font-bold">Peta Cabang dan Ranting · {matches.length} hasil</h2>
      {matches.slice(0,4).map(u=><Link className="block py-2 hover:underline" key={u.id} href={"/direktori/"+u.id}>{u.name}</Link>)}
      <Link className="text-sm font-bold text-accent-hover" href={"/direktori?q="+encodeURIComponent(q)}>Lihat di peta →</Link>
    </section>}
    {q && !matches.length && !rows.length && <p>Tidak ada hasil di halaman ini. Coba kata kunci lain atau kembali ke halaman sebelumnya.</p>}
    {rows.slice(0,PAGE_SIZE).map(row=><Link key={row.kind+row.id}
      download={row.kind==="Dokumen" || undefined}
      href={row.kind==="Dokumen" ? "/api/documents/"+row.id+"/download" : "/"+row.kind.toLowerCase()+"/"+row.slug}
      prefetch={false} className="block border-b border-line py-5 hover:text-accent-hover">
      <span className="block text-xs font-bold tracking-widest text-accent-hover uppercase">{row.kind==="Dokumen"?"Unduh dokumen":row.kind}</span>
      <h2 className="mt-2 text-lg font-bold">{row.title}</h2>
    </Link>)}
    <Pagination page={page} more={rows.length>PAGE_SIZE} filters={{q}}/>
  </div>;
}
