"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { blank,districts,filterDirectory,type Unit,type UnitData } from "@/lib/directory";

export function Manager({initial}:{initial:Unit[]}){
  const router=useRouter();
  const dialog=useRef<HTMLDialogElement>(null);
  const [units,setUnits]=useState(initial);
  const [session,setSession]=useState(0);
  const [editing,setEditing]=useState<Unit|null>(null);
  const [data,setData]=useState<UnitData>(blank);
  const [q,setQ]=useState("");
  const [kind,setKind]=useState("");
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const filtered=filterDirectory(units,q,kind,"","").filter(u=>!status||(status==="public")===u.published);
  function open(unit?:Unit){
    setSession(n=>n+1);
    setEditing(unit??null);
    const values={...blank};
    if(unit) Object.assign(values,Object.fromEntries(Object.keys(blank).map(k=>[k,unit[k as keyof UnitData]])));
    setData(values);
    setError("");setNotice("");
    dialog.current?.showModal();
    dialog.current?.scrollTo(0,0);
  }
  async function save(remove=false) {
    if(busy) return;
    if(remove&&!window.confirm("Hapus "+editing?.name+" dari peta cabang dan ranting? Tindakan ini tidak dapat dibatalkan.")) return;
    setBusy(true);setError("");
    try {
      const res=await fetch("/api/admin/direktori",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({action:remove?"delete":editing?"update":"create",id:editing?.id,updated:editing?.updated,data})});
      const result=await res.json();
      if(!res.ok){setError(result.error||"Gagal menyimpan.");return}
      setUnits(result.units);
      setNotice(remove?"Entri dihapus.":data.published?"Entri tersimpan dan ditampilkan.":"Entri tersimpan sebagai draf.");
      dialog.current?.close();
      router.refresh();
    } catch {setError("Gagal terhubung. Periksa koneksi dan coba lagi.")}
    finally{setBusy(false)}
  }
  const field="block w-full min-w-0 rounded-xl border border-line-strong bg-white px-3 py-2.5 text-sm font-normal";
  const button="rounded-xl bg-primary px-4 py-3 text-sm font-bold disabled:opacity-50";
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold">Kelola Peta Cabang dan Ranting</h1>
        <p className="mt-2 text-sm text-ink-muted">{units.filter(u=>u.published).length} tampil · {units.filter(u=>!u.published).length} draf · <Link className="underline" href="/direktori">Lihat peta publik</Link></p>
      </div>
      <button className={button} onClick={()=>open()}>Tambah pimpinan</button>
    </div>
    <p className="rounded-xl border border-amber-200 bg-accent-soft p-4 text-sm">Entri awal merujuk pada My IPM. Periksa nama, kecamatan, dan hubungan induk sebelum menambahkan informasi resmi. Gunakan kontak organisasi, bukan kontak pribadi pelajar.</p>
    <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
      <input className={field} type="search" aria-label="Cari pimpinan" placeholder="Cari nama atau kecamatan" value={q} onChange={e=>setQ(e.target.value)}/>
      <select className={field} aria-label="Tingkat" value={kind} onChange={e=>setKind(e.target.value)}><option value="">Semua tingkat</option><option value="PC">Cabang</option><option value="PR">Ranting</option></select>
      <select className={field} aria-label="Status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">Semua status</option><option value="public">Tampil</option><option value="draft">Draf</option></select>
    </div>
    {notice&&<p role="status" className="font-semibold">{notice}</p>}
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {!filtered.length&&<p className="p-5">Tidak ada entri yang cocok.</p>}
      {filtered.map(u=><div key={u.id} className="flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink-muted">{u.kind} · {u.district||"Tanpa kecamatan"} · {u.published?"Tampil":"Draf"} · {u.updated?"Dikelola admin":"My IPM"}</p>
          <h2 className="mt-1 break-words font-bold">{u.name}</h2>
          {u.parent&&<p className="text-sm text-ink-muted">{units.find(b=>b.id===u.parent)?.name}</p>}
        </div>
        <button className="rounded-xl border border-line px-4 py-2 text-sm font-bold hover:border-primary" onClick={()=>open(u)}>Edit</button>
      </div>)}
    </div>
    <dialog ref={dialog} className="m-auto max-h-[90dvh] w-[min(94vw,660px)] rounded-3xl bg-white p-5 text-ink backdrop:bg-black/50 sm:p-7" aria-labelledby="unit-title" onCancel={e=>{if(busy)e.preventDefault()}}>
      <form onSubmit={e=>{e.preventDefault();void save()}}>
        <fieldset disabled={busy} className="grid min-w-0 gap-4 text-sm font-semibold sm:grid-cols-2">
          <h2 className="text-xl font-extrabold sm:col-span-2" id="unit-title">{editing?"Edit pimpinan":"Tambah pimpinan"}</h2>
          <label>Tingkat pimpinan<select className={field} value={data.kind} onChange={e=>setData({...data,kind:e.target.value as UnitData["kind"],parent:""})}>
            <option value="PC">Cabang (PC)</option><option value="PR">Ranting (PR)</option>
          </select></label>
          <label>Kecamatan<select className={field} value={data.district} onChange={e=>setData({...data,district:e.target.value})}>
            <option value="">Belum diketahui</option>{districts.map(d=><option key={d}>{d}</option>)}
          </select></label>
          <label className="sm:col-span-2">Nama pimpinan<input required minLength={3} maxLength={120} className={field} value={data.name} onChange={e=>setData({...data,name:e.target.value})}/></label>
          {data.kind==="PR"&&<label className="sm:col-span-2">Cabang induk<select className={field} value={data.parent} onChange={e=>setData({...data,parent:e.target.value})}>
            <option value="">Belum terhubung</option>
            {units.filter(b=>b.kind==="PC"&&b.id!==editing?.id).map(b=><option key={b.id} value={b.id}>{b.name}{b.published?"":" (draf)"}</option>)}
          </select></label>}
          <label className="sm:col-span-2">Profil singkat<textarea maxLength={1200} rows={3} className={field} value={data.description} onChange={e=>setData({...data,description:e.target.value})}/></label>
          <label className="sm:col-span-2">Alamat sekretariat<input maxLength={300} className={field} value={data.address} onChange={e=>setData({...data,address:e.target.value})}/></label>
          <label>Instagram organisasi<input maxLength={30} placeholder="Tanpa @" className={field} value={data.instagram} onChange={e=>setData({...data,instagram:e.target.value})}/></label>
          <label>WhatsApp organisasi<input type="tel" maxLength={16} placeholder="08…" className={field} value={data.phone} onChange={e=>setData({...data,phone:e.target.value})}/></label>
          {(["lat","lng"] as const).map(key=><label key={key}>{key==="lat"?"Lintang":"Bujur"} sekretariat
            <input key={session+key} className={field} type="number" step="any" min={key==="lat"?-8.65:113.2} max={key==="lat"?-7.9:114.1} defaultValue={data[key]??""}
              onChange={e=>setData({...data,[key]:e.target.value===""?null:e.target.valueAsNumber})}/>
          </label>)}
          <p className="text-xs font-normal text-ink-muted sm:col-span-2">Koordinat bersifat opsional. Isi hanya untuk sekretariat publik yang lokasinya sudah dikonfirmasi.</p>
          <label className="flex items-center gap-2 sm:col-span-2"><input type="checkbox" checked={data.published} onChange={e=>setData({...data,published:e.target.checked})}/>Tampilkan di peta publik</label>
          {error&&<p role="alert" className="text-red-700 sm:col-span-2">{error}</p>}
          <div className="flex flex-wrap justify-end gap-3 sm:col-span-2">
            {editing&&<button type="button" className="mr-auto text-red-700" onClick={()=>save(true)}>Hapus</button>}
            <button type="button" onClick={()=>dialog.current?.close()}>Batal</button>
            <button type="submit" className={button}>{busy?"Menyimpan…":"Simpan"}</button>
          </div>
        </fieldset>
      </form>
    </dialog>
  </div>;
}
