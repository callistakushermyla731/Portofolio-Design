"use client";
import Link from "next/link";
import { Sparkle } from "./Decor";
import type { Project } from "@/lib/types";
import { useLang } from "@/lib/i18n";

export function CardMedia({ project, eager = false }: { project: Project; eager?: boolean }) {
  const media = project.media[0];
  if (!media) return <span className="card-placeholder" aria-hidden="true"><Sparkle/></span>;
  if (media.kind === "video") {
    return <video src={media.src} poster={media.poster} muted loop playsInline preload="metadata" aria-label={media.alt || project.title}/>;
  }
  return <img src={media.src} alt={media.alt || project.title} loading={eager ? "eager" : "lazy"} decoding="async"/>;
}

export function WorkCard({ project }: { project: Project }) {
  const { t } = useLang();
  const isVideo = project.media[0]?.kind === "video";
  return (
    <article className={`project-card tint-${cardTint(project.slug)}`}>
      <Link href={`/works/${project.slug}`} className="project-link" aria-label={`${t("works.open")}: ${project.title}`}>
        <div className="card-image">
          <CardMedia project={project}/>
          {isVideo && <span className="video-chip">▶ {t("works.video")}</span>}
          {project.featured && <span className="card-sticker"><Sparkle/> {t("works.featured")}</span>}
        </div>
        <div className="card-info">
          <span className="card-cat">{project.category}</span>
          <h3>{project.title}</h3>
          <div className="card-foot">
            <span>{project.organization || project.source}</span>
            {(project.year || project.role) && <span className="card-year">{project.year || project.role}</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}

export function cardTint(seed: string) {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum = (sum + seed.charCodeAt(i)) % 6;
  return sum;
}
