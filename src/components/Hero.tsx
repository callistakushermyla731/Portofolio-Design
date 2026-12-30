"use client";
import { motion, useMotionValue, useReducedMotion, useSpring, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Flower, Sparkle } from "./Decor";
import type { Profile } from "@/lib/types";
import { useRef, useState } from "react";
import Image from "next/image";
function MagneticLink({href,children,className}:{href:string;children:React.ReactNode;className:string}){
 const x=useMotionValue(0),y=useMotionValue(0),sx=useSpring(x,{stiffness:240,damping:18}),sy=useSpring(y,{stiffness:240,damping:18});
 const reduce=useReducedMotion();
 return <motion.a href={href} className={className} style={reduce?undefined:{x:sx,y:sy}} onMouseMove={e=>{
  if(reduce)return;const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left-r.width/2)*.13);y.set((e.clientY-r.top-r.height/2)*.18);
 }} onMouseLeave={()=>{x.set(0);y.set(0)}}>{children}</motion.a>
}
export function Hero({profile}:{profile:Profile}){
 const x=useMotionValue(0), y=useMotionValue(0);
 const sx=useSpring(x,{stiffness:90,damping:20}), sy=useSpring(y,{stiffness:90,damping:20});
 const reduce=useReducedMotion();
 const hero=useRef<HTMLElement>(null);
 const cursorX=useMotionValue(0),cursorY=useMotionValue(0),cursorOpacity=useMotionValue(0);
 const {scrollYProgress}=useScroll({target:hero,offset:["start start","end start"]});
 const scrollY=useTransform(scrollYProgress,[0,1],[0,38]);
 const [note,setNote]=useState(false);
 return <section ref={hero} id="home" className="hero" onMouseMove={e=>{if(reduce)return;const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left-r.width/2)*.025);y.set((e.clientY-r.top-r.height/2)*.025);cursorX.set(e.clientX-r.left+12);cursorY.set(e.clientY-r.top+12);cursorOpacity.set(1)}} onMouseLeave={()=>{x.set(0);y.set(0);cursorOpacity.set(0)}}>
  {!reduce&&<motion.div className="cursor-sparkle" style={{x:cursorX,y:cursorY,opacity:cursorOpacity}}><Sparkle/></motion.div>}
  <div className="hero-inner">
   <motion.div className="hero-copy" initial={reduce?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.55}}>
    <div className="hero-kicker"><span className="kicker-dot"/> CREATIVE PORTFOLIO <span className="kicker-line"/> VOL. 01</div>
    <p className="greeting">HEY THERE! WELCOME TO MY CREATIVE WORLD!</p>
    <h1>Hi, I’m <span>{profile.name.split(" ")[0]}!</span></h1>
    <p className="hero-profession">{profile.profession}</p>
    <p className="hero-description">{profile.intro}</p>
    <div className="hero-actions"><MagneticLink className="button primary" href="#works">Explore my works <ArrowDown size={18}/></MagneticLink><MagneticLink className="button secondary" href="#about">Get to know me <ArrowUpRight size={18}/></MagneticLink></div>
   </motion.div>
   <motion.div className="hero-art" style={reduce?undefined:{y:scrollY}}>
    <motion.div className="art-orbit" style={reduce?undefined:{x:sx,y:sy}}>
     <Sparkle className="art-sparkle s-one"/><Sparkle className="art-sparkle s-two"/>
     <div className="back-paper"/>
     <motion.figure className="polaroid" whileHover={reduce?undefined:{rotate:0,scale:1.025}}>
      <span className="tape"/><div className="portrait-wrap"><Image src={profile.photo || "/assets/a001.webp"} alt={"Portrait of "+profile.name} fill sizes="(max-width: 650px) 30vw, 340px" preload/></div>
      <figcaption>{profile.name} <span>♡</span></figcaption>
     </motion.figure>
     <motion.button className="flower-sticker" drag={!reduce} dragConstraints={{left:-28,right:28,top:-28,bottom:28}} dragSnapToOrigin aria-label="Reveal a creative note" onClick={()=>setNote(!note)}><Flower/></motion.button>
     <span className="art-label">✳ creative soul</span>
     {note&&<div className="sticker-note" role="status">A little color goes a long way!</div>}
    </motion.div>
   </motion.div>
  </div>
  <div className="hero-bottom-line"><span>✦ &nbsp; MADE WITH COLOR</span><span>SCROLL TO EXPLORE ↓</span></div>
 </section>
}
