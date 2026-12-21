"use client";

import { ProfilePhoto } from "@/components/ProfilePhoto";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Search,
  ShieldAlert,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RoleBadge } from "@/components/RoleBadge";
import type { UserRecord } from "@/db/schema";
import {
  BIDANG_OPTIONS,
  PENGURUS_HARIAN_ROLES,
  normalizeBidangName,
  type UserRole,
} from "@/lib/constants";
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
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const [usersList, setUsersList] = useState(initialUsers);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Invite form state
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("USER");
  const [jabatan, setJabatan] = useState("");
  const [bidang, setBidang] = useState("");
  const [asalPimpinan, setAsalPimpinan] = useState("PD IPM Kabupaten Jember");
  const [showInLeadership, setShowInLeadership] = useState(true);
  const [creating, setCreating] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<EnrichedUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!deleteTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !deleting) {
        setDeleteTarget(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [deleteTarget, deleting]);

  function showFeedback(next: { type: "success" | "error"; text: string }) {
    setFeedback(next);
    requestAnimationFrame(() => {
      feedbackRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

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
        showFeedback({
          type: "error",
          text: json.error || "Gagal mendaftarkan akun.",
        });
      } else {
        setUsersList((prev) => [json.user, ...prev]);
        setEmail("");
        setName("");
        setJabatan("");
        setBidang("");
        showFeedback({
          type: "success",
          text: `Akun Google ${json.user.email} berhasil didaftarkan sebagai ${json.user.role}.`,
        });
        router.refresh();
      }
    } catch {
      showFeedback({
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
      bidang: string;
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
        showFeedback({
          type: "error",
          text: json.error || "Gagal memperbarui akun pengguna.",
        });
      } else {
        setUsersList((prev) =>
          prev.map((u) => (u.id === id ? { ...u, ...json.user } : u))
        );
        showFeedback({
          type: "success",
          text: `Data akun ${json.user.name} diperbarui.`,
        });
        router.refresh();
      }
    } catch {
      showFeedback({
        type: "error",
        text: "Terjadi kesalahan saat memperbarui data pengguna.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDeleteUser() {
    if (!deleteTarget || deleting) return;
    const target = deleteTarget;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${target.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setDeleteTarget(null);
        showFeedback({
          type: "error",
          text: json?.error || "Gagal menghapus akun pengguna.",
        });
      } else {
        const movedArticles = Number(json?.transferredArticles || 0);
        const movedAgendas = Number(json?.transferredAgendas || 0);
        setUsersList((prev) =>
          prev
            .filter((u) => u.id !== target.id)
            .map((u) =>
              u.id === currentUserId
                ? {
                    ...u,
                    articleCount: u.articleCount + movedArticles,
                    agendaCount: u.agendaCount + movedAgendas,
                  }
                : u
            )
        );
        setDeleteTarget(null);
        const movedParts: string[] = [];
        if (movedArticles > 0) movedParts.push(`${movedArticles} tulisan`);
        if (movedAgendas > 0) movedParts.push(`${movedAgendas} agenda`);
        const transferNote =
          movedParts.length > 0
            ? ` Kepemilikan ${movedParts.join(" dan ")} telah dipindahkan ke akun Admin Anda.`
            : "";
        showFeedback({
          type: "success",
          text: `Akun ${target.name} (${target.email}) berhasil dihapus permanen.${transferNote}`,
        });
        router.refresh();
      }
    } catch {
      setDeleteTarget(null);
      showFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menghapus akun pengguna.",
      });
    } finally {
      setDeleting(false);
    }
  }

  const q = searchQuery.trim().toLowerCase();
  const filteredUsers = usersList.filter((u) => {
    if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
    if (q) {
      const hay = `${u.name} ${u.email} ${u.jabatan || ""} ${normalizeBidangName(u.bidang)}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Kelola Pengguna (User, Editor &amp; Admin)
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Setiap akun Google yang masuk otomatis aktif sebagai User tanpa
          persetujuan Admin. Anda dapat mendaftarkan akun lebih awal, mengubah
          peran menjadi User, Editor, atau Admin, atau menonaktifkan akun.
        </p>
      </div>

      {feedback && (
        <div
          ref={feedbackRef}
          role="status"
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
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Pre-register Google User */}
      <form
        onSubmit={handleInviteSubmit}
        className="space-y-4 rounded-3xl border border-line bg-white p-5 sm:p-6"
      >
        <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
          <UserPlus className="h-5 w-5 text-accent" />
          Tambah / Pre-Daftar Akun Google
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
              placeholder="Nama Lengkap"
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
              <option value="USER">User (Aktif Langsung)</option>
              <option value="EDITOR">Editor (Berita dan Opini)</option>
              <option value="ADMIN">Admin (Akses Penuh)</option>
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
              list="admin-jabatan-suggestions"
              placeholder="Misal: Ketua Umum / Bendahara 1 / Ketua Bidang KDI"
              className="w-full rounded-xl border border-line-strong px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
            />
            <datalist id="admin-jabatan-suggestions">
              {PENGURUS_HARIAN_ROLES.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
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

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-ink hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            Daftarkan Akun
          </button>
        </div>
      </form>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, email, atau jabatan..."
            className="w-full rounded-xl border border-line-strong bg-canvas py-2 pr-4 pl-10 text-sm text-ink outline-none focus:border-accent focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "USER", "EDITOR", "ADMIN"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                roleFilter === r
                  ? "bg-dark text-white"
                  : "bg-canvas text-ink-muted hover:bg-zinc-200/70 hover:text-ink"
              }`}
            >
              {r === "ALL" ? `Semua (${usersList.length})` : r}
            </button>
          ))}
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-3">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((u) => (
            <div
              key={u.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-4 lg:flex-row lg:items-center"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                {u.image ? (
                  <ProfilePhoto width={44} height={44} sizes="44px"
                    src={u.image}
                    alt={u.name}
                    referrerPolicy="no-referrer"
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
                    {u.email} • {u.jabatan || "Tanpa jabatan"}
                    {normalizeBidangName(u.bidang)
                      ? ` • ${normalizeBidangName(u.bidang)}`
                      : ""}{" "}
                    • {u.articleCount} tulisan, {u.agendaCount} agenda
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                <select
                  value={u.role}
                  disabled={busyId === u.id}
                  onChange={(e) =>
                    updateUser(u.id, { role: e.target.value as UserRole })
                  }
                  aria-label={`Ubah peran ${u.name}`}
                  className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-accent"
                >
                  <option value="USER">USER</option>
                  <option value="EDITOR">Editor (Berita dan Opini)</option>
              <option value="ADMIN">ADMIN</option>
                </select>

                <select
                  value={normalizeBidangName(u.bidang)}
                  disabled={busyId === u.id}
                  onChange={(e) =>
                    updateUser(u.id, { bidang: e.target.value })
                  }
                  aria-label={`Ubah bidang ${u.name}`}
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs font-medium text-ink outline-none focus:border-accent sm:w-auto sm:max-w-[220px]"
                >
                  <option value="">Tanpa Bidang</option>
                  {BIDANG_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink">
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
                  <>
                    <button
                      type="button"
                      disabled={busyId === u.id || deleting}
                      onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition disabled:opacity-50 ${
                        u.isActive
                          ? "border-line-strong bg-white text-ink hover:bg-canvas"
                          : "border-primary bg-primary text-ink hover:bg-primary-hover"
                      }`}
                    >
                      {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                    </button>

                    <button
                      type="button"
                      disabled={busyId === u.id || deleting}
                      onClick={() => setDeleteTarget(u)}
                      aria-label={`Hapus akun ${u.name}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-line bg-white p-10 text-center text-sm text-ink-muted">
            Tidak ada pengguna yang cocok dengan filter pencarian.
          </div>
        )}
      </div>

      {/* Delete User Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Hapus Pengguna"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-extrabold text-ink">
                  Hapus Akun Permanen?
                </h3>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                aria-label="Tutup dialog"
                className="rounded-xl p-1 text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-canvas px-4 py-3">
              <p className="break-words text-sm font-bold text-ink">
                {deleteTarget.name}
              </p>
              <p className="mt-0.5 break-all text-xs text-ink-muted">
                {deleteTarget.email}
              </p>
            </div>

            {(deleteTarget.articleCount > 0 ||
              deleteTarget.agendaCount > 0) && (
              <div className="mt-3 rounded-2xl border border-amber-200 bg-accent-soft px-4 py-3 text-xs leading-relaxed text-ink">
                Akun ini memiliki{" "}
                <strong>{deleteTarget.articleCount} tulisan</strong> dan{" "}
                <strong>{deleteTarget.agendaCount} agenda</strong>. Seluruh
                konten tersebut akan dipindahkan kepemilikannya ke akun Admin
                Anda agar tidak ikut terhapus.
              </div>
            )}

            <p className="mt-3 text-xs leading-relaxed text-red-700">
              Peringatan: Akun yang dihapus tidak dapat dipulihkan kembali dan
              aksi ini bersifat permanen.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:bg-canvas disabled:opacity-50 sm:w-auto"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteUser}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60 sm:w-auto"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {deleting ? "Menghapus..." : "Ya, Hapus Permanen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
