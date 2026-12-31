"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { Certificate } from "@/lib/types";
import { Sparkle } from "./Decor";
import { TiltCard } from "./TiltCard";

export function CertificateGallery({ certificates }: { certificates: Certificate[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = useCallback((next: number) => {
    setIndex(next);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  const step = useCallback((direction: number) => {
    setIndex(current => {
      if (current === null || certificates.length === 0) return current;
      return (current + direction + certificates.length) % certificates.length;
    });
  }, [certificates.length]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  if (certificates.length === 0) {
    return (
      <div className="certs-empty">
        <span className="certs-empty-star certs-empty-star-a" aria-hidden="true"><Sparkle/></span>
        <span className="certs-empty-star certs-empty-star-b" aria-hidden="true"><Sparkle/></span>
        <div className="certs-empty-art" aria-hidden="true">
          <svg viewBox="0 0 180 170" fill="none">
            <rect x="24" y="18" width="132" height="100" rx="10" fill="#fffdf7" stroke="#241a3a" strokeWidth="3.5"/>
            <rect x="40" y="34" width="100" height="68" rx="5" stroke="#241a3a" strokeWidth="3" strokeDasharray="6 7"/>
            <circle cx="90" cy="112" r="30" fill="#ffe45c" stroke="#241a3a" strokeWidth="3.5"/>
            <circle cx="90" cy="112" r="17" fill="#ff73b3" stroke="#241a3a" strokeWidth="3"/>
            <path d="m90 103 2.8 5.8 6.4.8-4.7 4.4 1.2 6.3-5.7-3.1-5.7 3.1 1.2-6.3-4.7-4.4 6.4-.8Z" fill="#fffdf7" stroke="#241a3a" strokeWidth="2.2" strokeLinejoin="round"/>
            <path d="m72 136-8 26 26-12 26 12-8-26" fill="#ff73b3" stroke="#241a3a" strokeWidth="3.5" strokeLinejoin="round"/>
            <path d="M48 54h34M48 66h24M114 54h18" stroke="#241a3a" strokeWidth="3.5" strokeLinecap="round"/>
          </svg>
        </div>
        <p className="section-tag">✦ WORK IN PROGRESS</p>
        <h2>The certificate shelf is<br/>warming up<span className="heading-dot">.</span></h2>
        <p className="certs-empty-copy">New milestones will be framed here soon. In the meantime, there are plenty of colorful projects waiting in the archive.</p>
        <div className="certs-empty-actions">
          <Link className="button primary" href="/#works">Explore the works <ArrowUpRight size={18}/></Link>
          <Link className="button secondary" href="/#about">Back to about <ArrowLeft size={17}/></Link>
        </div>
      </div>
    );
  }

  const active = index === null ? null : certificates[index];

  return (
    <>
      <div className="certs-grid">
        {certificates.map((certificate, i) => (
          <motion.div
            key={certificate.id}
            initial={reduce ? false : { opacity: 0, y: 34, rotate: i % 2 ? 2.4 : -2.4, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.08 + i * 0.075, ease: [0.22, 1, 0.36, 1] }}
            className="cert-cell"
          >
            <TiltCard className={"cert-tilt cert-tint-" + (i % 4)} max={6}>
              <button type="button" className="cert-card" onClick={() => open(i)} aria-label={`Perbesar sertifikat ${certificate.title}`}>
                <span className="cert-tape" aria-hidden="true"/>
                <span className="cert-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="cert-image">
                  <img src={certificate.image} alt={certificate.title} loading="lazy" decoding="async"/>
                </span>
                <span className="cert-info">
                  <strong>{certificate.title}</strong>
                  <span>{[certificate.issuer, certificate.date].filter(Boolean).join(" · ") || "Certificate"}</span>
                </span>
                <span className="cert-zoom">Perbesar <ArrowUpRight size={15}/></span>
              </button>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      <dialog ref={dialogRef} className="cert-dialog" onClose={() => setIndex(null)} onClick={event => { if (event.target === dialogRef.current) close(); }}>
        {active && (
          <div className="cert-dialog-inner">
            <div className="cert-dialog-bar">
              <span className="cert-dialog-count">{index !== null ? String(index + 1).padStart(2, "0") : "01"} / {String(certificates.length).padStart(2, "0")}</span>
              <button type="button" className="cert-dialog-close" onClick={close} aria-label="Tutup"><X size={20}/></button>
            </div>
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.id}
                initial={reduce ? false : { opacity: 0, x: 22, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, x: -16, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="cert-dialog-figure"
              >
                <img src={active.image} alt={active.title}/>
                <figcaption>
                  <h3>{active.title}</h3>
                  <p>{[active.issuer, active.date].filter(Boolean).join(" · ")}</p>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
            {certificates.length > 1 && (
              <div className="cert-dialog-nav">
                <button type="button" onClick={() => step(-1)} aria-label="Sertifikat sebelumnya"><ArrowLeft size={18}/> Sebelumnya</button>
                <button type="button" onClick={() => step(1)} aria-label="Sertifikat berikutnya">Berikutnya <ArrowRight size={18}/></button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
