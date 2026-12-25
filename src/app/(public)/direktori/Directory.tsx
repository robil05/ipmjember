"use client";

import { useSearchParams } from "next/navigation";
import { replaceFilters } from "@/lib/filter-url";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, Search, School, RotateCcw } from "lucide-react";
import { districts, filterDirectory, directorySource, type Unit } from "@/lib/directory";
import regions from "@/lib/jember-map.json";

export function Directory({units}:{units:Unit[]}) {
  const params = useSearchParams();
  const [q,setQ] = useState(params.get("q") ?? "");
  const kind = params.get("jenis") ?? "";
  const district = params.get("kecamatan") ?? "";
  const parent = params.get("induk") ?? "";
  const [hover,setHover]=useState("");
  const [limit,setLimit]=useState(12);
  const branches=units.filter(u=>u.kind==="PC");
  const candidates=filterDirectory(units,q,kind,"",parent);
  const results=district?candidates.filter(u=>u.district===district):candidates;
  const counts=new Map<string,number>();
  for(const u of candidates) counts.set(u.district,(counts.get(u.district)??0)+1);
  const active=hover||district;
  const select="min-w-0 w-full rounded-xl border border-line bg-white px-3 py-3 text-sm font-semibold";
  function reset() {replaceFilters({q:"",jenis:"",kecamatan:"",induk:""});setQ("");setLimit(12);setHover("");}
  return <div className="mx-auto max-w-7xl px-4 py-9 sm:px-8 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="mb-3 flex items-center gap-2 text-xs font-extrabold tracking-widest text-accent-hover uppercase"><span className="h-1 w-7 bg-primary"/>Jaringan IPM Jember</p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Peta Cabang dan Ranting</h1>
        <p className="mt-3 text-sm text-ink-muted">Pilih kecamatan di peta atau cari nama pimpinan dan sekolah.</p>
      </div>
      <div className="flex gap-6 rounded-2xl bg-[#111827] px-6 py-4 text-white">
        {[[branches.length,"Cabang"],[units.length-branches.length,"Ranting"]].map(([num,label])=>
          <div key={label} className="flex items-baseline gap-2"><strong className="text-2xl text-primary">{num}</strong><span className="text-sm">{label}</span></div>)}
      </div>
    </div>
    <div className="mt-7 grid grid-cols-2 gap-2 rounded-2xl border border-line bg-white p-3 sm:grid-cols-[1.3fr_1fr_1fr_auto]">
      <label className="col-span-2 flex min-w-0 items-center gap-2 rounded-xl border border-line pl-3 sm:col-span-1">
        <Search size={18}/><input type="search" aria-label="Cari pimpinan" placeholder="Nama atau sekolah" value={q}
          onChange={e=>{setQ(e.target.value);replaceFilters({q:e.target.value});setLimit(12)}} className="min-w-0 flex-1 rounded-xl px-1 py-3 text-sm"/>
      </label>
      <select aria-label="Kecamatan" value={district} onChange={e=>{replaceFilters({kecamatan:e.target.value});setLimit(12)}} className={select}>
        <option value="">Semua kecamatan</option>
        {districts.map(d=><option key={d}>{d}</option>)}
      </select>
      <select aria-label="Cabang induk" value={parent} onChange={e=>{replaceFilters({induk:e.target.value,jenis:e.target.value?"PR":""});setLimit(12)}} className={select}>
        <option value="">Semua induk</option>
        {branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
      <button onClick={reset} className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-canvas px-4 py-2 text-sm font-bold sm:col-span-1"><RotateCcw size={15}/>Atur ulang</button>
    </div>
    <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
      <section className="min-w-0 overflow-hidden rounded-3xl border border-line bg-white lg:sticky lg:top-24">
        <div className="flex items-center justify-between gap-2 px-5 pt-5">
          <h2 className="text-lg font-bold">{active||"Kabupaten Jember"}</h2>
          <span className="text-sm font-semibold text-ink-muted">{active?(counts.get(active)??0)+" entri":districts.length+" kecamatan"}</span>
        </div>
        <svg viewBox="-15 -10 845 640" aria-label="Peta persebaran per kecamatan" className="mx-auto w-full max-h-[53vh] bg-[#f6f8fc]" onMouseLeave={()=>setHover("")}>
          <defs><pattern id="dots-ipm" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#94a3b8" opacity=".35"/></pattern></defs>
          <rect x="-15" y="-10" width="845" height="640" fill="url(#dots-ipm)"/>
          {regions.map(({name,path})=>{
            const count=counts.get(name)??0;
            const pick=()=>{replaceFilters({kecamatan:district===name?"":name});setLimit(12)};
            return <path key={name} d={path} role="button" tabIndex={0} aria-label={name+", "+count+" entri"}
              aria-pressed={district===name} className="cursor-pointer transition-colors focus-visible:stroke-blue-600"
              stroke="#fff" strokeWidth="2.5" strokeLinejoin="round"
              fill={district===name?"#172541":hover===name?"#fb923c":count>3?"#eda900":count?"#ffda55":"#dce2eb"}
              onClick={pick} onMouseLeave={()=>setHover("")} onFocus={()=>setHover(name)} onBlur={()=>setHover("")}
              onMouseEnter={()=>setHover(name)} onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();pick()}}}>
              <title>{name+" · "+count+" entri"}</title>
            </path>;
          })}
          {regions.map(({x,y,name})=>counts.get(name)?<g key={name} pointerEvents="none">
            <circle cx={x} cy={y} r="18" fill="#111827" stroke="white" strokeWidth="2"/>
            <text x={x} y={y+7} textAnchor="middle" fontSize="20" fontWeight="800" fill="white">{counts.get(name)}</text>
          </g>:null)}
          {results.map(u=>u.lat!==null && u.lng!==null?<circle pointerEvents="none" key={u.id} cx={(u.lng-113.25)*1000} cy={(-7.95-u.lat)*1000} r="6" fill="#dc2626" stroke="white" strokeWidth="2"/>:null)}
        </svg>
        <div className="space-y-2 border-t border-line px-5 py-4 text-xs leading-relaxed text-ink-muted">
          <div className="flex flex-wrap gap-4 font-semibold">
            {[["#ffda55","1–3 entri"],["#eda900","4+ entri"],["#dce2eb","Tanpa hasil"],["#dc2626","Sekretariat"]].map(([color,label])=>
              <span className="flex items-center gap-1.5" key={label}><span style={{background:color}} className="h-3 w-3 rounded-full"/>{label}</span>)}
          </div>
          <p>Angka menunjukkan jumlah entri per kecamatan. Wilayah ranting dapat mengikuti cabang induk. {counts.get("")||0} entri tanpa kecamatan tidak dipetakan.</p>
          <p>Batas ilustratif dari <a className="underline" href="https://github.com/feiferry/indonesia_geojson">Indonesia GeoJSON</a>. Sebagian data awal berasal dari <a className="underline" href={directorySource}>My IPM</a>. Jumlah di peta hanya mencakup cabang dan ranting yang sudah terdaftar.</p>
        </div>
      </section>
      <section className="min-w-0">
        <div className="flex flex-wrap gap-2">
          {[["","Semua"],["PC","Cabang"],["PR","Ranting"]].map(([value,label])=><button key={label} aria-pressed={kind===value}
            onClick={()=>{replaceFilters({jenis:value,induk:value==="PR"?parent:""});setLimit(12)}}
            className={"rounded-full border border-line px-4 py-2.5 text-sm font-bold "+(kind===value?"bg-primary text-[#111827]":"bg-white")}>{label}</button>)}
        </div>
        <p role="status" className="my-4 text-sm text-ink-muted">{results.length} hasil{district?" di "+district:""}</p>
        <div className="space-y-3">
          {results.slice(0,limit).map(u=>{
            const Icon=u.kind==="PC"?Building2:School;
            const branch=branches.find(b=>b.id===u.parent);
            return <Link key={u.id} href={"/direktori/"+u.id} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition hover:border-amber-400 hover:shadow-sm">
              <span className={"grid h-11 w-11 shrink-0 place-items-center rounded-xl "+(u.kind==="PC"?"bg-primary text-[#111827]":"bg-[#111827] text-primary")}><Icon size={21}/></span>
              <div className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-xs font-semibold text-ink-muted"><MapPin size={13}/>{u.district||"Kecamatan belum dicatat"}</span>
                <h3 className="my-1 font-extrabold">{u.name}</h3>
                <p className="text-xs text-ink-muted">{u.kind==="PC"?units.filter(x=>x.parent===u.id).length+" ranting terdaftar":branch?.name||"Pimpinan Ranting"}</p>
              </div>
              <ArrowUpRight className="shrink-0" size={18}/>
            </Link>;
          })}
          {!results.length && <div className="rounded-2xl border border-line bg-white p-6"><p>Tidak ada entri yang cocok.</p><button className="mt-3 font-bold underline" onClick={reset}>Tampilkan semua</button></div>}
          {limit<results.length && <button className="w-full rounded-xl border border-line bg-white p-3 text-sm font-bold" onClick={()=>setLimit(limit+12)}>Tampilkan lebih banyak</button>}
        </div>
      </section>
    </div>
  </div>;
}
