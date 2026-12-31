"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { Certificate } from "@/lib/types";
import { useLang } from "@/lib/i18n";
import { Sparkle } from "./Decor";
import { TiltCard } from "./TiltCard";
import { Reveal } from "./Reveal";
import { CertEmptyArt } from "./CertEmptyArt";

export function CertificateGallery({ certificates }: { certificates: Certificate[] }) {
  const { t } = useLang();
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
        <CertEmptyArt/>
        <p className="section-tag">✦ {t("certs.emptyTag")}</p>
        <h2>{t("certs.emptyTitle")}<span className="heading-dot">.</span></h2>
        <p className="certs-empty-copy">{t("certs.emptyCopy")}</p>
        <div className="certs-empty-actions">
          <Link className="button primary" href="/works">{t("certs.exploreWorks")} <ArrowUpRight size={18}/></Link>
          <Link className="button secondary" href="/#about"><ArrowLeft size={17}/> {t("certs.backAbout")}</Link>
        </div>
      </div>
    );
  }

  const active = index === null ? null : certificates[index];

  return (
    <>
      <div className="certs-grid">
        {certificates.map((certificate, i) => (
          <Reveal key={certificate.id} variant="up" delay={Math.min(i, 3) * 0.06} className="cert-cell">
            <TiltCard className={"cert-tilt cert-tint-" + (i % 4)}>
              <button type="button" className="cert-card" onClick={() => open(i)} aria-label={t("certs.openAria", { title: certificate.title })}>
                <span className="cert-tape" aria-hidden="true"/>
                <span className="cert-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="cert-image">
                  <img src={certificate.image} alt={certificate.title} loading="lazy" decoding="async"/>
                </span>
                <span className="cert-info">
                  <strong>{certificate.title}</strong>
                  <span>{[certificate.issuer, certificate.date].filter(Boolean).join(" · ") || t("certs.fallback")}</span>
                </span>
                <span className="cert-zoom">{t("certs.zoom")} <ArrowUpRight size={15}/></span>
              </button>
            </TiltCard>
          </Reveal>
        ))}
      </div>

      <dialog ref={dialogRef} className="cert-dialog" onClose={() => setIndex(null)} onClick={event => { if (event.target === dialogRef.current) close(); }}>
        {active && (
          <div className="cert-dialog-inner">
            <div className="cert-dialog-bar">
              <span className="cert-dialog-count">{index !== null ? String(index + 1).padStart(2, "0") : "01"} / {String(certificates.length).padStart(2, "0")}</span>
              <button type="button" className="cert-dialog-close" onClick={close} aria-label={t("certs.close")}><X size={20}/></button>
            </div>
            <figure key={active.id} className="cert-dialog-figure">
              <img src={active.image} alt={active.title}/>
              <figcaption>
                <h3>{active.title}</h3>
                <p>{[active.issuer, active.date].filter(Boolean).join(" · ")}</p>
              </figcaption>
            </figure>
            {certificates.length > 1 && (
              <div className="cert-dialog-nav">
                <button type="button" onClick={() => step(-1)} aria-label={t("certs.prev")}><ArrowLeft size={18}/> {t("certs.prev")}</button>
                <button type="button" onClick={() => step(1)} aria-label={t("certs.next")}>{t("certs.next")} <ArrowRight size={18}/></button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
