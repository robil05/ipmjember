"use client";

import { PortalImage } from "@/components/PortalImage";
import { ArrowRight, BookOpen, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface PhilosophyItem {
  number: string;
  title: string;
  description: string;
}

const LOGO_PHILOSOPHY: readonly PhilosophyItem[] = [
  {
    number: "01",
    title: "Tiga Pilar Keemasan",
    description:
      "Tiga pilar yang menjulang ke atas melambangkan fondasi perjuangan organisasi yang kokoh, cita-cita yang tinggi, dan keberlanjutan gerakan. Ketiganya juga merepresentasikan tiga arah gerakan IPM Jember, yaitu Kuatkan, Sambungkan, dan Tampilkan.",
  },
  {
    number: "02",
    title: "Atap Rumah",
    description:
      "Atap rumah melambangkan IPM Jember sebagai rumah aktualisasi pelajar Kota Pandalungan. Rumah menjadi ruang untuk bernaung, bertumbuh, belajar, berproses, dan mengembangkan potensi diri. Atap juga menggambarkan perlindungan serta rasa memiliki terhadap organisasi.",
  },
  {
    number: "03",
    title: "Buku Terbuka",
    description:
      "Buku terbuka merupakan simbol ilmu pengetahuan, literasi, dan intelektualitas. Menggambarkan karakter pelajar yang senantiasa haus akan ilmu, berpikir kritis, terbuka terhadap gagasan, serta mampu membaca dan menjawab persoalan zaman.",
  },
  {
    number: "04",
    title: "Pancaran Sinar Matahari",
    description:
      "Pancaran sinar yang mengelilingi buku melambangkan pencerahan, harapan, dan semangat perubahan. Menggambarkan bahwa ilmu pengetahuan harus menjadi cahaya yang memberikan manfaat bagi kehidupan, sekaligus mencerminkan semangat dakwah dan tajdid Muhammadiyah.",
  },
  {
    number: "05",
    title: "Dua Helai Daun Tembakau Emas",
    description:
      "Dua helai daun tembakau emas merupakan representasi identitas dan kebanggaan Kabupaten Jember yang dikenal dengan kekhasan komoditas tembakaunya. Kedua helai daun tersebut melambangkan kesatuan, kebersamaan, dan kekuatan kolektif yang saling menopang dalam perjuangan. Bentuk daun yang tumbuh merepresentasikan pertumbuhan dan keberlanjutan, sedangkan warna emas mencerminkan kemuliaan, potensi, serta nilai berharga yang dimiliki daerah.",
  },
  {
    number: "06",
    title: "Lengkungan Buku pada Bagian Bawah",
    description:
      "Lengkungan pada bagian bawah menyerupai halaman buku yang terbuka. Melambangkan keterbukaan terhadap pengetahuan, luasnya kesempatan untuk belajar, serta perjalanan panjang pelajar dalam menuliskan sejarah dan membangun masa depan.",
  },
  {
    number: "07",
    title: "Tulisan IPM Jember",
    description:
      "Tulisan IPM Jember menjadi identitas sekaligus penegasan bahwa seluruh nilai dan filosofi yang terkandung dalam logo merupakan representasi gerakan Ikatan Pelajar Muhammadiyah di Kabupaten Jember.",
  },
] as const;

interface ProfilHeroLogoProps {
  periode?: string;
  logoSrc?: string;
}

/** Interactive logo card on `/profil` with animated slide/zoom Filosofi Logo showcase. */
export function ProfilHeroLogo({
  periode = "Periode Musyda XXIV (2026–2028)",
  logoSrc = "/images/logo-ipm-jember.png",
}: ProfilHeroLogoProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const raf1Ref = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearPendingTimers = useCallback(() => {
    if (raf1Ref.current !== null) {
      window.cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      window.cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openShowcase = () => {
    clearPendingTimers();
    setIsMounted(true);
    setActiveIndex(0);

    raf1Ref.current = window.requestAnimationFrame(() => {
      raf1Ref.current = null;
      raf2Ref.current = window.requestAnimationFrame(() => {
        raf2Ref.current = null;
        setIsVisible(true);
        closeBtnRef.current?.focus({ preventScroll: true });
      });
    });
  };

  const closeShowcase = useCallback(() => {
    clearPendingTimers();
    setIsVisible(false);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setIsMounted(false);
      triggerRef.current?.focus({ preventScroll: true });
    }, 460);
  }, [clearPendingTimers]);

  useEffect(() => {
    if (!isMounted) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeShowcase();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMounted, closeShowcase]);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const activeItem = LOGO_PHILOSOPHY[activeIndex] ?? LOGO_PHILOSOPHY[0];

  return (
    <>
      <div
        className={`flex w-full shrink-0 flex-col items-center rounded-3xl border border-line bg-white p-5 shadow-lg shadow-zinc-900/5 transition-all duration-300 hover:border-amber-300/90 sm:mx-auto sm:w-auto sm:min-w-[240px] lg:mx-0 ${
          isMounted ? "scale-[0.98] opacity-70" : "scale-100 opacity-100"
        }`}
      >
        <PortalImage width={200} height={200} sizes="200px"
          src={logoSrc}
          alt="Logo Resmi PD IPM Kabupaten Jember Griya Nawasena"
          className="h-36 w-36 object-contain sm:h-40 sm:w-40"
        />
        <p className="mt-3 text-center text-[11px] font-bold tracking-[0.14em] text-accent-hover uppercase">
          Griya Nawasena • PD IPM Jember
        </p>

        <button
          ref={triggerRef}
          type="button"
          onClick={openShowcase}
          aria-haspopup="dialog"
          aria-expanded={isMounted}
          className="group mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/80 bg-[#FFFDF5] px-4 py-2 text-xs font-extrabold text-[#111827] shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#111827] hover:bg-[#111827] hover:text-white hover:shadow-md"
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-accent transition-colors group-hover:text-primary" />
          <span>Filosofi Logo</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-primary" />
        </button>
      </div>

      {isMounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-3 backdrop-blur-md transition-opacity duration-500 ease-out motion-reduce:transition-none sm:p-6 ${
              isVisible ? "opacity-100" : "opacity-0"
            }`}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeShowcase();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="filosofi-logo-title"
              className={`relative flex max-h-[92svh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-amber-200/80 bg-[#FFFDF5] text-[#111827] shadow-2xl shadow-black/30 transition-all duration-500 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                isVisible
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-4 scale-95 opacity-0"
              }`}
            >
              {/* Bar Header Showcase */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-white/90 px-4 py-3 backdrop-blur-xs sm:px-6">
                <div className="flex min-w-0 items-center gap-2 text-xs font-bold text-ink-muted">
                  <BookOpen className="h-4 w-4 shrink-0 text-accent" />
                  <span className="truncate">
                    Eksplorasi Identitas Visual • 7 Poin Filosofi
                  </span>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeShowcase}
                  aria-label="Tutup Filosofi Logo"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line-strong bg-white px-3.5 py-1.5 text-xs font-bold text-[#111827] shadow-2xs transition hover:border-[#111827] hover:bg-[#111827] hover:text-white"
                >
                  <span>Tutup</span>
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Konten Dua Kolom (Desktop) / Vertikal (Mobile) */}
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:grid lg:grid-cols-12 lg:overflow-hidden">
                {/* Sisi Kiri — Logo Bergeser & Membesar */}
                <div className="relative flex shrink-0 flex-col items-center justify-center overflow-hidden border-b border-amber-200/70 bg-gradient-to-b from-[#FFFDF5] via-[#FFFBEB] to-[#FFFDF5] px-6 py-8 text-center sm:py-10 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-8">
                  <div
                    className="pointer-events-none absolute inset-0"
                    aria-hidden="true"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 50% 42%, rgba(250, 204, 21, 0.34) 0%, rgba(245, 158, 11, 0.12) 45%, transparent 72%)",
                    }}
                  />

                  <div
                    className={`relative flex h-44 w-44 items-center justify-center rounded-full border border-amber-300/60 bg-white/85 p-5 shadow-xl shadow-amber-500/15 ring-8 ring-amber-200/30 transition-all duration-500 ease-out motion-reduce:transform-none motion-reduce:transition-none sm:h-56 sm:w-56 lg:h-64 lg:w-64 ${
                      isVisible
                        ? "translate-x-0 translate-y-0 scale-100 opacity-100"
                        : "translate-y-4 scale-75 opacity-0 lg:translate-x-24 lg:translate-y-0 lg:scale-75"
                    }`}
                  >
                    <PortalImage width={200} height={200} sizes="200px"
                      src={logoSrc}
                      alt="Logo Griya Nawasena PD IPM Kabupaten Jember"
                      className="h-full w-full object-contain drop-shadow-[0_6px_14px_rgba(217,119,6,0.18)]"
                    />
                  </div>

                  <div
                    className={`relative mt-6 transition-all delay-100 duration-500 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                      isVisible
                        ? "translate-y-0 opacity-100"
                        : "translate-y-3 opacity-0"
                    }`}
                  >
                    <h2
                      id="filosofi-logo-title"
                      className="text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
                    >
                      Filosofi Logo Griya Nawasena
                    </h2>
                    <p className="mt-1.5 text-xs font-semibold text-accent-hover sm:text-sm">
                      PD IPM Kabupaten Jember • {periode}
                    </p>
                    <div className="mt-4 inline-flex max-w-full items-center gap-1.5 border-t border-amber-300/70 pt-3 text-xs font-semibold text-[#111827]">
                      <span className="shrink-0 text-accent-hover">
                        {activeItem.number} / 07
                      </span>
                      <span aria-hidden="true">•</span>
                      <span className="truncate">{activeItem.title}</span>
                    </div>
                  </div>
                </div>

                {/* Sisi Kanan — 7 Poin Filosofi Interaktif */}
                <div className="min-w-0 bg-canvas px-4 py-5 sm:px-6 sm:py-6 lg:col-span-7 lg:overflow-y-auto lg:px-7 lg:py-7">
                  <div
                    className={`space-y-3 transition-all duration-500 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                      isVisible
                        ? "translate-x-0 translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0 lg:translate-x-10 lg:translate-y-0"
                    }`}
                  >
                    {LOGO_PHILOSOPHY.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.number}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-pressed={isActive}
                          style={{
                            transitionDelay: isVisible
                              ? `${100 + idx * 45}ms`
                              : "0ms",
                          }}
                          className={`group flex w-full min-w-0 items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none sm:gap-4 sm:p-5 ${
                            isVisible
                              ? "translate-x-0 opacity-100"
                              : "translate-x-4 opacity-0"
                          } ${
                            isActive
                              ? "border-amber-400 bg-white shadow-md shadow-amber-500/10 ring-1 ring-amber-300/70"
                              : "border-line bg-white/85 hover:border-amber-300 hover:bg-white"
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tracking-wide transition-colors sm:h-10 sm:w-10 sm:text-sm ${
                              isActive
                                ? "bg-[#111827] text-[#FACC15]"
                                : "bg-primary-soft text-accent-hover group-hover:bg-primary group-hover:text-[#111827]"
                            }`}
                          >
                            {item.number}
                          </span>

                          <div className="min-w-0 flex-1">
                            <h3 className="break-words text-sm font-extrabold text-[#111827] sm:text-base">
                              {item.title}
                            </h3>
                            <p className="mt-1.5 break-words text-xs leading-relaxed text-ink-muted sm:text-sm">
                              {item.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
