"use client";

import {
  CheckCircle2,
  Loader2,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RoleBadge } from "@/components/RoleBadge";
import type { UserRecord } from "@/db/schema";
import { BIDANG_OPTIONS, type UserRole } from "@/lib/constants";
import { getInitials } from "@/lib/utils";

interface EnrichedUser extends UserRecord {
  articleCount: number;
  agendaCount: number;
}

interface AdminUsersManagerProps {
  currentUserId: string;
  initialUsers: EnrichedUser[];
}

export function AdminUsersManager({
  currentUserId,
  initialUsers,
}: AdminUsersManagerProps) {
  const router = useRouter();
  const [usersList, setUsersList] = useState(initialUsers);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Invite form state
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("PIMPINAN");
  const [jabatan, setJabatan] = useState("");
  const [bidang, setBidang] = useState("");
  const [asalPimpinan, setAsalPimpinan] = useState("PD IPM Kabupaten Jember");
  const [showInLeadership, setShowInLeadership] = useState(true);
  const [creating, setCreating] = useState(false);

  async function handleInviteSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name,
          role,
          jabatan,
          bidang,
          asalPimpinan,
          showInLeadership,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal mendaftarkan akun.",
        });
      } else {
        setUsersList((prev) => [json.user, ...prev]);
        setEmail("");
        setName("");
        setJabatan("");
        setBidang("");
        setFeedback({
          type: "success",
          text: `Akun Google ${json.user.email} berhasil didaftarkan sebagai ${json.user.role}.`,
        });
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat mendaftarkan pengguna.",
      });
    } finally {
      setCreating(false);
    }
  }

  async function updateUser(
    id: string,
    payload: Partial<{
      role: UserRole;
      isActive: boolean;
      showInLeadership: boolean;
      jabatan: string;
    }>
  ) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal memperbarui akun pengguna.",
        });
      } else {
        setUsersList((prev) =>
          prev.map((u) => (u.id === id ? { ...u, ...json.user } : u))
        );
        setFeedback({
          type: "success",
          text: `Data akun ${json.user.name} diperbarui.`,
        });
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan saat memperbarui data pengguna.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Kelola Pimpinan &amp; Akun Google
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Daftarkan email Google pimpinan terlebih dahulu agar saat masuk
          pertama kali otomatis mendapat akses Pimpinan/Admin, atau verifikasi
          anggota yang baru login.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-semibold ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" />
          )}
          {feedback.text}
        </div>
      )}

      {/* Pre-register Google User */}
      <form
        onSubmit={handleInviteSubmit}
        className="space-y-4 rounded-3xl border border-line bg-white p-6"
      >
        <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
          <UserPlus className="h-5 w-5 text-accent" />
          Pre-Daftar / Undang Email Google Pimpinan
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Email Google *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              className="w-full rounded-xl border border-line-strong px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Pimpinan"
              className="w-full rounded-xl border border-line-strong px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Peran Akses
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
            >
              <option value="PIMPINAN">Pimpinan (Kirim Konten)</option>
              <option value="ADMIN">Admin PD IPM (Penuh)</option>
              <option value="ANGGOTA">Anggota (Profil Saja)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Jabatan
            </label>
            <input
              type="text"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              placeholder="Misal: Ketua Bidang KDI"
              className="w-full rounded-xl border border-line-strong px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Bidang
            </label>
            <select
              value={bidang}
              onChange={(e) => setBidang(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
            >
              <option value="">-- Pilih Bidang --</option>
              {BIDANG_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Asal Pimpinan
            </label>
            <input
              type="text"
              value={asalPimpinan}
              onChange={(e) => setAsalPimpinan(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              checked={showInLeadership}
              onChange={(e) => setShowInLeadership(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Tampilkan di Struktur Pimpinan halaman Profil Publik
          </label>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-ink hover:bg-primary-hover disabled:opacity-60"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            Daftarkan Akun Pimpinan
          </button>
        </div>
      </form>

      {/* Users List */}
      <div className="space-y-3">
        {usersList.map((u) => (
          <div
            key={u.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              {u.image ? (
                <img
                  src={u.image}
                  alt={u.name}
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-dark text-xs font-bold text-primary">
                  {getInitials(u.name)}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-bold text-ink">
                    {u.name}
                  </p>
                  <RoleBadge role={u.role} />
                  {!u.isActive && (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                      Nonaktif
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-ink-muted">
                  {u.email} • {u.jabatan || "Tanpa jabatan"} •{" "}
                  {u.articleCount} tulisan, {u.agendaCount} agenda
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <select
                value={u.role}
                disabled={busyId === u.id}
                onChange={(e) =>
                  updateUser(u.id, { role: e.target.value as UserRole })
                }
                aria-label={`Ubah peran ${u.name}`}
                className="rounded-xl border border-line-strong bg-canvas px-3 py-1.5 text-xs font-semibold text-ink outline-none focus:border-accent"
              >
                <option value="ANGGOTA">ANGGOTA</option>
                <option value="PIMPINAN">PIMPINAN</option>
                <option value="ADMIN">ADMIN</option>
              </select>

              <label className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={u.showInLeadership}
                  disabled={busyId === u.id}
                  onChange={(e) =>
                    updateUser(u.id, { showInLeadership: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-accent"
                />
                Struktur Profil
              </label>

              {u.id !== currentUserId && (
                <button
                  type="button"
                  disabled={busyId === u.id}
                  onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    u.isActive
                      ? "border-red-200 bg-white text-red-600 hover:bg-red-50"
                      : "border-primary bg-primary text-ink hover:bg-primary-hover"
                  }`}
                >
                  {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
