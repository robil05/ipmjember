import type { UnitData } from "../lib/directory";
import { relations } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  image: text("image"),
  role: text("role", { enum: ["ADMIN", "EDITOR", "USER"] })
    .notNull()
    .default("USER"),
  jabatan: text("jabatan"),
  bidang: text("bidang"),
  asalPimpinan: text("asal_pimpinan"),
  bio: text("bio"),
  phone: text("phone"),
  instagram: text("instagram"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  showInLeadership: integer("show_in_leadership", { mode: "boolean" })
    .notNull()
    .default(false),
  leadershipOrder: integer("leadership_order").notNull().default(100),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const articles = sqliteTable("articles", {
  id: text("id").primaryKey(),
  type: text("type", { enum: ["BERITA", "OPINI"] }).notNull(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  coverImage: text("cover_image"),
  category: text("category").notNull(),
  tags: text("tags"),
  status: text("status", {
    enum: ["DRAFT", "PENDING", "PUBLISHED", "REJECTED"],
  })
    .notNull()
    .default("PENDING"),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  authorId: text("author_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reviewedById: text("reviewed_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  reviewNote: text("review_note"),
  reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
  publishedAt: integer("published_at", { mode: "timestamp_ms" }),
  views: integer("views").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const revisions = sqliteTable("article_revisions", {
  id: integer("id").primaryKey({autoIncrement:true}),
  articleId: text("article_id").notNull().references(()=>articles.id,{onDelete:"cascade"}),
  snapshot: text("snapshot").notNull(),
  savedAt: integer("saved_at",{mode:"timestamp_ms"}).notNull(),
}, table=>[index("revisions_article_idx").on(table.articleId,table.id)]);

export const agendas = sqliteTable("agendas", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  coverImage: text("cover_image"),
  startDate: integer("start_date", { mode: "timestamp_ms" }).notNull(),
  endDate: integer("end_date", { mode: "timestamp_ms" }),
  timeText: text("time_text").notNull(),
  location: text("location").notNull(),
  organizer: text("organizer").notNull(),
  category: text("category").notNull(),
  registrationUrl: text("registration_url"),
  contactPerson: text("contact_person"),
  status: text("status", {
    enum: ["DRAFT", "PENDING", "PUBLISHED", "REJECTED"],
  })
    .notNull()
    .default("PENDING"),
  authorId: text("author_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reviewedById: text("reviewed_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  reviewNote: text("review_note"),
  reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
  publishedAt: integer("published_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const orgProfile = sqliteTable("org_profile", {
  id: text("id").primaryKey().default("pd-ipm-jember"),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  periode: text("periode").notNull(),
  tagline: text("tagline").notNull(),
  about: text("about").notNull(),
  vision: text("vision").notNull(),
  mission: text("mission").notNull(),
  history: text("history").notNull(),
  address: text("address").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  instagram: text("instagram").notNull(),
  youtube: text("youtube").notNull(),
  kaderAktif: text("kader_aktif").notNull().default("500+"),
  pimpinanCabang: text("pimpinan_cabang").notNull().default("12"),
  pimpinanRanting: text("pimpinan_ranting").notNull().default("30+"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const mediaAssets = sqliteTable("media_assets", {
  id: text("id").primaryKey(),
  contentType: text("content_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  dataBase64: text("data_base64").notNull(),
  uploadedById: text("uploaded_by_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const documents = sqliteTable("documents", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  fileUrl: text("file_url").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  downloadCount: integer("download_count").notNull().default(0),
  uploadedById: text("uploaded_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const aduanThreads = sqliteTable("aduan_threads", {
  id: text("id").primaryKey(),
  ticketCode: text("ticket_code").notNull().unique(),
  alias: text("alias").notNull().default("Pelajar Anonim"),
  category: text("category").notNull(),
  subject: text("subject").notNull(),
  status: text("status", { enum: ["BARU", "DITANGGAPI", "SELESAI"] })
    .notNull()
    .default("BARU"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const aduanMessages = sqliteTable("aduan_messages", {
  id: text("id").primaryKey(),
  threadId: text("thread_id")
    .notNull()
    .references(() => aduanThreads.id, { onDelete: "cascade" }),
  senderType: text("sender_type", { enum: ["PELAJAR", "ADMIN"] }).notNull(),
  senderLabel: text("sender_label").notNull(),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  authoredArticles: many(articles, { relationName: "authorArticles" }),
  reviewedArticles: many(articles, { relationName: "reviewerArticles" }),
  authoredAgendas: many(agendas, { relationName: "authorAgendas" }),
  reviewedAgendas: many(agendas, { relationName: "reviewerAgendas" }),
}));

export const articlesRelations = relations(articles, ({ one }) => ({
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id],
    relationName: "authorArticles",
  }),
  reviewer: one(users, {
    fields: [articles.reviewedById],
    references: [users.id],
    relationName: "reviewerArticles",
  }),
}));

export const agendasRelations = relations(agendas, ({ one }) => ({
  author: one(users, {
    fields: [agendas.authorId],
    references: [users.id],
    relationName: "authorAgendas",
  }),
  reviewer: one(users, {
    fields: [agendas.reviewedById],
    references: [users.id],
    relationName: "reviewerAgendas",
  }),
}));

export const aduanThreadsRelations = relations(aduanThreads, ({ many }) => ({
  messages: many(aduanMessages),
}));

export const aduanMessagesRelations = relations(aduanMessages, ({ one }) => ({
  thread: one(aduanThreads, {
    fields: [aduanMessages.threadId],
    references: [aduanThreads.id],
  }),
}));

export type UserRecord = typeof users.$inferSelect;
export type ArticleRecord = typeof articles.$inferSelect;
export type AgendaRecord = typeof agendas.$inferSelect;
export type OrgProfileRecord = typeof orgProfile.$inferSelect;
export type MediaAssetRecord = typeof mediaAssets.$inferSelect;
export type DocumentRecord = typeof documents.$inferSelect;
export type AduanThreadRecord = typeof aduanThreads.$inferSelect;
export type AduanMessageRecord = typeof aduanMessages.$inferSelect;

export const directory = sqliteTable("directory_units", {
  id: text("id").primaryKey(),
  record: text("record",{mode:"json"}).$type<UnitData & {source:string}>(),
  updated: integer("updated").notNull(),
});
