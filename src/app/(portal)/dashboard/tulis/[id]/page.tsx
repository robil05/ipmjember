import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { ArticleEditorForm } from "@/components/ArticleEditorForm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Tulisan",
};

export default async function EditArtikelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ANGGOTA") redirect("/dashboard");

  const { id } = await params;
  const [article] = await db
    .select()
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1);

  if (!article) {
    notFound();
  }

  if (user.role !== "ADMIN" && article.authorId !== user.id) {
    redirect("/dashboard");
  }

  return <ArticleEditorForm userRole={user.role} initialArticle={article} />;
}
