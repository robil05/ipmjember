import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getUnits } from "@/db/directory";

export const dynamic="force-dynamic";
const load=cache(async()=>getUnits());
type Props={params:Promise<{id:string}>};

export async function generateMetadata({params}:Props) {
  const {id}=await params;
  const unit=(await load()).find(u=>u.id===id);
  return {title:unit?.name??"Peta Cabang dan Ranting",alternates:{canonical:"/direktori/"+id}};
}

export default async function Page({params}:Props){
  const {id}=await params;
  const all=await load();
  const unit=all.find(u=>u.id===id);
  if(!unit) notFound();
  const parent=all.find(u=>u.id===unit.parent);
  const children=all.filter(u=>u.parent===id);
  const action="inline-block rounded-xl border border-line px-4 py-3 text-sm font-bold hover:border-primary";
  return <div className="mx-auto max-w-4xl px-4 py-10">
    <Link href="/direktori" className="text-sm font-bold text-accent-hover">← Peta Cabang dan Ranting</Link>
    <article className="mt-6 space-y-6 rounded-3xl border border-line border-t-4 border-t-primary bg-white p-6 sm:p-10">
      <div className="space-y-3 border-b border-line pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-accent-hover">Pimpinan {unit.kind==="PC"?"Cabang":"Ranting"}</p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{unit.name}</h1>
        <p className="text-ink-muted">{unit.district?"Kecamatan "+unit.district+" · ":""}Kabupaten Jember</p>
      </div>
      {unit.description && <p className="whitespace-pre-line leading-relaxed">{unit.description}</p>}
      {parent && <p>Cabang induk · <Link className="font-bold underline" href={"/direktori/"+parent.id}>{parent.name}</Link></p>}
      {unit.address && <p><strong>Alamat sekretariat</strong><br/>{unit.address}</p>}
      <div className="flex flex-wrap gap-3">
        {unit.lat!==null && unit.lng!==null && <a className={action} href={"https://www.google.com/maps/search/?api=1&query="+unit.lat+","+unit.lng}>Buka lokasi sekretariat ↗</a>}
        {unit.instagram && <a className={action} href={"https://www.instagram.com/"+unit.instagram+"/"}>Instagram @{unit.instagram} ↗</a>}
        {unit.phone && <a className={action} href={"https://wa.me/"+unit.phone.replace(/^0?8/,"628")}>WhatsApp organisasi ↗</a>}
      </div>
      {unit.kind==="PC" && <section>
        <h2 className="text-xl font-bold">Ranting terdaftar ({children.length})</h2>
        {!children.length && <p className="mt-2 text-sm text-ink-muted">Belum ada ranting yang terhubung di peta ini.</p>}
        {children.map(u=><Link className="mt-3 block rounded-xl bg-canvas p-4 font-semibold hover:underline" key={u.id} href={"/direktori/"+u.id}>{u.name} →</Link>)}
      </section>}
      <p className="text-sm text-ink-muted">{unit.updated?"Diperbarui pengelola pada "+new Date(unit.updated).toLocaleDateString("id-ID",{timeZone:"Asia/Jakarta"})+". ":""}
        {unit.source && <>Rujukan awal dari <a href={unit.source} className="underline">My IPM</a>. Status kepengurusan perlu dikonfirmasi ke PD IPM Jember.</>}
      </p>
    </article>
  </div>;
}
