"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n";

export function ScrollRail({ label, children }: { label: string; children: React.ReactNode }) {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const start = el.scrollLeft <= 2;
    const end = el.scrollLeft >= max - 2;
    setEdges(prev => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; update(); });
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [update]);

  const step = (direction: number) => {
    const el = ref.current;
    if (!el) return;
    const cell = el.querySelector<HTMLElement>(".rail-cell");
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    const distance = cell ? cell.getBoundingClientRect().width + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <div className="rail-shell">
      <button type="button" className="rail-btn rail-prev" onClick={() => step(-1)} disabled={edges.start} aria-label={t("rail.prev")}>
        <ArrowLeft size={20}/>
      </button>
      <div className="rail" ref={ref} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <button type="button" className="rail-btn rail-next" onClick={() => step(1)} disabled={edges.end} aria-label={t("rail.next")}>
        <ArrowRight size={20}/>
      </button>
    </div>
  );
}
