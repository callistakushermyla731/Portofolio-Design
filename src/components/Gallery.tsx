"use client";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import { categories, type Project } from "@/lib/types";
import { Sparkle } from "./Decor";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { collections } from "@/lib/collections";
export function Gallery({projects}:{projects:Project[]}){
 const params=useSearchParams();
 const collection=collections.find(c=>c.id===params.get("collection"));
 const [category,setCategory]=useState("All Projects"), [search,setSearch]=useState(""), [limit,setLimit]=useState(6);
 const reduce=useReducedMotion();
 const filtered=useMemo(()=>projects.filter(p=>p.published&&(!collection||collection.match(p))&&(category==="All Projects"||p.category===category)&&[p.title,p.organization,p.category,p.source].join(" ").toLowerCase().includes(search.toLowerCase().trim())),[projects,category,search,collection]);
 const featured=projects.filter(p=>p.featured&&p.published).slice(0,4);
 const ordered=category==="All Projects"&&!search.trim()&&!collection?[...featured,...filtered.filter(p=>!featured.some(f=>f.id===p.id))]:filtered;
 function changeCategory(c:string){setCategory(c);setLimit(6)}
 return <section id="works" className="works section-pad">
  <div className="section-heading"><div><p className="section-tag"><span>✦</span> THE PROJECT ARCHIVE</p><h2>My Works<span className="heading-dot">.</span></h2></div><p>A collection of visual experiments, event designs and creative collaborations.</p></div>
  {!collection&&featured.length>0&&<div className="featured-grid" aria-label="Featured projects">{featured.map(p=><a className="featured-card" key={p.id} href={"/projects/"+p.slug}>
   <div>{p.media[0]?.kind==="video"?<video src={p.media[0].src} poster={p.media[0].poster} preload="metadata" muted playsInline/>:p.media[0]?<Image src={p.media[0].src} alt={p.media[0].alt} fill sizes="(max-width: 650px) 70vw, 25vw"/>:<span>Artwork coming soon</span>}</div>
   <span className="featured-caption"><strong>{p.title}</strong><ArrowUpRight size={17}/></span>
  </a>)}</div>}
  <h3 className="archive-heading">{collection?collection.label:"Browse the archive"}</h3>
  <nav className="collection-list" aria-label="Work collections">
   <Link className={!collection?"filter active":"filter"} href="/#works" onClick={()=>{setCategory("All Projects");setSearch("");setLimit(6)}}>All collections</Link>
   {collections.map(c=><Link key={c.id} className={collection?.id===c.id?"filter active":"filter"} href={"/?collection="+c.id+"#works"} onClick={()=>{setCategory("All Projects");setSearch("");setLimit(6)}}>{c.label}</Link>)}
  </nav>
  <div className="gallery-controls">
   <label className="search-box"><Search size={19}/><input value={search} onChange={e=>{setSearch(e.target.value);setLimit(6)}} placeholder="Search projects..." aria-label="Search projects"/>{search&&<button onClick={()=>setSearch("")} aria-label="Clear search"><X size={16}/></button>}</label>
   <div className="filter-list" aria-label="Filter projects">{["All Projects",...categories].map(c=><button key={c} className={category===c?"filter active":"filter"} aria-pressed={category===c} onClick={()=>changeCategory(c)}>{c}</button>)}</div>
  </div>
  {ordered.length===0?<div className="empty"><Sparkle/><h3>No matching projects</h3><p>Try a different search or category.</p><button className="button secondary" onClick={()=>{setSearch("");changeCategory("All Projects")}}>Clear filters</button></div>:
  <div className="project-grid">{ordered.slice(0,limit).map((p,i)=><motion.article key={p.id} className={"project-card card-"+(i%6)} initial={reduce?false:{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.08}} transition={{duration:.35}}>
   <a href={"/projects/"+p.slug}>
    <div className="card-image">{p.media[0]?.kind==="video"?<video src={p.media[0].src} poster={p.media[0].poster} preload="metadata" muted playsInline/>:p.media[0]?<Image src={p.media[0].src} alt={p.media[0].alt} fill sizes="(max-width: 650px) 90vw, (max-width: 850px) 45vw, 30vw"/>:<span className="image-placeholder">Artwork coming soon</span>}
    {p.featured&&<span className="featured-sticker">✦ Featured</span>}</div>
    <div className="card-info"><span>{p.category}</span><h3>{p.title}</h3><span className="card-arrow"><ArrowUpRight size={19}/></span></div>
   </a>
  </motion.article>)}</div>}
  {limit<ordered.length&&<div className="load-more"><button className="button primary" onClick={()=>setLimit(n=>n+6)}>View more works <span>↓</span></button><small>Showing {Math.min(limit,ordered.length)} of {ordered.length} projects</small></div>}
 </section>
}
