import { getUnits } from "@/db/directory";
import { Directory } from "./Directory";

export const dynamic = "force-dynamic";
export const metadata = { title:"Direktori cabang dan ranting", description:"Temukan jaringan PC dan PR IPM Kabupaten Jember berdasarkan kecamatan." };
export default async function Page() {
  const all = await getUnits();
  return <Directory units={all}/>;
}
