import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { getProjects } from "@/lib/content";
import Link from "next/link";
export const dynamic="force-dynamic";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params; const p=(await getProjects()).find(p=>p.slug===slug&&p.published);
 return p?{title:p.title,description:p.description||p.category+" by Callista Kushermyla",openGraph:{title:p.title,description:p.description||p.category}}:{title:"Project not found"};
}
export default async function ProjectPage({params}:Props){
 const {slug}=await params; const p=(await getProjects()).find(p=>p.slug===slug&&p.published); if(!p)notFound();
 return <><Navigation detail/><main className="detail section-pad">
  <Link className="back-link" href="/#works"><ArrowLeft size={18}/> Back to works</Link>
  <p className="section-tag">✦ {p.category}</p><h1>{p.title}</h1>
  <div className="detail-meta">{[["Source",p.source],["Organization",p.organization],["Year",p.year],["Role",p.role],["Tools",p.tools?.join(", ")]].map(([label,value])=>value?<div key={label}><small>{label}</small><strong>{value}</strong></div>:null)}</div>
  <div className="detail-gallery">{p.media.map((m,i)=><figure key={m.src+"-"+i}>{m.kind==="video"?<video controls playsInline preload="metadata" src={m.src} aria-label={m.alt}/>:<img src={m.src} alt={m.alt} loading={i?"lazy":"eager"}/>}<figcaption>{m.alt}</figcaption></figure>)}</div>
  <div className="detail-notes">{[["Project description",p.description],["Design objective",p.objective],["Design process",p.process],["Final result",p.result]].map(([label,value])=><section key={label}><h2>{label}</h2><p>{value||"Details to be added."}</p></section>)}</div>
 </main></>
}
