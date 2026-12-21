import { getUnits } from "@/db/directory";
import { visibleArticle } from "@/db/visibility";
import { eq } from "drizzle-orm";
import type { MetadataRoute } from "next";
import { db } from "@/db";
import { agendas, articles, users } from "@/db/schema";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {url: baseUrl + "/direktori"},
    ...(await getUnits()).map(unit=>({url:baseUrl+"/direktori/"+unit.id})),
    {url: baseUrl + "/galeri", lastModified: now},
    {url: baseUrl + "/agenda/kalender", lastModified: now},
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/profil`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/berita`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/opini`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/agenda`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/unduhan`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pojok-aduan`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  try {
    const [publishedArticles, publishedAgendas, activeAuthors] =
      await Promise.all([
        db
          .select({
            type: articles.type,
            slug: articles.slug,
            updatedAt: articles.updatedAt,
            publishedAt: articles.publishedAt,
          })
          .from(articles)
          .where(visibleArticle()),
        db
          .select({
            slug: agendas.slug,
            updatedAt: agendas.updatedAt,
            publishedAt: agendas.publishedAt,
          })
          .from(agendas)
          .where(eq(agendas.status, "PUBLISHED")),
        db
          .select({
            id: users.id,
            updatedAt: users.updatedAt,
          })
          .from(users)
          .where(eq(users.isActive, true)),
      ]);

    const articleEntries: MetadataRoute.Sitemap = publishedArticles.map(
      (item) => ({
        url: `${baseUrl}/${item.type === "OPINI" ? "opini" : "berita"}/${item.slug}`,
        lastModified: item.updatedAt || item.publishedAt || now,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    );

    const agendaEntries: MetadataRoute.Sitemap = publishedAgendas.map(
      (item) => ({
        url: `${baseUrl}/agenda/${item.slug}`,
        lastModified: item.updatedAt || item.publishedAt || now,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    );

    const authorEntries: MetadataRoute.Sitemap = activeAuthors.map((user) => ({
      url: `${baseUrl}/penulis/${user.id}`,
      lastModified: user.updatedAt || now,
      changeFrequency: "monthly",
      priority: 0.5,
    }));

    return [
      ...staticRoutes,
      ...articleEntries,
      ...agendaEntries,
      ...authorEntries,
    ];
  } catch {
    return staticRoutes;
  }
}
