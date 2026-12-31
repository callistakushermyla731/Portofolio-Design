"use client";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Certificate } from "@/lib/types";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";
import { Sparkle } from "./Decor";
import { CertEmptyArt } from "./CertEmptyArt";
import { ScrollRail } from "./ScrollRail";

export function CertificatesPreview({ certificates }: { certificates: Certificate[] }) {
  const { t } = useLang();
  const countLabel = t(certificates.length === 1 ? "certs.countOne" : "certs.countMany", { n: certificates.length });

  return (
    <section id="certificates" className="cert-preview section-pad">
      <div className="cert-rays" aria-hidden="true"/>
      <div className="cert-dots" aria-hidden="true"/>
      <Sparkle className="cert-deco cert-deco-a"/>
      <Sparkle className="cert-deco cert-deco-b"/>
      <span className="cert-ghost" aria-hidden="true" data-parallax="0.14">PROUD</span>
      <div className="cert-inner">
        <div className="works-heading-row">
          <Reveal variant="left">
            <p className="section-tag">✦ {t("certs.tag")}</p>
            <h2 className="section-title">{t("certs.title")}<span className="heading-dot">.</span></h2>
          </Reveal>
          <Reveal variant="right" delay={0.08} className="preview-side">
            <p className="section-copy works-intro">{certificates.length > 0 ? t("certs.previewCopy") : countLabel}</p>
            {certificates.length > 0 && (
              <Link href="/certificates" className="button primary preview-cta">
                {t("certs.seeAll")} <span className="button-count">{certificates.length}</span> <ArrowUpRight size={17}/>
              </Link>
            )}
          </Reveal>
        </div>

        {certificates.length > 0 ? (
          <Reveal variant="up" delay={0.05}>
            <ScrollRail label={t("certs.title")}>
              {certificates.map((certificate, index) => (
                <div className="rail-cell" key={certificate.id}>
                  <Link href="/certificates" className={"cert-tilt cert-card cert-tint-" + (index % 4)} aria-label={t("certs.openAria", { title: certificate.title })}>
                    <span className="cert-tape" aria-hidden="true"/>
                    <span className="cert-num">{String(index + 1).padStart(2, "0")}</span>
                    <span className="cert-image">
                      <img src={certificate.image} alt={certificate.title} loading="lazy" decoding="async"/>
                    </span>
                    <span className="cert-info">
                      <strong>{certificate.title}</strong>
                      <span>{[certificate.issuer, certificate.date].filter(Boolean).join(" · ") || t("certs.fallback")}</span>
                    </span>
                    <span className="cert-zoom">{t("certs.seeAll")} <ArrowUpRight size={15}/></span>
                  </Link>
                </div>
              ))}
            </ScrollRail>
          </Reveal>
        ) : (
          <Reveal variant="up">
            <div className="cert-preview-empty">
              <CertEmptyArt/>
              <p className="section-tag">✦ {t("certs.emptyTag")}</p>
              <h3>{t("certs.previewEmptyTitle")}</h3>
              <p>{t("certs.previewEmptyCopy")}</p>
              <div className="certs-empty-actions">
                <Link className="button primary" href="/certificates">{t("certs.openPreview")} <ArrowUpRight size={17}/></Link>
                <Link className="button secondary" href="/works">{t("certs.exploreWorks")} <Sparkles size={16}/></Link>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
