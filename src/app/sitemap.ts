import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=(process.env.NEXT_PUBLIC_SITE_URL||"http://localhost:3000").replace(/\/$/,"");
 return [
  {url:base},
  {url:base+"/works"},
  {url:base+"/certificates"},
  ...(await getProjects()).filter(p=>p.published).map(p=>({url:base+"/works/"+p.slug})),
 ];
}
