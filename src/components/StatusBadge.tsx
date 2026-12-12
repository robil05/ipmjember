import { STATUS_META, type ContentStatus } from "@/lib/constants";

export function StatusBadge({ status }: { status: ContentStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "PUBLISHED"
            ? "bg-primary"
            : status === "PENDING"
              ? "bg-accent"
              : status === "REJECTED"
                ? "bg-red-600"
                : "bg-zinc-400"
        }`}
      />
      {meta.label}
    </span>
  );
}
