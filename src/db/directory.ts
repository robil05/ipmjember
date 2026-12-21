import { sql } from "drizzle-orm";
import { db } from "./index";
import { directory } from "./schema";
import { references, type Unit } from "@/lib/directory";

export async function ensureDirectory(){
  await db.run(sql`CREATE TABLE IF NOT EXISTS directory_units (
    id TEXT PRIMARY KEY NOT NULL,
    record TEXT,
    updated INTEGER NOT NULL
  )`);
}

export function mergedUnits(records:typeof directory.$inferSelect[]) {
  const units = new Map(references.map(entry=>[entry.id,entry]));
  for(const row of records) {
    if(row.record===null) units.delete(row.id);
    else units.set(row.id,{...row.record,id:row.id,updated:row.updated});
  }
  return Array.from(units.values()).sort((a,b)=>a.name.localeCompare(b.name,"id"));
}

export async function getUnits(includeHidden=false):Promise<Unit[]> {
  const [exists] = await db.all(sql`select 1 from sqlite_master where type='table' and name='directory_units'`);
  const all=mergedUnits(exists ? await db.select().from(directory) : []);
  return includeHidden ? all : all.filter(u=>u.published);
}
