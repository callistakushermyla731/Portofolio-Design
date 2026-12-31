"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import type { Project } from "@/lib/types";
import { collections } from "@/lib/collections";
import { useLang } from "@/lib/i18n";
import { Sparkle } from "./Decor";
import { WorkCard } from "./WorkCard";

const PAGE_SIZE = 9;

function ArrowDownIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6"/></svg>;
}

export function WorksGallery({ projects }: { projects: Project[] }) {
  const { t } = useLang();
  const params = useSearchParams();
  const published = useMemo(() => projects.filter(project => project.published), [projects]);

  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    const requested = params.get("collection");
    const valid = collections.some(item => item.id === requested) ? requested : null;
    setCollectionId(valid);
    setLimit(PAGE_SIZE);
  }, [params]);

  useEffect(() => { setLimit(PAGE_SIZE); }, [query, category, collectionId]);

  const activeCollection = collections.find(item => item.id === collectionId) || null;
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    published.forEach(project => counts.set(project.category, (counts.get(project.category) || 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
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
  const isFiltered = Boolean(activeCollection) || category !== "all" || Boolean(query.trim());
  const countLabel = t(filtered.length === 1 ? "works.countOne" : "works.countMany", { n: filtered.length });

  function clearAll() {
    setQuery("");
    setCategory("all");
    setCollectionId(null);
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState(null, "", window.location.pathname + "#works-archive");
    }
  }

  return (
    <div className="works-archive" id="works-archive">
      <div className="archive-top">
        <div className="archive-title">
          <h3>{t("works.shelfTitle")}</h3>
          <span className="archive-count">{countLabel}</span>
        </div>
        <label className="search-box">
          <Search size={18}/>
          <span className="sr-only">{t("works.searchSr")}</span>
          <input type="search" placeholder={t("works.searchPh")} value={query} onChange={event => setQuery(event.target.value)}/>
          {query && <button type="button" onClick={() => setQuery("")} aria-label={t("works.clearSearch")}><X size={16}/></button>}
        </label>
      </div>

      {activeCollection && (
        <div className="collection-banner">
          <span><Sparkles size={16}/> {t("works.collection")} <strong>{activeCollection.label}</strong></span>
          <button type="button" onClick={clearAll}>{t("works.viewAll")} <X size={15}/></button>
        </div>
      )}

      <div className="filter-row" role="group" aria-label={t("works.filterAria")}>
        <button type="button" className={"filter-pill" + (category === "all" ? " is-active" : "")} onClick={() => setCategory("all")} aria-pressed={category === "all"}>
          {t("works.all")} <span>{published.length}</span>
        </button>
        {categories.map(([name, count]) => (
          <button type="button" key={name} className={"filter-pill" + (category === name ? " is-active" : "")} onClick={() => setCategory(category === name ? "all" : name)} aria-pressed={category === name}>
            {name} <span>{count}</span>
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <>
          <div className="works-grid">
            {visible.map(project => (
              <div className="project-cell" key={project.id}>
                <WorkCard project={project}/>
              </div>
            ))}
          </div>

          {filtered.length > visible.length && (
            <div className="load-more-wrap">
              <button type="button" className="button secondary load-more" onClick={() => setLimit(value => value + PAGE_SIZE)}>
                {t("works.loadMore")} <span className="load-count">{visible.length} / {filtered.length}</span> <ArrowDownIcon/>
              </button>
            </div>
          )}
          {filtered.length <= visible.length && filtered.length > PAGE_SIZE && (
            <p className="end-note">{t("works.endNote", { n: filtered.length })} <Sparkle/></p>
          )}
        </>
      ) : (
        <div className="works-empty">
          <span className="works-empty-icon"><Sparkle/></span>
          <h3>{t("works.emptyTitle")}</h3>
          <p>{t("works.emptyCopy")}</p>
          <button type="button" className="button primary" onClick={clearAll}>{t("works.showAll")} <ArrowRight size={17}/></button>
        </div>
      )}

      {isFiltered && visible.length > 0 && !activeCollection && (
        <div className="filter-note">
          <span>{t("works.showing", { shown: filtered.length, total: published.length })}</span>
          <button type="button" onClick={clearAll}>{t("works.reset")} <X size={14}/></button>
        </div>
      )}
    </div>
  );
}
