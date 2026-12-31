"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { Media, Project } from "@/lib/types";
import { categoryTone } from "@/lib/theme";
import { useLang, type TKey } from "@/lib/i18n";
import { Sparkle, Squiggle } from "./Decor";
import { Reveal } from "./Reveal";

function MediaFigure({ media, title, index, featured = false }: { media: Media; title: string; index: number; featured?: boolean }) {
  return (
    <figure className={"detail-figure" + (featured ? " detail-figure-hero" : " detail-figure-side")}>
      <span className="tape detail-tape" aria-hidden="true"/>
      <div className="detail-media-clip">
        {media.kind === "video" ? (
          <video controls playsInline preload="metadata" poster={media.poster} src={media.src} aria-label={media.alt || title}/>
        ) : (
          <img src={media.src} alt={media.alt || title} loading={index === 0 ? "eager" : "lazy"} decoding="async"/>
        )}
      </div>
      {media.alt && (
        <figcaption><Sparkle/>{media.alt}</figcaption>
      )}
    </figure>
  );
}

function NavCard({ project, direction }: { project: Project | null; direction: "prev" | "next" }) {
  const { t } = useLang();
  if (!project) {
    return (
      <Link href="/works" className="detail-nav-card detail-nav-empty">
        <span className="detail-nav-label">{direction === "prev" ? t("detail.startShelf") : t("detail.endShelf")}</span>
        <strong>{t("detail.backAll")}</strong>
        <span className="detail-nav-arrow"><ArrowUpRight size={20}/></span>
      </Link>
    );
  }
  const media = project.media[0];
  return (
    <Link href={`/works/${project.slug}`} className={"detail-nav-card detail-nav-" + direction}>
      <span className="detail-nav-thumb" aria-hidden="true">
        {media && (media.kind === "video"
          ? <video src={media.src} muted loop playsInline preload="metadata"/>
          : <img src={media.src} alt="" loading="lazy"/>)}
      </span>
      <span className="detail-nav-text">
        <span className="detail-nav-label">{direction === "prev" ? t("detail.prev") : t("detail.next")}</span>
        <strong>{project.title}</strong>
        <span className="detail-nav-cat">{project.category}</span>
      </span>
      <span className="detail-nav-arrow">{direction === "prev" ? <ArrowLeft size={20}/> : <ArrowRight size={20}/>}</span>
    </Link>
  );
}

export function ProjectDetail({ project, prev, next }: { project: Project; prev: Project | null; next: Project | null }) {
  const { t } = useLang();
  const tone = categoryTone(project.category);
  const [hero, ...rest] = project.media;
  const metaRows: [TKey, string | undefined][] = [
    ["detail.source", project.source],
    ["detail.org", project.organization],
    ["detail.year", project.year],
    ["detail.role", project.role],
    ["detail.tools", project.tools?.join(", ")],
  ];
  const meta = metaRows
    .filter((row): row is [TKey, string] => Boolean(row[1]))
    .map(([key, value]) => [t(key), value] as [string, string]);
  const description = project.description || project.objective || "";

  return (
    <div className={"detail-page tone-" + tone}>
      <div className="detail-pattern" aria-hidden="true"/>
      <span className="detail-ghost" aria-hidden="true" data-parallax="0.14">{project.category.split(" ")[0]}</span>
      <div className="detail-inner">
        <Link className="back-link" href="/works"><ArrowLeft size={18}/> {t("detail.back")}</Link>

        <header className="detail-head">
          <div className="detail-head-top">
            <span className="detail-cat-pill">{project.category}</span>
            {project.featured && <span className="detail-feat"><Sparkles size={14}/> {t("detail.featured")}</span>}
          </div>
          <h1>{project.title}</h1>
          <div className="detail-underline" aria-hidden="true">
            <Squiggle/>
          </div>
          {meta.length > 0 && (
            <dl className="detail-meta">
              {meta.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          )}
        </header>

        {hero && (
          <section className="detail-hero">
            <Reveal variant="up">
              <MediaFigure media={hero} title={project.title} index={0} featured/>
            </Reveal>
            <span className="detail-sticker" aria-hidden="true">{t("detail.madeWithCare")}</span>
          </section>
        )}

        {rest.length > 0 && (
          <section className="detail-gallery" aria-label={t("detail.moreAria")}>
            {rest.map((media, index) => (
              <Reveal key={media.src + index} variant="up" delay={Math.min(index, 2) * 0.06}>
                <MediaFigure media={media} title={project.title} index={index + 1}/>
              </Reveal>
            ))}
          </section>
        )}

        {description && (
          <section className="detail-description">
            <Reveal variant="left">
              <p className="section-tag">✦ {t("detail.story")}</p>
              <h2>{t("detail.title1")}<br/>{t("detail.title2")}<span className="heading-dot">.</span></h2>
              {project.tools && project.tools.length > 0 && (
                <div className="detail-tools">
                  {project.tools.map(tool => <span key={tool}>{tool}</span>)}
                </div>
              )}
            </Reveal>
            <Reveal variant="right" delay={0.08}>
              <div className="detail-desc-card">
                <span className="detail-desc-quote" aria-hidden="true"><Sparkle/></span>
                <p>{description}</p>
                {project.objective && project.objective !== description && <p>{project.objective}</p>}
                {project.result && <p>{project.result}</p>}
              </div>
            </Reveal>
          </section>
        )}

        <section className="detail-nav" aria-label={t("detail.navAria")}>
          <NavCard project={prev} direction="prev"/>
          <NavCard project={next} direction="next"/>
        </section>
      </div>
    </div>
  );
}
