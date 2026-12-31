"use client";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Butterfly, Sparkle } from "@/components/Decor";
import { useLang } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useLang();
  return (
    <main id="main" className="notfound-page">
      <div className="notfound-rays" aria-hidden="true"/>
      <Sparkle className="notfound-spark notfound-spark-a"/>
      <Sparkle className="notfound-spark notfound-spark-b"/>
      <div className="notfound-inner">
        <span className="notfound-butterfly" aria-hidden="true"><Butterfly/></span>
        <p className="section-tag">✦ {t("nf.tag")}</p>
        <h1>{t("nf.title1")}<br/>{t("nf.title2")}<span className="heading-dot">.</span></h1>
        <p className="notfound-copy">{t("nf.copy")}</p>
        <div className="notfound-actions">
          <Link className="button primary" href="/">{t("nf.home")} <ArrowUpRight size={18}/></Link>
          <Link className="button secondary" href="/works"><ArrowLeft size={17}/> {t("nf.works")}</Link>
        </div>
        <span className="notfound-404" aria-hidden="true">4<span>✦</span>4</span>
      </div>
    </main>
  );
}
