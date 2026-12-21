"use client";

import { ProfilePhoto } from "@/components/ProfilePhoto";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Save,
  ShieldAlert,
} from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImageUploadField } from "@/components/ImageUploadField";
import { RoleBadge } from "@/components/RoleBadge";
import type { UserRecord } from "@/db/schema";
import {
  BIDANG_OPTIONS,
  PENGURUS_HARIAN_ROLES,
  normalizeBidangName,
} from "@/lib/constants";
import { getInitials } from "@/lib/utils";

interface ProfileFormProps {
  user: UserRecord;
  stats: {
    total: number;
    published: number;
    pending: number;
  };
}

export function ProfileForm({ user, stats }: ProfileFormProps) {
  const router = useRouter();
  const { update } = useSession();
  const messageRef = useRef<HTMLDivElement | null>(null);

  const [name, setName] = useState(user.name);
  const [jabatan, setJabatan] = useState(user.jabatan || "");
  const [bidang, setBidang] = useState(normalizeBidangName(user.bidang));
  const [asalPimpinan, setAsalPimpinan] = useState(
    user.asalPimpinan || "PD IPM Kabupaten Jember"
  );
  const [phone, setPhone] = useState(user.phone || "");
  const [instagram, setInstagram] = useState(user.instagram || "");
  const [bio, setBio] = useState(user.bio || "");
  const [image, setImage] = useState(user.image || "");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function showMessage(next: { type: "success" | "error"; text: string }) {
    setMessage(next);
    requestAnimationFrame(() => {
      messageRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      showMessage({
        type: "error",
        text: "Nama lengkap minimal 2 karakter.",
      });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          jabatan,
          bidang,
          asalPimpinan,
          phone,
          instagram,
          bio,
          image,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showMessage({
          type: "error",
          text: json.error || "Gagal menyimpan profil.",
        });
      } else {
        await update();
        router.refresh();
        showMessage({
          type: "success",
          text: "Profil Anda berhasil diperbarui.",
        });
      }
    } catch {
      showMessage({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menyimpan profil.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Profil Saya
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola biodata akun Google Anda yang tampil pada tulisan dan
            struktur pimpinan PD IPM Kabupaten Jember.
          </p>
        </div>
        <Link
          href={`/penulis/${user.id}`}
          className="inline-flex w-full items-center justify-center gap-2 self-start rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:border-primary hover:bg-accent-soft sm:w-auto"
        >
          Lihat Halaman Penulis
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Header Card */}
      <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            {image ? (
              <ProfilePhoto width={64} height={64} sizes="64px"
                src={image}
                alt={name}
                referrerPolicy="no-referrer"
                className="h-16 w-16 shrink-0 rounded-full object-cover ring-4 ring-primary-soft"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-dark text-lg font-extrabold text-primary ring-4 ring-primary-soft">
                {getInitials(name)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-bold text-ink">{name}</h2>
                <RoleBadge role={user.role} />
              </div>
              <p className="truncate text-xs text-ink-muted">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
            <div className="rounded-2xl border border-line bg-canvas-warm px-2.5 py-2.5 sm:px-4">
              <p className="text-lg font-extrabold text-accent">{stats.total}</p>
              <p className="text-[11px] text-ink-muted">Total Karya</p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas-warm px-2.5 py-2.5 sm:px-4">
              <p className="text-lg font-extrabold text-accent">
                {stats.published}
              </p>
              <p className="text-[11px] text-ink-muted">Tayang</p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas-warm px-2.5 py-2.5 sm:px-4">
              <p className="text-lg font-extrabold text-accent">
                {stats.pending}
              </p>
              <p className="text-[11px] font-semibold text-ink-muted">
                Antrean
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-8"
      >
        {message && (
          <div
            ref={messageRef}
            role="status"
            className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-semibold ${
              message.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Email Google (Terhubung)
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink-muted"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Jabatan di IPM
            </label>
            <input
              type="text"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              list="profile-jabatan-suggestions"
              placeholder="Misal: Ketua Umum / Bendahara 1 / Ketua Bidang PIP"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
            <datalist id="profile-jabatan-suggestions">
              {PENGURUS_HARIAN_ROLES.map((r) => (
                <option key={r} value={r} />
              ))}
              <option value="Ketua Bidang" />
              <option value="Sekretaris Bidang" />
              <option value="Anggota Bidang" />
            </datalist>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Bidang
            </label>
            <select
              value={bidang}
              onChange={(e) => setBidang(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            >
              <option value="">-- Pilih Bidang --</option>
              {BIDANG_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Asal Pimpinan (PD / PC / PR)
            </label>
            <input
              type="text"
              value={asalPimpinan}
              onChange={(e) => setAsalPimpinan(e.target.value)}
              placeholder="Misal: PD IPM Kabupaten Jember / PC IPM Sumbersari"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Nomor WhatsApp
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0852xxxxxxxx"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Username Instagram
            </label>
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@username"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Bio Singkat
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan kiprah, minat literasi, atau amanah bidang Anda di IPM Kabupaten Jember..."
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="sm:col-span-2">
            <ImageUploadField
              label="Foto Profil (URL atau Unggah Foto)"
              value={image}
              onChange={setImage}
              allowUpload={true}
              showPresets={false}
              variant="avatar"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-ink transition hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Menyimpan..." : "Simpan Perubahan Profil"}
          </button>
        </div>
      </form>
    </div>
  );
}
