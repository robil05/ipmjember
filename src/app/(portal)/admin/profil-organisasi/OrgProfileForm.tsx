"use client";

import {
  BarChart3,
  CheckCircle2,
  Loader2,
  Save,
  ShieldAlert,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { OrgProfileRecord } from "@/db/schema";

export function OrgProfileForm({
  initialProfile,
}: {
  initialProfile: OrgProfileRecord | null;
}) {
  const router = useRouter();
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const [name, setName] = useState(
    initialProfile?.name ??
      "Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Jember"
  );
  const [shortName, setShortName] = useState(
    initialProfile?.shortName ?? "PD IPM Kab. Jember"
  );
  const [periode, setPeriode] = useState(
    initialProfile?.periode ?? "Periode Musyda XXIV (2026–2028)"
  );
  const [tagline, setTagline] = useState(
    initialProfile?.tagline ??
      "Nuun, walqalami wama yasturun — Pelajar Jember Berkemajuan"
  );
  const [about, setAbout] = useState(initialProfile?.about ?? "");
  const [vision, setVision] = useState(initialProfile?.vision ?? "");
  const [mission, setMission] = useState(initialProfile?.mission ?? "");
  const [history, setHistory] = useState(initialProfile?.history ?? "");
  const [address, setAddress] = useState(initialProfile?.address ?? "");
  const [email, setEmail] = useState(
    initialProfile?.email ?? "anakpanahmuhammadiyah@ipmjember.or.id"
  );
  const [phone, setPhone] = useState(initialProfile?.phone ?? "");
  const [instagram, setInstagram] = useState(
    initialProfile?.instagram ?? "@pdipmjember"
  );
  const [youtube, setYoutube] = useState(
    initialProfile?.youtube ?? "PD IPM Jember Official"
  );
  const [kaderAktif, setKaderAktif] = useState(
    initialProfile?.kaderAktif ?? "500+"
  );
  const [pimpinanCabang, setPimpinanCabang] = useState(
    initialProfile?.pimpinanCabang ?? "12"
  );
  const [pimpinanRanting, setPimpinanRanting] = useState(
    initialProfile?.pimpinanRanting ?? "30+"
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function showFeedback(next: { type: "success" | "error"; text: string }) {
    setFeedback(next);
    requestAnimationFrame(() => {
      feedbackRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/org-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          shortName,
          periode,
          tagline,
          about,
          vision,
          mission,
          history,
          address,
          email,
          phone,
          instagram,
          youtube,
          kaderAktif,
          pimpinanCabang,
          pimpinanRanting,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showFeedback({
          type: "error",
          text: json.error || "Gagal menyimpan profil organisasi.",
        });
      } else {
        if (json.profile) {
          setKaderAktif(json.profile.kaderAktif ?? kaderAktif);
          setPimpinanCabang(json.profile.pimpinanCabang ?? pimpinanCabang);
          setPimpinanRanting(json.profile.pimpinanRanting ?? pimpinanRanting);
        }
        showFeedback({
          type: "success",
          text: "Profil organisasi PD IPM Kabupaten Jember berhasil diperbarui.",
        });
        router.refresh();
      }
    } catch {
      showFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menyimpan.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Edit Profil Organisasi
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Perbarui visi, misi, sejarah, alamat sekretariat, dan kontak resmi
          yang ditampilkan pada halaman Beranda dan Profil.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-8"
      >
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

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Nama Resmi Organisasi *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Nama Singkat *
            </label>
            <input
              type="text"
              required
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Periode Kepemimpinan *
            </label>
            <input
              type="text"
              required
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Semboyan / Tagline *
            </label>
            <input
              type="text"
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Tentang PD IPM Jember *
            </label>
            <textarea
              rows={3}
              required
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Visi *
            </label>
            <textarea
              rows={2}
              required
              value={vision}
              onChange={(e) => setVision(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Misi (satu poin per baris) *
            </label>
            <textarea
              rows={5}
              required
              value={mission}
              onChange={(e) => setMission(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Sejarah Singkat *
            </label>
            <textarea
              rows={4}
              required
              value={history}
              onChange={(e) => setHistory(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Alamat Sekretariat *
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Email Resmi *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Telepon / WhatsApp *
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Instagram
            </label>
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              YouTube
            </label>
            <input
              type="text"
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-accent-soft p-5">
          <div className="flex items-start gap-2.5">
            <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <div>
              <h2 className="text-sm font-extrabold text-ink">
                Statistik Beranda
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                Ditampilkan pada 3 kartu statistik di Hero halaman utama. Anda
                dapat mengisi angka murni (misal 15) maupun dengan tanda plus
                (misal 500+).
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-ink">
                Jumlah Kader Aktif
              </label>
              <input
                type="text"
                value={kaderAktif}
                onChange={(e) => setKaderAktif(e.target.value)}
                required
                maxLength={30}
                placeholder="500+"
                className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-ink">
                Jumlah Pimpinan Cabang (PC)
              </label>
              <input
                type="text"
                value={pimpinanCabang}
                onChange={(e) => setPimpinanCabang(e.target.value)}
                required
                maxLength={30}
                placeholder="12"
                className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-ink">
                Jumlah Pimpinan Ranting (PR)
              </label>
              <input
                type="text"
                value={pimpinanRanting}
                onChange={(e) => setPimpinanRanting(e.target.value)}
                required
                maxLength={30}
                placeholder="30+"
                className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-ink hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Menyimpan..." : "Simpan Profil Organisasi"}
          </button>
        </div>
      </form>
    </div>
  );
}
