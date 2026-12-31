"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Certificate, Profile } from "@/lib/types";
import { useLang } from "@/lib/i18n";
import { Navigation } from "./Navigation";
import { CertificateGallery } from "./CertificateGallery";
import { Sparkle } from "./Decor";

export function CertificatesView({ certificates }: { profile: Profile; certificates: Certificate[] }) {
  const { t } = useLang();
  const count = certificates.length;
  return (
    <>
      <Navigation detail/>
      <main id="main" className="certificates-page">
        <div className="cert-rays" aria-hidden="true" data-parallax="-0.05"/>
        <div className="cert-dots" aria-hidden="true"/>
        <Sparkle className="cert-deco cert-deco-a"/>
        <Sparkle className="cert-deco cert-deco-b"/>
        <span className="cert-ghost" aria-hidden="true" data-parallax="0.14">PROUD</span>
        <div className="cert-inner">
          <Link className="back-link" href="/"><ArrowLeft size={18}/> {t("works.backHome")}</Link>
          <header className="cert-head">
            <div>
              <p className="section-tag">✦ {t("certs.tag")}</p>
              <h1>{t("certs.title")}<span className="heading-dot">.</span></h1>
            </div>
            <div className="cert-head-side">
              <p>{t("certs.pageCopy")}</p>
              <span className="cert-count-badge"><Sparkle/>{t(count === 1 ? "certs.countOne" : "certs.countMany", { n: count })}</span>
            </div>
          </header>
          <div className="certs-archive">
            <CertificateGallery certificates={certificates}/>
          </div>
        </div>
      </main>
    </>
  );
}
