import { ArrowUpRight, Clock, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { formatDayMonthParts, agendaStatus } from "@/lib/utils";

export interface AgendaCardItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  startDate: Date | number | string;
  endDate?: Date | number | string | null;
  timeText: string;
  location: string;
  organizer: string;
  category: string;
}

export function AgendaCard({ agenda }: { agenda: AgendaCardItem }) {
  const { day, month, year } = formatDayMonthParts(agenda.startDate);
  const status = agendaStatus(agenda.startDate, agenda.endDate);
  const isPast = status === "Selesai";

  return (
    <Link
      href={`/agenda/${agenda.slug}`}
      className="group flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-zinc-900/5 sm:flex-row sm:items-start"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 sm:block">
        <div
          className={`flex h-16 w-16 flex-col items-center justify-center rounded-2xl border text-center sm:h-20 sm:w-20 ${
            isPast
              ? "border-line bg-zinc-100 text-zinc-600"
              : "border-line border-t-4 border-t-primary bg-canvas-warm text-ink"
          }`}
        >
          <span
            className={`text-[10px] font-extrabold tracking-wider sm:text-[11px] ${
              isPast ? "text-zinc-500" : "text-accent-hover"
            }`}
          >
            {month}
          </span>
          <span className="text-xl font-extrabold leading-none sm:text-2xl">
            {day}
          </span>
          <span
            className={`mt-0.5 text-[10px] font-semibold ${
              isPast ? "opacity-80" : "text-ink-muted"
            }`}
          >
            {year}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5 sm:hidden">
          <span className="inline-flex rounded-full border border-amber-200/80 bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent-hover">
            {agenda.category}
          </span>
          {status !== "Akan Datang" && (
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600">
              {status}
            </span>
          )}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="hidden flex-wrap items-center justify-between gap-2 sm:flex">
          <span className="inline-flex rounded-full border border-amber-200/80 bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent-hover">
            {agenda.category}
          </span>
          {status !== "Akan Datang" && (
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600">
              {status}
            </span>
          )}
        </div>

        <h3 className="break-words text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent sm:mt-2">
          {agenda.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 break-words text-sm text-ink-muted">
          {agenda.description}
        </p>

        <div className="mt-3.5 grid gap-1.5 text-xs text-ink-muted sm:grid-cols-2">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Clock className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate">{agenda.timeText}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate">{agenda.location}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 truncate sm:col-span-2">
            <Users className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate">{agenda.organizer}</span>
          </span>
        </div>
      </div>

      <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-muted transition group-hover:border-primary group-hover:bg-primary group-hover:text-ink sm:inline-flex">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
