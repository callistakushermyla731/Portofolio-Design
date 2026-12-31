"use client";
import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";
import { WorkCard } from "./WorkCard";
import { ScrollRail } from "./ScrollRail";

export function WorksPreview({ projects }: { projects: Project[] }) {
  const { t } = useLang();
  const ordered = useMemo(() => {
    const picks = projects.filter(project => project.featured);
    const rest = projects.filter(project => !project.featured);
    return [...picks, ...rest];
  }, [projects]);

  return (
    <section id="works" className="works works-preview section-pad">
      <div className="works-blob works-blob-a" aria-hidden="true" data-parallax="0.08"/>
      <div className="works-blob works-blob-b" aria-hidden="true" data-parallax="-0.07"/>
      <div className="works-heading-row">
        <Reveal variant="left">
          <p className="section-tag">✦ {t("works.tag")}</p>
          <h2 className="section-title">{t("works.title")}<span className="heading-dot">.</span></h2>
        </Reveal>
        <Reveal variant="right" delay={0.08} className="preview-side">
          <p className="section-copy works-intro">{t("works.previewCopy")}</p>
          <Link href="/works" className="button primary preview-cta">
            {t("works.seeAll")} <span className="button-count">{projects.length}</span> <ArrowUpRight size={17}/>
          </Link>
        </Reveal>
      </div>

      {ordered.length > 0 ? (
        <Reveal variant="up" delay={0.05}>
          <ScrollRail label={t("works.title")}>
            {ordered.map(project => (
              <div className="rail-cell" key={project.id}>
                <WorkCard project={project}/>
              </div>
            ))}
          </ScrollRail>
        </Reveal>
      ) : (
        <div className="works-empty">
          <h3>{t("works.emptyTitle")}</h3>
          <p>{t("works.emptyCopy")}</p>
          <Link className="button primary" href="/works">{t("works.showAll")} <ArrowUpRight size={17}/></Link>
        </div>
      )}
    </section>
  );
}
