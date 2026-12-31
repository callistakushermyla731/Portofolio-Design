"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Search, Sparkles, X } from "lucide-react";
import type { Project } from "@/lib/types";
import { collections } from "@/lib/collections";
import { Sparkle } from "./Decor";
import { Reveal } from "./Reveal";
import { TiltCard } from "./TiltCard";

function CardMedia({ project, eager = false }: { project: Project; eager?: boolean }) {
  const media = project.media[0];
  if (!media) return <span className="card-placeholder" aria-hidden="true"><Sparkle/></span>;
  if (media.kind === "video") {
    return <video src={media.src} poster={media.poster} muted loop playsInline autoPlay preload="metadata" aria-label={media.alt || project.title}/>;
  }
  return <img src={media.src} alt={media.alt || project.title} loading={eager ? "eager" : "lazy"} decoding="async"/>;
}

function FeaturedCard({ project, index }: { project: Project; index: number }) {
  return (
    <TiltCard className={"featured-card featured-tint-" + (index % 4)} max={7}>
      <Link href={`/projects/${project.slug}`} className="featured-link">
        <div className="featured-top">
          <span className="featured-num">{String(index + 1).padStart(2, "0")}</span>
          <span className="featured-flag"><Sparkles size={13}/> pick</span>
        </div>
        <div className="featured-media"><CardMedia project={project} eager={index < 2}/></div>
        <div className="featured-info">
          <span className="card-cat">{project.category}</span>
          <h3>{project.title}</h3>
          <span className="featured-more">See the project <ArrowUpRight size={16}/></span>
        </div>
      </Link>
    </TiltCard>
  );
}

export function Gallery({ projects }: { projects: Project[] }) {
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const published = useMemo(() => projects.filter(project => project.published), [projects]);

  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [limit, setLimit] = useState(6);

  useEffect(() => {
    const requested = params.get("collection");
    const valid = collections.some(item => item.id === requested) ? requested : null;
    setCollectionId(valid);
    setLimit(6);
  }, [params]);

  useEffect(() => { setLimit(6); }, [query, category, collectionId]);

  const activeCollection = collections.find(item => item.id === collectionId) || null;
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    published.forEach(project => counts.set(project.category, (counts.get(project.category) || 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [published]);

  const featured = useMemo(() => {
    const picks = published.filter(project => project.featured);
    return (picks.length >= 3 ? picks : published).slice(0, 4);
  }, [published]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return published.filter(project => {
      if (activeCollection && !activeCollection.match(project)) return false;
      if (category !== "all" && project.category !== category) return false;
      if (!needle) return true;
      const haystack = [project.title, project.category, project.organization, project.source, project.role, project.description, ...(project.tools || [])].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(needle);
    });
  }, [published, activeCollection, category, query]);

  const visible = filtered.slice(0, limit);
  const showFeatured = !activeCollection && !query.trim() && category === "all";
  const isFiltered = Boolean(activeCollection) || category !== "all" || Boolean(query.trim());

  function clearAll() {
    setQuery("");
    setCategory("all");
    setCollectionId(null);
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState(null, "", window.location.pathname + "#works");
    }
  }

  return (
    <section id="works" className="works section-pad">
      <div className="works-blob works-blob-a" aria-hidden="true"/>
      <div className="works-blob works-blob-b" aria-hidden="true"/>
      <div className="works-heading-row">
        <Reveal variant="left">
          <p className="section-tag">✦ SELECTED ARCHIVE</p>
          <h2 className="section-title">Works<span className="heading-dot">.</span></h2>
        </Reveal>
        <Reveal variant="right" delay={0.1}>
          <p className="section-copy works-intro">Posters, feeds, decks, and motion pieces — a pile of visual experiments made for real moments, teams, and people.</p>
        </Reveal>
      </div>

      {showFeatured && featured.length > 0 && (
        <div className="featured-block">
          <div className="featured-heading">
            <span className="script-label">fresh off the desk</span>
            <span className="featured-line" aria-hidden="true"/>
            <span className="featured-hint">hover to tilt, click to open</span>
          </div>
          <div className="featured-grid">
            {featured.map((project, index) => (
              <Reveal key={project.id} variant="zoom" delay={index * 0.07}>
                <FeaturedCard project={project} index={index}/>
              </Reveal>
            ))}
          </div>
        </div>
      )}

      <div className="works-archive" id="works-archive">
        <div className="archive-top">
          <div className="archive-title">
            <h3>The full shelf</h3>
            <span className="archive-count"><strong>{filtered.length}</strong> {filtered.length === 1 ? "work" : "works"}</span>
          </div>
          <label className="search-box">
            <Search size={18}/>
            <span className="sr-only">Cari karya</span>
            <input type="search" placeholder="Cari judul, kategori, tools..." value={query} onChange={event => setQuery(event.target.value)}/>
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian"><X size={16}/></button>}
          </label>
        </div>

        {activeCollection && (
          <div className="collection-banner">
            <span><Sparkles size={16}/> Koleksi: <strong>{activeCollection.label}</strong></span>
            <button type="button" onClick={clearAll}>Lihat semua karya <X size={15}/></button>
          </div>
        )}

        <div className="filter-row" role="group" aria-label="Filter kategori">
          <button type="button" className={"filter-pill" + (category === "all" ? " is-active" : "")} onClick={() => setCategory("all")} aria-pressed={category === "all"}>
            All <span>{published.length}</span>
          </button>
          {categories.map(([name, count]) => (
            <button type="button" key={name} className={"filter-pill" + (category === name ? " is-active" : "")} onClick={() => setCategory(category === name ? "all" : name)} aria-pressed={category === name}>
              {name} <span>{count}</span>
            </button>
          ))}
        </div>

        {visible.length > 0 ? (
          <>
            <motion.div className="project-grid" layout>
              <AnimatePresence mode="popLayout">
                {visible.map((project, index) => {
                  const isVideo = project.media[0]?.kind === "video";
                  return (
                    <motion.div
                      key={project.id}
                      layout
                      className="project-cell"
                      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.42, delay: Math.min(index, 5) * 0.045, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <TiltCard className={"project-card tint-" + (index % 6)} max={5}>
                        <Link href={`/projects/${project.slug}`} className="project-link">
                          <div className="card-image">
                            <CardMedia project={project}/>
                            {isVideo && <span className="video-chip">▶ video</span>}
                            {project.featured && <span className="card-sticker"><Sparkle/> featured</span>}
                            <span className="card-index">{String(index + 1).padStart(2, "0")}</span>
                            <span className="card-view">Lihat karya <ArrowUpRight size={16}/></span>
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
                      </TiltCard>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {filtered.length > visible.length && (
              <div className="load-more-wrap">
                <button type="button" className="button secondary load-more" onClick={() => setLimit(value => value + 6)}>
                  Load more works <span className="load-count">{visible.length} / {filtered.length}</span> <ArrowDownIcon/>
                </button>
              </div>
            )}
            {filtered.length <= visible.length && filtered.length > 6 && (
              <p className="end-note">That&apos;s all {filtered.length} works in this view — thanks for scrolling! <Sparkle/></p>
            )}
          </>
        ) : (
          <div className="works-empty">
            <span className="works-empty-icon"><Sparkle/></span>
            <h3>No works found here... yet.</h3>
            <p>Coba kata kunci lain atau bersihkan filter untuk melihat semua karya.</p>
            <button type="button" className="button primary" onClick={clearAll}>Show all works <ArrowRight size={17}/></button>
          </div>
        )}

        {isFiltered && visible.length > 0 && !activeCollection && (
          <div className="filter-note">
            <span>Menampilkan {filtered.length} dari {published.length} karya</span>
            <button type="button" onClick={clearAll}>Reset filter <X size={14}/></button>
          </div>
        )}
      </div>
    </section>
  );
}

function ArrowDownIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6"/></svg>;
}
