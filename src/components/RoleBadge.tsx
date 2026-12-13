import { normalizeUserRole, ROLE_META, type UserRole } from "@/lib/constants";

export function RoleBadge({ role }: { role: UserRole | string }) {
  const meta = ROLE_META[normalizeUserRole(role)];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
