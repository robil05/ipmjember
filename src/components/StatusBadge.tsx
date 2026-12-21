import { isScheduled, publicationLabel } from "@/lib/publication";
import { STATUS_META, type ContentStatus } from "@/lib/constants";

export function StatusBadge({ status, publishedAt }: { status: ContentStatus; publishedAt?: Date|string|number|null }) {
  if (publishedAt && isScheduled({status,publishedAt})) return (
    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
      Terjadwal · {publicationLabel(publishedAt)}
    </span>
  );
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
