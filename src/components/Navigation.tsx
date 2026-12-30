"use client";
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { BrandMark } from "./Decor";
const links=[["Home","home"],["About Me","about"],["Journey","journey"],["Works","works"],["Toolkit","toolkit"]];
export function Navigation({detail=false}:{detail?:boolean}){
 const [open,setOpen]=useState(false);
 const href=(id:string)=>(detail?"/":"")+"#"+id;
 return <header className="site-header"><div className="nav-inner">
   <a className="brand" href={href("home")} onClick={()=>setOpen(false)}><BrandMark/><span>{"Callista's Archive World"}</span></a>
   <nav className={open?"nav-links open":"nav-links"} aria-label="Main navigation">
    {links.map(([label,id])=><a key={id} href={href(id)} onClick={()=>setOpen(false)}>{label}</a>)}
    <a className="mobile-contact" href={href("contact")} onClick={()=>setOpen(false)}>Let&apos;s Talk!</a>
   </nav>
   <a className="nav-contact" href={href("contact")}>Let&apos;s Talk! <ArrowUpRight size={17}/></a>
   <button className="menu-toggle" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 </div></header>
}
