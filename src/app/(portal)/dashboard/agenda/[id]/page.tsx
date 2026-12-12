import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { AgendaEditorForm } from "@/components/AgendaEditorForm";
import { db } from "@/db";
import { agendas } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Agenda Kegiatan",
};

export default async function EditAgendaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ANGGOTA") redirect("/dashboard");

  const { id } = await params;
  const [agenda] = await db
    .select()
    .from(agendas)
    .where(eq(agendas.id, id))
    .limit(1);

  if (!agenda) {
    notFound();
  }

  if (user.role !== "ADMIN" && agenda.authorId !== user.id) {
    redirect("/dashboard");
  }

  return (
    <AgendaEditorForm
      userRole={user.role}
      defaultOrganizer={agenda.organizer}
      initialAgenda={agenda}
    />
  );
}
