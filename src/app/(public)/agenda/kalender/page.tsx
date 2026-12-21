import Link from "next/link";
import { and, asc, eq, lt, sql } from "drizzle-orm";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { db } from "@/db";
import { agendas } from "@/db/schema";
import { calendarMonth } from "@/lib/calendar";
import { parseWibDateInput, toDateInputValue, formatDateID } from "@/lib/utils";

export const metadata = { title: "Kalender kegiatan" };

export default async function Calendar({ searchParams }: {
  searchParams: Promise<{ bulan?: string; tanggal?: string }>;
}) {
  const { bulan, tanggal } = await searchParams;
  const today = toDateInputValue(new Date());
  const cal = calendarMonth(bulan,today);
  const days = Array.from({length:cal.length},(_,index)=>cal.month+"-"+String(index+1).padStart(2,"0"));
  const selected = tanggal && days.includes(tanggal) ? tanggal : null;
  const items = await db.select({title:agendas.title,slug:agendas.slug,start:agendas.startDate,
    end:agendas.endDate,location:agendas.location,time:agendas.timeText})
    .from(agendas).where(and(eq(agendas.status,"PUBLISHED"),
      lt(agendas.startDate,parseWibDateInput(cal.next+"-01")),
      sql`coalesce(${agendas.endDate},${agendas.startDate}) >= ${parseWibDateInput(days[0]).getTime()}`))
    .orderBy(asc(agendas.startDate));
  const events = items.map(item=>({...item, from:toDateInputValue(item.start), to:toDateInputValue(item.end ?? item.start)}));
  const onDay = (day:string) => events.filter(item=>item.from<=day && day<=item.to);
  const visible = selected ? onDay(selected) : events;
  return <div className="mx-auto max-w-6xl px-4 py-10">
    <Link href="/agenda" className="text-sm font-bold text-accent-hover">← Daftar agenda</Link>
    <h1 className="my-6 text-3xl font-extrabold">Kalender kegiatan</h1>
    <div className="grid items-start gap-7 lg:grid-cols-2">
      <div className="rounded-3xl border border-line bg-white p-3 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          {cal.canGoBack ? <Link className="tool" aria-label="Bulan sebelumnya" href={"?bulan="+cal.previous}><ChevronLeft/></Link> : <span className="tool opacity-40" aria-hidden="true"><ChevronLeft/></span>}
          <h2 className="font-bold">{cal.label}</h2>
          {cal.canGoForward ? <Link className="tool" aria-label="Bulan berikutnya" href={"?bulan="+cal.next}><ChevronRight/></Link> : <span className="tool opacity-40" aria-hidden="true"><ChevronRight/></span>}
        </div>
        <div className="grid grid-cols-7 gap-y-2 text-center">
          {["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(d=><span className="text-xs font-bold text-ink-muted" key={d}>{d}</span>)}
          {days.map((date,i)=>{
            const count = onDay(date).length;
            return <Link key={date} scroll={false} prefetch={false}
              style={i===0?{gridColumnStart:cal.offset+1}:undefined}
              href={"?bulan="+cal.month+"&tanggal="+date}
              aria-label={formatDateID(parseWibDateInput(date))+", "+count+" kegiatan"}
              aria-current={selected===date?"date":undefined}
              className={"relative grid h-12 place-items-center rounded-xl text-sm font-semibold "+(selected===date?"bg-primary text-[#112e26]":"hover:bg-accent-soft")+(today===date?" ring-1 ring-accent":"")}>
              {i+1}{count>0 && <span className="absolute bottom-1.5 h-1.5 w-1.5 rounded-full bg-emerald-600"/>}
            </Link>;
          })}
        </div>
        <div className="mt-5 flex justify-between text-sm font-bold text-accent-hover">
          <Link href={"?bulan="+today.slice(0,7)+"&tanggal="+today}>Hari ini</Link>
          <Link href={"?bulan="+cal.month}>Seluruh bulan</Link>
        </div>
      </div>
      <section aria-live="polite">
        <h2 className="mb-4 text-xl font-bold">{selected?formatDateID(parseWibDateInput(selected)):cal.label}</h2>
        {!visible.length && <p>Belum ada kegiatan terjadwal.</p>}
        {visible.map(item=><Link key={item.slug} href={"/agenda/"+item.slug} className="block border-b border-line py-4">
          <p className="text-xs font-bold text-accent-hover">{formatDateID(item.start)}{item.to!==item.from && item.end && " – "+formatDateID(item.end)}</p>
          <h3 className="my-1 font-bold">{item.title}</h3>
          <p className="text-sm text-ink-muted">{item.time} · {item.location}</p>
        </Link>)}
      </section>
    </div>
  </div>;
}
