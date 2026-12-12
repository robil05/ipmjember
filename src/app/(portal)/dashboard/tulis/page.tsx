import { redirect } from "next/navigation";
import { ArticleEditorForm } from "@/components/ArticleEditorForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tulis Berita atau Opini Pelajar",
};

export default async function TulisArtikelPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ANGGOTA") redirect("/dashboard");

  return <ArticleEditorForm userRole={user.role} />;
}
