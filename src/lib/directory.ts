import { z } from "zod";
import regions from "./jember-map.json";

export const districts = regions.map(region=>region.name);
export const directorySource = "https://my.ipm.or.id/user/pdipmkabupatenjember";
const field = (max:number)=>z.string().trim().max(max);
export const unitSchema = z.object({
  kind:z.enum(["PC","PR"]),
  name:field(120).min(3,"Nama minimal 3 karakter."),
  district:field(50).refine(v=>!v || districts.includes(v),"Kecamatan tidak dikenal."),
  parent:field(80),
  address:field(300),
  description:field(1200),
  instagram:field(30).regex(/^[a-zA-Z0-9._]*$/,"Gunakan nama pengguna Instagram tanpa @."),
  phone:field(16).regex(/^(?:08\d{7,12}|628\d{7,12})?$/,"Isi nomor WhatsApp organisasi dengan awalan 08 atau 628."),
  lat:z.number().min(-8.65).max(-7.9).nullable(),
  lng:z.number().min(113.2).max(114.1).nullable(),
  published:z.boolean(),
}).strict().superRefine((value,ctx)=>{
  if ((value.lat===null)!==(value.lng===null))
    ctx.addIssue({code:"custom",message:"Lengkapi kedua koordinat atau kosongkan keduanya."});
  if (value.kind==="PC" && value.parent)
    ctx.addIssue({code:"custom",message:"Cabang tidak memiliki induk cabang."});
  if (value.lat!==null && !value.district)
    ctx.addIssue({code:"custom",message:"Pilih kecamatan untuk titik lokasi."});
});

export type UnitData = z.infer<typeof unitSchema>;
export type Unit = UnitData & {id:string; source:string; updated:number};
export const blank:UnitData={kind:"PC",name:"",district:"",parent:"",address:"",description:"",
  instagram:"",phone:"",lat:null,lng:null,published:false};

// Reference names only. No personal contacts, guessed addresses, or claims of active status.
const pcs = ["Ambulu","Cakru","Kalisat","Paleran","Patrang","Rambipuji","Semboro",
  "Sumbersari","Tanggul","Tawang Alun","Tempurejo","Watukebo","Wuluhan"];
const areas:Record<string,string>={Paleran:"Umbulsari",Cakru:"Kencong",Watukebo:"Ambulu","Tawang Alun":""};
const branches:Unit[]=pcs.map(name=>({...blank,id:"pc-"+name.toLowerCase().replaceAll(" ","-"),
  name:"PC IPM "+name,district:areas[name]??name,source:directorySource,updated:0,published:true}));

branches.push({
  ...blank, id: "pc-kasiyan", name: "PC IPM Kasiyan", district: "Puger",
  source: "", updated: 0, published: true,
});

const schools: [string,string,string][]=[
  ["sma-3-jember","SMA Muhammadiyah 3 Jember",""],
  ["sanenrejo","Sanenrejo","tempurejo"],
  ["smp-3-rambipuji","SMP Muhammadiyah 3 Rambipuji","rambipuji"],
  ["ma-1-jember","MA Muhammadiyah 1 Jember","watukebo"],
  ["sma-2-wuluhan","SMA Muhammadiyah 02 Wuluhan","wuluhan"],
  ["smp-6-wuluhan","SMP Muhammadiyah 06 Wuluhan","wuluhan"],
  ["tanjungrejo","Tanjungrejo","wuluhan"],
  ["kepel","Kepel","wuluhan"],
  ["purwojati","Purwojati","wuluhan"],
  ["dukuh","Dukuh","wuluhan"],
  ["smp-11-dukuh","SMP Muhammadiyah 11 Dukuh","wuluhan"],
  ["gawok","Gawok","wuluhan"],
  ["smp-7-tamansari","SMP Muhammadiyah 07 Tamansari","wuluhan"],
  ["tamansari","Tamansari Wuluhan","wuluhan"],
  ["sidodadi","Sidodadi",""],
];
export const references:Unit[]=[...branches,...schools.map(([id,name,pc]):Unit=>({
  ...blank,kind:"PR",id:"pr-"+id,name:"PR IPM "+name,parent:pc?"pc-"+pc:"",
  district:pc?branches.find(b=>b.id==="pc-"+pc)!.district:id==="sma-3-jember"?"Sumbersari":"",
  updated:0,published:true,source:pc?"https://my.ipm.or.id/user/pcipm"+pc:directorySource
}))];

export function validateRelation(data:UnitData,id:string,all:Unit[]) {
  if(data.parent && !all.some(u=>u.id===data.parent && u.kind==="PC" && u.id!==id && (!data.published || u.published)))
    return "Pilih cabang induk yang tersedia dan sudah tampil untuk ranting publik.";
  if(all.some(u=>u.id!==id && u.kind===data.kind && u.name.toLowerCase()===data.name.toLowerCase() && u.district===data.district))
    return "Nama tersebut sudah ada di kecamatan ini.";
  if(all.some(u=>u.parent===id && (data.kind!=="PC" || (!data.published && u.published))))
    return "Pindahkan atau sembunyikan ranting terkait sebelum menyembunyikan cabang.";
  return "";
}

export function filterDirectory(all:Unit[],q:string,kind:string,district:string,parent:string) {
  const needle=q.trim().toLowerCase();
  return all.filter(u=>(!kind||u.kind===kind) && (!district||u.district===district) &&
    (!parent||u.parent===parent) &&
    [u.name,u.district,u.address,all.find(b=>b.id===u.parent)?.name].join(" ").toLowerCase().includes(needle));
}
