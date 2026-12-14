import { redirect } from "next/navigation";
import { AgendaEditorForm } from "@/components/AgendaEditorForm";
import { getCurrentUser } from "@/lib/auth";
import { normalizeBidangName } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ajukan Agenda Kegiatan",
};

export default async function BaruAgendaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const normalizedBidang = normalizeBidangName(user.bidang);

  return (
    <AgendaEditorForm
      userRole={user.role}
      defaultOrganizer={
        normalizedBidang
          ? `${normalizedBidang} PD IPM Kab. Jember`
          : "PD IPM Kabupaten Jember"
      }
    />
  );
}
