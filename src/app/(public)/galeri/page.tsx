import { visibleArticle } from "@/db/visibility";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { agendas, articles } from "@/db/schema";
import { Gallery } from "@/components/Gallery";
import { youtubeIds } from "@/lib/gallery";

export const dynamic = "force-dynamic";
export const metadata = { title: "Galeri kegiatan" };

export default async function MediaPage() {
  const rows = await db.select({
    title: articles.title, src: articles.coverImage, date: articles.createdAt,
    href: sql<string>`case when ${articles.type}='OPINI' then '/opini/' else '/berita/' end || ${articles.slug}`.as("href"),
    body: sql<string>`case when lower(${articles.content}) like '%youtu%' then ${articles.content} else '' end`.as("body"),
  }).from(articles).where(visibleArticle())
    .unionAll(db.select({title:agendas.title,src:agendas.coverImage,date:agendas.createdAt,
      href:sql<string>`'/agenda/' || ${agendas.slug}`,
      body:sql<string>`case when lower(${agendas.description}) like '%youtu%' then ${agendas.description} else '' end`
    }).from(agendas).where(eq(agendas.status,"PUBLISHED"))).orderBy(desc(articles.createdAt));
  const seen = new Set<string>();
  const items = rows.flatMap(({title,src,href,body})=>{
    const entries = youtubeIds(body).map(video=>({ title, href, video, src: "" }));
    if (src && !seen.has(src)) {
      seen.add(src);
      entries.push({title,href,src,video:""});
    }
    return entries;
  });
  return <Gallery items={items}/>;
}
