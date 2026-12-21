import { randomUUID } from "node:crypto";
import { z } from "zod";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { directory } from "@/db/schema";
import { ensureDirectory,mergedUnits } from "@/db/directory";
import { unitSchema,validateRelation } from "@/lib/directory";
import { requireAdmin } from "@/lib/auth";

const identity = {id:z.string().min(1).max(80),updated:z.number().int().nonnegative()};
const mutation = z.discriminatedUnion("action",[
  z.object({action:z.literal("create"),data:unitSchema}),
  z.object({action:z.literal("update"),...identity,data:unitSchema}),
  z.object({action:z.literal("delete"),...identity}),
]);
const error=(message:string,status=400)=>NextResponse.json({error:message},{status});

export async function POST(req:Request){
  const auth=await requireAdmin();
  if(auth.error) return auth.error;
  const parsed=mutation.safeParse(await req.json().catch(()=>null));
  if(!parsed.success) return error(parsed.error.issues[0].message);
  const body=parsed.data;
  try {
    await ensureDirectory();
    return await db.transaction(async tx=>{
      const all=mergedUnits(await tx.select().from(directory));
      const id=body.action==="create"?randomUUID():body.id;
      const old=all.find(u=>u.id===id);
      if(body.action!=="create" && (!old || old.updated!==body.updated))
        return error("Data telah berubah. Muat ulang halaman sebelum mencoba lagi.",409);
      if(body.action==="delete"){
        if(all.some(u=>u.parent===id)) return error("Pindahkan semua ranting dari cabang ini terlebih dahulu.",409);
      }else{
        const issue=validateRelation(body.data,id,all);
        if(issue) return error(issue,409);
      }
      const updated=Math.max(Date.now(),(old?.updated??0)+1);
      const record=body.action==="delete"?null:{...body.data,source:old?.source??""};
      await tx.insert(directory).values({id,record,updated})
        .onConflictDoUpdate({target:directory.id,set:{record,updated}});
      return NextResponse.json({units:mergedUnits(await tx.select().from(directory))});
    },{behavior:"immediate"});
  } catch {
    return error("Perubahan belum tersimpan. Periksa koneksi database lalu coba lagi.",500);
  }
}
