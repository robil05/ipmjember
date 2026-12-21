"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { PlayCircle, X } from "lucide-react";
import { PortalImage } from "./PortalImage";

type Entry = { title: string; href: string; src: string; video: string };

export function Gallery({items}:{items: Entry[]}) {
  const [video,setVideo] = useState(false);
  const [selected,setSelected] = useState<Entry|null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const filtered = items.filter(item=>!!item.video===video);
  return <div className="mx-auto max-w-7xl px-5 py-12">
    <h1 className="text-4xl font-extrabold">Galeri kegiatan</h1>
    <p className="mt-3 text-ink-muted">Sampul publikasi dan video dari berita, opini, dan agenda IPM Jember.</p>
    <div className="my-7 flex gap-3">
      {["Foto & ilustrasi","Video"].map((label,i)=><button key={label} aria-pressed={video===!!i}
        onClick={()=>setVideo(!!i)} className="rounded-full border border-line px-5 py-3 text-sm font-bold aria-pressed:bg-primary aria-pressed:text-[#152921]">{label}</button>)}
    </div>
    {!filtered.length && <p>Belum ada {video?"video":"gambar"} yang dipublikasikan.</p>}
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {filtered.map((item,i)=><button key={i} className="group text-left" onClick={()=>{setSelected(item);dialog.current?.showModal();}}>
        {video ? <span className="grid aspect-video place-items-center rounded-2xl bg-dark text-primary"><PlayCircle size={54}/></span>
          : <PortalImage src={item.src} alt="" width={720} height={405} sizes="(min-width:1024px) 380px, 100vw" className="aspect-video w-full rounded-2xl object-cover"/>}
        <span className="mt-3 block font-bold group-hover:underline">{item.title}</span>
      </button>)}
    </div>
    <dialog ref={dialog} aria-label="Pratinjau galeri" className="m-auto w-[min(94vw,940px)] rounded-2xl bg-white p-4 text-ink backdrop:bg-black/80" onClose={()=>setSelected(null)}>
      <button className="tool ml-auto" aria-label="Tutup galeri" onClick={()=>dialog.current?.close()}><X/></button>
      {selected && <>
        {selected.video ? <iframe title={selected.title} className="aspect-video w-full" src={"https://www.youtube-nocookie.com/embed/"+selected.video} allowFullScreen/>
          : <PortalImage src={selected.src} alt={selected.title} width={1280} height={720} sizes="94vw" className="max-h-[65vh] w-full object-contain"/>}
        <Link className="mt-4 block font-bold underline" href={selected.href}>{selected.title} →</Link>
      </>}
    </dialog>
  </div>;
}
