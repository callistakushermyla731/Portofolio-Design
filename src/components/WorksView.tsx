"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Profile, Project } from "@/lib/types";
import { useLang } from "@/lib/i18n";
import { Navigation } from "./Navigation";
import { WorksGallery } from "./WorksGallery";
import { Footer } from "./Sections";
import { Sparkle } from "./Decor";

export function WorksView({ profile, projects }: { profile: Profile; projects: Project[] }) {
  const { t } = useLang();
  const count = projects.length;
  return (
    <>
      <Navigation detail/>
      <main id="main" className="works-page">
        <div className="works-blob works-blob-a" aria-hidden="true"/>
        <div className="works-blob works-blob-b" aria-hidden="true"/>
        <div className="cert-inner">
          <Link className="back-link" href="/"><ArrowLeft size={18}/> {t("works.backHome")}</Link>
          <header className="cert-head">
            <div>
              <p className="section-tag">✦ {t("works.tag")}</p>
              <h1>{t("works.title")}<span className="heading-dot">.</span></h1>
            </div>
            <div className="cert-head-side">
              <p>{t("works.pageCopy")}</p>
              <span className="cert-count-badge"><Sparkle/>{t(count === 1 ? "works.countOne" : "works.countMany", { n: count })}</span>
            </div>
          </header>
          <WorksGallery projects={projects}/>
        </div>
      </main>
      <Footer profile={profile} detail/>
    </>
  );
}
