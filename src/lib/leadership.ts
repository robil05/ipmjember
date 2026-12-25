import { BIDANG_OPTIONS, normalizeBidangName, PENGURUS_HARIAN_ROLES } from "./constants";

type Leader = { jabatan: string | null; bidang: string };

function normalizeRole(role: string | null) {
  return (role ?? "").trim().toLowerCase().replace(/\s+/g, " ")
    .replace(/^sekertaris\b/, "sekretaris")
    .replace(/^bendahara (i|satu)$/, "bendahara 1");
}

const dailyRoles = PENGURUS_HARIAN_ROLES.map(normalizeRole);

export function leadershipDepartment({ jabatan, bidang }: {
  jabatan: string | null;
  bidang: string | null;
}) {
  const name = normalizeBidangName(bidang);
  if (!name && dailyRoles.includes(normalizeRole(jabatan))) return BIDANG_OPTIONS[0];
  return BIDANG_OPTIONS.find((option) => option.toLowerCase() === name.toLowerCase()) ?? name;
}

function rank({ jabatan, bidang }: Leader) {
  const role = normalizeRole(jabatan);
  const daily = dailyRoles.indexOf(role);
  if (daily >= 0) return daily;

  const department = BIDANG_OPTIONS.findIndex((name) => name === bidang);
  const group = department < 0 ? BIDANG_OPTIONS.length : department;
  const position = /^ketua\b/.test(role) ? 0 : /^sekretaris\b/.test(role) ? 1 : 2;
  return dailyRoles.length + group * 3 + position;
}

// Stable sort preserves the database order (leadershipOrder, then name) for ties.
export function compareLeadership(a: Leader, b: Leader) {
  return rank(a) - rank(b);
}
