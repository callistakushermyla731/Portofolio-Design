"use client";
import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";
import { WorkCard } from "./WorkCard";

export function WorksPreview({ projects }: { projects: Project[] }) {
  const { t } = useLang();
  const preview = useMemo(() => {
    const picks = projects.filter(project => project.featured);
    const rest = projects.filter(project => !project.featured);
    return [...picks, ...rest].slice(0, 6);
  }, [projects]);

  return (
    <section id="works" className="works works-preview section-pad">
      <div className="works-blob works-blob-a" aria-hidden="true"/>
      <div className="works-blob works-blob-b" aria-hidden="true"/>
      <div className="works-heading-row">
        <Reveal variant="left">
          <p className="section-tag">✦ {t("works.tag")}</p>
          <h2 className="section-title">{t("works.title")}<span className="heading-dot">.</span></h2>
        </Reveal>
        <Reveal variant="right" delay={0.08}>
          <p className="section-copy works-intro">{t("works.previewCopy")}</p>
        </Reveal>
      </div>

      {preview.length > 0 ? (
        <>
          <div className="works-grid">
            {preview.map((project, index) => (
              <Reveal key={project.id} variant="up" delay={Math.min(index, 3) * 0.05} className="project-cell">
                <WorkCard project={project}/>
              </Reveal>
            ))}
          </div>
          <div className="works-more">
            <Link href="/works" className="button primary">
              {t("works.seeAll")} <span className="button-count">{projects.length}</span> <ArrowUpRight size={17}/>
            </Link>
            <p className="hand-note">{t("works.moreNote")}</p>
          </div>
        </>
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
