"use client";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Mail, MessageCircle, Palette, Pencil, Monitor } from "lucide-react";
import type { Profile, Project } from "@/lib/types";
import { Flower, Sparkle } from "./Decor";
import Link from "next/link";
function Reveal({children}:{children:React.ReactNode}){
 const reduce=useReducedMotion();
 return <motion.div initial={reduce?false:{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.45}}>{children}</motion.div>
}
export function About({profile}:{profile:Profile}){
 return <section id="about" className="about section-pad"><Reveal><div className="about-layout">
  <div className="about-picture"><img src={profile.photo||"/assets/a001.webp"} alt="Callista Kushermyla portrait" loading="lazy"/><span className="tape"/><Flower className="about-flower"/></div>
  <div><p className="section-tag">✦ PERSONAL SCRAPBOOK</p><h2>About Me<span className="heading-dot">.</span></h2><p className="section-copy">{profile.about}</p>
   <div className="sticky-note"><span>✎ A little about me</span><strong>{profile.name}</strong><p>{profile.education}</p></div>
   <div className="interest-tags">{profile.interests.map(s=><span key={s}>{s}</span>)}</div>
  </div>
 </div></Reveal></section>
}
export function Journey({profile,projects}:{profile:Profile;projects:Project[]}){
 return <section id="journey" className="journey section-pad"><Reveal><p className="section-tag">✦ ORGANIZATIONS & EVENTS</p><h2>My Creative Journey<span className="heading-dot">.</span></h2>
  <div className="timeline">{profile.experiences.map((e,i)=>{
   const related=projects.find(p=>e.projectSlugs?.includes(p.slug));
   return <article className="journey-card" key={e.name+"-"+i}><span className="year-tag">{e.year}</span><h3>{e.name}</h3><strong>{e.role}</strong><p>{e.description}</p>
    {e.documentation?.length? <div className="journey-images">{e.documentation.map((src,j)=><img key={src} src={src} alt={e.name+" documentation "+(j+1)} loading="lazy"/>)}</div>:null}
    {related&&<a href={"/projects/"+related.slug}>View related work <ArrowUpRight size={16}/></a>}</article>
  })}</div>
 </Reveal></section>
}
export function Toolkit({profile}:{profile:Profile}){
 return <section id="toolkit" className="toolkit section-pad"><Reveal><p className="section-tag">✦ IN THE STUDIO</p><h2>Creative Toolkit<span className="heading-dot">.</span></h2>
  <div className="tool-grid">{profile.skills.map((s,i)=><span className="skill-chip" key={s}>{i%3===0?<Palette size={19}/>:i%3===1?<Pencil size={19}/>:<Monitor size={19}/>} {s}</span>)}</div>
  <h3>Tools I use</h3><div className="interest-tags">{profile.tools.map(t=><span key={t}>{t}</span>)}</div>
 </Reveal></section>
}
function Instagram(){return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>}
function Linkedin(){return <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4v12H4zM6 3a2.3 2.3 0 1 0 0 4.6A2.3 2.3 0 0 0 6 3zm5 6h4v1.7c.7-1.2 2-2 3.6-2 3 0 4.4 1.9 4.4 5.4V21h-4v-6.2c0-1.6-.4-2.6-1.8-2.6-1.5 0-2.2 1-2.2 2.6V21h-4z"/></svg>}
function TikTok(){return <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 2h3c.4 3 2 4.7 5 5v3a9 9 0 0 1-5-1.6V16a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3z"/></svg>}
const socialIcons={instagram:Instagram,linkedin:Linkedin,tiktok:TikTok,whatsapp:MessageCircle,email:Mail};
function safeUrl(url:string){return /^https:\/\//i.test(url)?url:"#contact"}
function contactLabel(key:string,value:string){
 if(key==="email")return value;
 try{const u=new URL(value);return key==="whatsapp"?u.pathname.slice(1):u.pathname.replace(/^\//,"").replace(/\/$/,"")}catch{return key}
}
export function Contact({profile}:{profile:Profile}){
 return <section id="contact" className="contact section-pad"><Reveal><div className="contact-window">
  <div className="window-bar"><span><Mail size={16}/> New message</span><span>✦</span></div>
  <div className="contact-body"><p className="section-tag">✦ GET IN TOUCH</p><h2>Let’s create something amazing together!</h2>
   <a className="button primary" href={"mailto:"+profile.socials.email}><Mail size={18}/> Email me</a>
   <div className="social-links">{(Object.keys(socialIcons) as (keyof typeof socialIcons)[]).map(key=>{
    const Icon=socialIcons[key], value=profile.socials[key]; if(!value)return null;
    return <a key={key} href={key==="email"?"mailto:"+value:safeUrl(value)} target={key==="email"?undefined:"_blank"} rel="noopener noreferrer"><Icon/><span>{key} · {contactLabel(key,value)}</span><ArrowUpRight size={14}/></a>
   })}</div>
  </div>
 </div></Reveal></section>
}
export function Marquee(){return <div className="marquee" aria-label="Design, create, explore, inspire, repeat"><div aria-hidden="true">{Array.from({length:6},(_,i)=><span key={i}>DESIGN <Sparkle/> CREATE <Sparkle/> EXPLORE <Sparkle/> INSPIRE <Sparkle/> REPEAT <Sparkle/></span>)}</div></div>}
export function Footer({profile}:{profile:Profile}){
 return <footer><span>© {profile.name} · Creative World</span><div className="footer-links">
  {(Object.keys(socialIcons) as (keyof typeof socialIcons)[]).map(key=>{
   const value=profile.socials[key]; if(!value)return null;
   return <a key={key} href={key==="email"?"mailto:"+value:safeUrl(value)} target={key==="email"?undefined:"_blank"} rel="noopener noreferrer">{key}</a>
  })}
  <Link href="/studio">Studio</Link><a href="#home">Back to top ↑</a>
 </div></footer>
}
export function Spotlights({projects}:{projects:Project[]}){
 const independent=projects.filter(p=>p.source==="Personal Commission"||p.source==="Independent Design");
 const event=projects.find(p=>p.slug==="ben-carnival");
 return <>
  {independent.length>0&&<section className="independent section-pad">
   <p className="section-tag">✦ BRIEF-BASED EXPLORATIONS</p><h2>Independent Projects<span className="heading-dot">.</span></h2>
   <p className="section-copy">Design explorations created in response to personal requests and visual briefs.</p>
   <div className="independent-grid">{independent.map(p=><Link href={"/projects/"+p.slug} key={p.id}>
    {p.media[0]&&<img src={p.media[0].src} alt={p.media[0].alt} loading="lazy"/>}<strong>{p.title} ↗</strong>
   </Link>)}</div>
  </section>}
  {event&&<section className="event-spotlight section-pad">
   <div><p className="section-tag">✦ EVENT DESIGN SPOTLIGHT</p><h2>BEN Carnival<span className="heading-dot">.</span></h2>
    <p className="section-copy">Digital banner design for BEN Carnival SMAN 3 Blitar.</p>
    <Link className="button primary" href={"/projects/"+event.slug}>View project <ArrowUpRight size={18}/></Link>
   </div>
   {event.media[0]&&<img src={event.media[0].src} alt={event.media[0].alt} loading="lazy"/>}
  </section>}
 </>
}
