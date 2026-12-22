"use client";

import { Moon, Search, Sun, X } from "lucide-react";
import { useRef } from "react";

export function PortalTools() {
  const dialog = useRef<HTMLDialogElement>(null);
  function switchTheme() {
    const root = document.documentElement;
    const dark = root.dataset.theme !== "dark";
    root.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("ipm-theme", root.dataset.theme); } catch {}
  }
  return <>
    <button className="tool" aria-label="Jelajahi IPM Jember" onClick={() => {
      dialog.current?.showModal();
      dialog.current?.querySelector("input")?.focus();
    }}><Search size={19}/></button>
    <button className="tool" aria-label="Ganti tema terang atau gelap" onClick={switchTheme}>
      <Moon className="night" size={18}/><Sun className="day" size={19}/>
    </button>
    <dialog ref={dialog} className="mx-auto mt-[15vh] w-[min(92vw,580px)] rounded-3xl border border-line bg-white p-5 text-ink shadow-xl backdrop:bg-black/55" aria-label="Jelajahi IPM Jember">
      <div className="mb-4 flex items-center justify-between">
        <strong className="text-xl">Jelajahi IPM Jember</strong>
        <button className="tool" onClick={()=>dialog.current?.close()} aria-label="Tutup pencarian"><X size={20}/></button>
      </div>
      <form action="/cari" className="flex gap-2">
        <input name="q" required maxLength={100} aria-label="Kata kunci" placeholder="Apa yang ingin kamu cari?" className="min-w-0 flex-1 rounded-xl border border-line-strong px-4 py-3"/>
        <button className="rounded-xl bg-primary px-5 font-bold text-[#142e24]">Cari</button>
      </form>
      <p className="mt-3 text-sm text-ink-muted">Temukan berita, opini, agenda, dokumen, dan jaringan IPM se-Kabupaten Jember.</p>
    </dialog>
  </>;
}
