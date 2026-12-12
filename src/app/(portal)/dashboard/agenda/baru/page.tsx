import { redirect } from "next/navigation";
import { AgendaEditorForm } from "@/components/AgendaEditorForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ajukan Agenda Kegiatan",
};

export default async function BaruAgendaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ANGGOTA") redirect("/dashboard");

  return (
    <AgendaEditorForm
      userRole={user.role}
      defaultOrganizer={
        user.bidang
          ? `${user.bidang} PD IPM Kab. Jember`
          : "PD IPM Kabupaten Jember"
      }
    />
  );
}
