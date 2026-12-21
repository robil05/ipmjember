"use client";

import { useState } from "react";
import { History, Images } from "lucide-react";
import { PortalImage } from "./PortalImage";

type Version = {id:number; savedAt:string; snapshot:string};

export function EditorialTools({articleId,restore,choose}:{
  articleId?:string;
  restore:(snapshot:string)=>void;
  choose:(src:string)=>void;
}) {
  const [versions,setVersions] = useState<Version[]>([]);
  const [images,setImages] = useState<string[]>([]);
  const [view,setView] = useState("");
  const [message,setMessage] = useState("");
  async function open(tab:string) {
    if (view === tab) {setView("");return;}
    setView(tab);
    setMessage("Memuat…");
    try {
      const res = await fetch(tab==="history" ? "/api/articles/"+articleId+"/revisions" : "/api/articles/library",{cache:"no-store"});
      if (!res.ok) throw Error();
      const data = await res.json();
      if (tab==="history") setVersions(data);
      else setImages(data);
      setMessage(data.length ? "" : tab==="history" ? "Belum ada versi sebelumnya." : "Belum ada sampul tersimpan.");
    } catch {
      setMessage("Gagal memuat. Tutup lalu buka kembali.");
    }
  }
  const button = "inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold hover:border-primary aria-expanded:bg-primary-soft";
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={message==="Memuat…"} className={button} aria-expanded={view==="library"} onClick={()=>open("library")}><Images size={17}/>Pustaka sampul</button>
      {articleId && <button type="button" disabled={message==="Memuat…"} className={button} aria-expanded={view==="history"} onClick={()=>open("history")}><History size={17}/>Riwayat versi</button>}
    </div>
    {view && <div className="rounded-xl border border-line bg-white p-4">
      {message ? <p role="status">{message}</p> : view==="library" ?
        <div className="grid max-h-72 grid-cols-2 gap-3 overflow-auto sm:grid-cols-4">
          {images.map((src,i)=><button type="button" className="rounded-xl border-2 border-line hover:border-primary" key={src}
            onClick={()=>{choose(src);setView("");}}>
            <PortalImage src={src} alt={"Pilih sampul "+(i+1)} width={320} height={180} className="aspect-video w-full rounded-lg object-cover"/>
          </button>)}
        </div> :
        <div className="space-y-3">
          <p className="text-xs text-ink-muted">Sepuluh versi terakhir. Pemulihan mengganti isi formulir dan salinan lokal. Simpan untuk menerapkan ke server.</p>
          {versions.map(v=>{
            const data=JSON.parse(v.snapshot);
            return <details key={v.id} className="rounded-xl border border-line p-3">
              <summary className="cursor-pointer break-words text-sm font-semibold">{new Date(v.savedAt).toLocaleString("id-ID",{timeZone:"Asia/Jakarta"})} WIB · {data.title}</summary>
              <p className="my-3 max-h-56 overflow-auto whitespace-pre-wrap text-sm">{data.content}</p>
              <button type="button" className="rounded-lg bg-primary p-3 text-sm font-bold" onClick={()=>{
                if(window.confirm("Ganti isi formulir dan salinan lokal dengan versi ini?")) {restore(v.snapshot);setView("");}
              }}>Pulihkan versi</button>
            </details>;
          })}
        </div>}
    </div>}
  </div>;
}
