"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Monitor } from "lucide-react";
import { Sparkle } from "./Decor";
export function Welcome(){
 const [visible,setVisible]=useState(false);
 const [progress,setProgress]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const reduce=useReducedMotion();
 useEffect(()=>{const timer=window.setTimeout(()=>{try{if(!sessionStorage.getItem("creative-world-entered"))setVisible(true)}catch{}},0);return ()=>window.clearTimeout(timer)},[]);
 useEffect(()=>{
  if(!visible)return;
  dialog.current?.showModal();
  const timer=window.setInterval(()=>setProgress(p=>Math.min(100,p+12)),110);
  return ()=>window.clearInterval(timer);
 },[visible]);
 function enter(){try{sessionStorage.setItem("creative-world-entered","1")}catch{};dialog.current?.close();setVisible(false)}
 if(!visible)return null;
 return <dialog ref={dialog} className="welcome-dialog" onCancel={enter} aria-labelledby="welcome-title">
  <div className="window-bar"><span><Monitor size={16}/> Creative World OS</span><button onClick={enter} aria-label="Close intro">×</button></div>
  <motion.div className="welcome-body" initial={reduce?false:{opacity:0,y:8}} animate={{opacity:1,y:0}}>
   <Sparkle className="welcome-star"/><p className="eyebrow">SYSTEM READY</p>
   <h2 id="welcome-title">Welcome to my<br/>creative world</h2>
   <div className="progress-track"><span style={{width:progress+"%"}}/></div>
   <div className="welcome-actions"><button className="button primary" onClick={enter}>Enter my world <ArrowRight size={17}/></button><button className="text-button" onClick={enter}>Skip intro</button></div>
  </motion.div>
 </dialog>
}
