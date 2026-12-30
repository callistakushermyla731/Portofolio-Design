"use client";
import { useRef, useState } from "react";
import { X, Award } from "lucide-react";

export type Certificate = { id: string; title: string; image: string; issuer?: string; date?: string };

export function CertificateGallery({certificates}:{certificates:Certificate[]}) {
  const [selected,setSelected] = useState<Certificate|null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  function open(c:Certificate) {
    setSelected(c);
    dialog.current?.showModal();
  }
  return <>
    {certificates.length === 0 ? <div className="certificate-empty"><Award size={28}/><h2>No certificates yet</h2><p>Certificates will appear here when they are added to the archive.</p></div> :
      <div className="certificate-grid">{certificates.map(c=><button key={c.id} className="certificate-card" onClick={()=>open(c)} aria-label={"Preview "+c.title}>
        <span className="certificate-preview"><img src={c.image} alt="" loading="lazy"/></span>
        <span className="certificate-info"><strong>{c.title}</strong>{c.issuer&&<small>{c.issuer}</small>}{c.date&&<small>{c.date}</small>}</span>
      </button>)}</div>}
    <dialog ref={dialog} className="certificate-dialog" aria-label={selected?.title || "Certificate preview"} onClose={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
      {selected&&<div className="certificate-dialog-content">
        <button className="certificate-close" onClick={()=>dialog.current?.close()} aria-label="Close preview"><X size={20}/></button>
        <h2>{selected.title}</h2><img src={selected.image} alt={selected.title}/>
      </div>}
    </dialog>
  </>;
}
