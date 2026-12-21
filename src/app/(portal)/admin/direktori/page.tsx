import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getUnits } from "@/db/directory";
import { Manager } from "./Manager";

export const metadata={title:"Kelola direktori"};
export default async function Page(){
  const user=await getCurrentUser();
  if(user?.role!=="ADMIN") redirect("/dashboard");
  return <Manager initial={await getUnits(true)}/>;
}
