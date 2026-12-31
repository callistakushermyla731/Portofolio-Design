"use client";
import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { Media, Project } from "@/lib/types";
import { categoryTone } from "@/lib/theme";
import { Sparkle, Squiggle } from "./Decor";
import { Reveal } from "./Reveal";

function ParallaxMedia({ media, title, index, featured = false }: { media: Media; title: string; index: number; featured?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const shift = featured ? 48 : 26;
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -shift, reduce ? 0 : shift]);

  return (
    <motion.figure
      ref={ref}
      className={"detail-figure" + (featured ? " detail-figure-hero" : " detail-figure-side") + (index % 2 ? " detail-figure-flip" : "")}
      initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="tape detail-tape" aria-hidden="true"/>
      <div className="detail-media-clip">
        {media.kind === "video" ? (
          <motion.video style={{ y, scale: 1.1 }} controls playsInline preload="metadata" poster={media.poster} src={media.src} aria-label={media.alt || title}/>
        ) : (
          <motion.img style={{ y, scale: 1.1 }} src={media.src} alt={media.alt || title} loading={index === 0 ? "eager" : "lazy"} decoding="async"/>
        )}
      </div>
      {media.alt && (
        <figcaption><Sparkle/>{media.alt}</figcaption>
      )}
    </motion.figure>
  );
}

function NavCard({ project, direction }: { project: Project | null; direction: "prev" | "next" }) {
  if (!project) {
    return (
      <Link href="/#works" className="detail-nav-card detail-nav-empty">
        <span className="detail-nav-label">{direction === "prev" ? "Start of the shelf" : "End of the shelf"}</span>
        <strong>Back to all works</strong>
        <span className="detail-nav-arrow"><ArrowUpRight size={20}/></span>
      </Link>
    );
  }
  const media = project.media[0];
  return (
    <Link href={`/projects/${project.slug}`} className={"detail-nav-card detail-nav-" + direction}>
      <span className="detail-nav-thumb" aria-hidden="true">
        {media && (media.kind === "video"
          ? <video src={media.src} muted loop playsInline preload="metadata"/>
          : <img src={media.src} alt="" loading="lazy"/>)}
      </span>
      <span className="detail-nav-text">
        <span className="detail-nav-label">{direction === "prev" ? "Previous project" : "Next project"}</span>
        <strong>{project.title}</strong>
        <span className="detail-nav-cat">{project.category}</span>
      </span>
      <span className="detail-nav-arrow">{direction === "prev" ? <ArrowLeft size={20}/> : <ArrowRight size={20}/>}</span>
    </Link>
  );
}

export function ProjectDetail({ project, prev, next }: { project: Project; prev: Project | null; next: Project | null }) {
  const reduce = useReducedMotion();
  const tone = categoryTone(project.category);
  const [hero, ...rest] = project.media;
  const meta = [
    ["Source", project.source],
    ["Organization", project.organization],
    ["Year", project.year],
    ["Role", project.role],
    ["Tools", project.tools?.join(", ")],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const description = project.description || project.objective || "";

  return (
    <div className={"detail-page tone-" + tone}>
      <div className="detail-pattern" aria-hidden="true"/>
      <span className="detail-ghost" aria-hidden="true">{project.category.split(" ")[0]}</span>
      <div className="detail-inner">
        <Link className="back-link" href="/#works"><ArrowLeft size={18}/> Back to works</Link>

        <header className="detail-head">
          <motion.div className="detail-head-top" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="detail-cat-pill">{project.category}</span>
            {project.featured && <span className="detail-feat"><Sparkles size={14}/> featured pick</span>}
          </motion.div>
          <motion.h1 initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}>
            {project.title}
          </motion.h1>
          <motion.div className="detail-underline" initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, delay: 0.28, ease: [0.22, 1, 0.36, 1] }} aria-hidden="true">
            <Squiggle/>
          </motion.div>
          {meta.length > 0 && (
            <motion.dl className="detail-meta" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              {meta.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </motion.dl>
          )}
        </header>

        {hero && (
          <section className="detail-hero">
            <ParallaxMedia media={hero} title={project.title} index={0} featured/>
            <span className="detail-sticker" aria-hidden="true">✦ made with care</span>
          </section>
        )}

        {rest.length > 0 && (
          <section className="detail-gallery" aria-label="More visuals">
            {rest.map((media, index) => (
              <ParallaxMedia key={media.src + index} media={media} title={project.title} index={index + 1}/>
            ))}
          </section>
        )}

        {description && (
          <section className="detail-description">
            <Reveal variant="left">
              <p className="section-tag">✦ THE STORY</p>
              <h2>Design<br/>Description<span className="heading-dot">.</span></h2>
              {project.tools && project.tools.length > 0 && (
                <div className="detail-tools">
                  {project.tools.map(tool => <span key={tool}>{tool}</span>)}
                </div>
              )}
            </Reveal>
            <Reveal variant="right" delay={0.1}>
              <div className="detail-desc-card">
                <span className="detail-desc-quote" aria-hidden="true"><Sparkle/></span>
                <p>{description}</p>
                {project.objective && project.objective !== description && <p>{project.objective}</p>}
                {project.result && <p>{project.result}</p>}
              </div>
            </Reveal>
          </section>
        )}

        <section className="detail-nav" aria-label="Project navigation">
          <NavCard project={prev} direction="prev"/>
          <NavCard project={next} direction="next"/>
        </section>
      </div>
    </div>
  );
}
