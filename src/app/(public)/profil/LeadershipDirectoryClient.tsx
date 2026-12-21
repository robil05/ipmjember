"use client";

import { useSearchParams } from "next/navigation";
import { replaceFilters } from "@/lib/filter-url";
import { ProfilePhoto } from "@/components/ProfilePhoto";
import { AtSign, RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { getInitials } from "@/lib/utils";

export interface SerializedLeader {
  id: string;
  name: string;
  image: string | null;
  jabatan: string | null;
  bidang: string;
  instagram: string | null;
}

const LEADER_FILTER_OPTIONS = [
  { key: "Semua", label: "Semua", targetBidang: null },
  {
    key: "KSB",
    label: "Pengurus Harian (KSB)",
    targetBidang: "Bidang Pengurus Harian",
  },
  { key: "Organisasi", label: "Organisasi", targetBidang: "Bidang Organisasi" },
  {
    key: "Perkaderan",
    label: "Perkaderan",
    targetBidang: "Bidang Perkaderan",
  },
  {
    key: "KDI",
    label: "KDI",
    targetBidang: "Bidang Kajian Dakwah Islam (KDI)",
  },
  {
    key: "PIP",
    label: "PIP",
    targetBidang: "Bidang Pengkajian Ilmu Pengetahuan (PIP)",
  },
  {
    key: "Advokasi",
    label: "Advokasi & Kebijakan Publik",
    targetBidang: "Bidang Advokasi dan Kebijakan Publik",
  },
  {
    key: "Lingkungan Hidup",
    label: "Lingkungan Hidup",
    targetBidang: "Bidang Lingkungan Hidup",
  },
  {
    key: "Seni Budaya",
    label: "Seni Budaya",
    targetBidang: "Bidang Seni Budaya",
  },
  {
    key: "PUG",
    label: "PUG",
    targetBidang: "Bidang Pengarusutamaan Gender (PUG)",
  },
  {
    key: "PPK",
    label: "PPK",
    targetBidang: "Bidang Pengembangan Prestasi Keolahragaan (PPK)",
  },
  {
    key: "Ekraf",
    label: "Ekraf",
    targetBidang: "Bidang Ekonomi Kreatif (Ekraf)",
  },
] as const;

export function LeadershipDirectoryClient({
  leaders,
}: {
  leaders: SerializedLeader[];
}) {
  const params = useSearchParams();
  const selectedKey = params.get("bidang") || "Semua";
  const [searchQuery, setSearchQuery] = useState(params.get("q") ?? "");
  const filters = new URLSearchParams();
  if (searchQuery) filters.set("q", searchQuery);
  if (selectedKey !== "Semua") filters.set("bidang", selectedKey);

  const activeFilter =
    LEADER_FILTER_OPTIONS.find((opt) => opt.key === selectedKey) ??
    LEADER_FILTER_OPTIONS[0];

  const countsByKey = useMemo(() => {
    const map = new Map<string, number>();
    for (const opt of LEADER_FILTER_OPTIONS) {
      if (!opt.targetBidang) {
        map.set(opt.key, leaders.length);
      } else {
        map.set(
          opt.key,
          leaders.filter((l) => l.bidang === opt.targetBidang).length
        );
      }
    }
    return map;
  }, [leaders]);

  const filteredLeaders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leaders.filter((leader) => {
      if (
        activeFilter.targetBidang &&
        leader.bidang !== activeFilter.targetBidang
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${leader.name} ${leader.jabatan || ""} ${leader.bidang} ${leader.instagram || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leaders, activeFilter, searchQuery]);

  const hasFilter =
    selectedKey !== "Semua" || searchQuery.trim().length > 0;

  return (
    <div id="pimpinan" className="mt-6 scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              replaceFilters({ q: e.target.value });
            }}
            placeholder="Cari nama atau jabatan pimpinan..."
            aria-label="Cari struktur pimpinan"
            className="w-full rounded-xl border border-line-strong bg-canvas py-2 pr-4 pl-10 text-sm text-ink outline-none focus:border-accent focus:bg-white focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LEADER_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              aria-pressed={activeFilter.key === opt.key}
              onClick={() => replaceFilters({ bidang: opt.key === "Semua" ? "" : opt.key })}
              className={`min-h-[34px] rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                selectedKey === opt.key
                  ? "bg-primary text-ink shadow-2xs"
                  : "border border-line bg-canvas text-ink-muted hover:border-primary hover:text-ink"
              }`}
            >
              {opt.label} ({countsByKey.get(opt.key) || 0})
            </button>
          ))}
        </div>
      </div>

      {filteredLeaders.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredLeaders.map((leader) => (
            <div
              key={leader.id}
              className="group relative min-w-0 rounded-2xl border border-line bg-white p-6 text-center transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-zinc-900/5"
            >
              {leader.image ? (
                <ProfilePhoto centered width={80} height={80} sizes="80px"
                  src={leader.image}
                  alt={leader.name}
                  referrerPolicy="no-referrer"
                  className="mx-auto h-20 w-20 rounded-full object-cover ring-4 ring-primary-soft"
                />
              ) : (
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-dark text-xl font-extrabold text-primary ring-4 ring-primary-soft">
                  {getInitials(leader.name)}
                </div>
              )}

              <h3 className="mt-4 break-words text-base font-bold text-ink group-hover:text-accent">
                <Link href={`/penulis/${leader.id}${filters.size ? "?" + filters : ""}`} className="after:absolute after:inset-0">
                  {leader.name}
                </Link>
              </h3>
              <p className="mt-1 break-words text-xs font-bold text-accent">
                {leader.jabatan || "Pimpinan Daerah"}
              </p>
              {leader.bidang && (
                <p className="mt-1 break-words text-xs text-ink-muted">
                  {leader.bidang}
                </p>
              )}
              {leader.instagram && (
                <span className="mt-3 inline-flex max-w-full items-center gap-1 rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-ink-muted">
                  <AtSign className="h-3 w-3 shrink-0 text-accent" />
                  <span className="truncate">{leader.instagram}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
          <p role="status" className="break-words text-sm font-bold text-ink">
            {searchQuery.trim()
              ? `Tidak ada pimpinan yang cocok dengan “${searchQuery.trim()}” pada filter ${activeFilter.label}.`
              : `Belum ada pimpinan pada filter ${activeFilter.label}.`}
          </p>
          {searchQuery.trim() && (
            <p className="mt-1 text-xs text-ink-muted">Coba nama atau jabatan lain.</p>
          )}
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                replaceFilters({ q: "", bidang: "" });
                setSearchQuery("");
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-ink hover:bg-primary-hover"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tampilkan Semua Pimpinan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
