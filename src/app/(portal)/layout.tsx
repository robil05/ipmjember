import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { PortalSidebar } from "@/components/PortalSidebar";
import { db } from "@/db";
import { ensureAduanTables } from "@/db/aduan";
import { aduanThreads, agendas, articles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  let pendingCount = 0;
  let newAduanCount = 0;

  if (user.role === "ADMIN") {
    const [pendingArticles, pendingAgendas] = await Promise.all([
      db
        .select({ id: articles.id })
        .from(articles)
        .where(eq(articles.status, "PENDING")),
      db
        .select({ id: agendas.id })
        .from(agendas)
        .where(eq(agendas.status, "PENDING")),
    ]);
    pendingCount = pendingArticles.length + pendingAgendas.length;

    try {
      await ensureAduanTables();
      const newAduan = await db
        .select({ id: aduanThreads.id })
        .from(aduanThreads)
        .where(eq(aduanThreads.status, "BARU"));
      newAduanCount = newAduan.length;
    } catch {
      newAduanCount = 0;
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      <PortalSidebar
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          jabatan: user.jabatan,
        }}
        pendingCount={pendingCount}
        newAduanCount={newAduanCount}
      />
      <main className="min-w-0 flex-1 px-4 py-7 sm:px-8 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
