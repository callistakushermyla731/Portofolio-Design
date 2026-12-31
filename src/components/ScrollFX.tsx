"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

function scrollContainerFor(el: HTMLElement): HTMLElement | null {
  const candidates: HTMLElement[] = [];
  const near = el.closest<HTMLElement>(".works-archive, .certs-archive");
  if (near) candidates.push(near);
  const archive = el.closest<HTMLElement>(".works-page, .certificates-page")?.querySelector<HTMLElement>(".works-archive, .certs-archive");
  if (archive && !candidates.includes(archive)) candidates.push(archive);
  for (const node of candidates) {
    const overflowY = getComputedStyle(node).overflowY;
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight + 2) return node;
  }
  return null;
}

export function ScrollFX() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups: Array<() => void> = [];

    const sections = Array.from(document.querySelectorAll<HTMLElement>(".home-main > section, .home-main + .site-footer, .home-main > .seam"));
    if (sections.length && typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle("loops-paused", !entry.isIntersecting);
      }, { rootMargin: "8% 0px" });
      sections.forEach(section => io.observe(section));
      cleanups.push(() => io.disconnect());
    }

    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    if (els.length) {
      type Item = { el: HTMLElement; scroller: HTMLElement | null; center: number; speed: number };
      let items: Item[] = [];
      let raf = 0;
      let mraf = 0;
      const scrollTargets = new Set<HTMLElement>();
      const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => remeasure()) : null;

      const update = () => {
        raf = 0;
        const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        const vh = window.innerHeight;
        const viewCenter = scrollY + vh / 2;
        for (const item of items) {
          const scroller = item.scroller;
          const delta = scroller ? scroller.scrollTop + scroller.clientHeight / 2 - item.center : viewCenter - item.center;
          const span = scroller ? scroller.clientHeight : vh;
          if (Math.abs(delta) > span * 1.6) continue;
          const offset = Math.max(-150, Math.min(150, delta * item.speed));
          item.el.style.translate = `0 ${offset.toFixed(1)}px`;
        }
      };

      const request = () => { if (!raf) raf = requestAnimationFrame(update); };
      const remeasure = () => {
        if (mraf) return;
        mraf = requestAnimationFrame(() => { mraf = 0; measure(); request(); });
      };
      const measure = () => {
        const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        items = els.map(el => {
          const speed = Number.parseFloat(el.dataset.parallax || "0.1") || 0;
          const scroller = scrollContainerFor(el);
          const rect = el.getBoundingClientRect();
          if (scroller) {
            if (!scrollTargets.has(scroller)) {
              scrollTargets.add(scroller);
              scroller.addEventListener("scroll", request, { passive: true });
              resizeObserver?.observe(scroller);
            }
            const srect = scroller.getBoundingClientRect();
            return { el, scroller, center: rect.top - srect.top + scroller.scrollTop + rect.height / 2, speed };
          }
          return { el, scroller: null, center: rect.top + scrollY + rect.height / 2, speed };
        });
      };

      measure();
      request();
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", remeasure);
      window.addEventListener("load", remeasure);
      resizeObserver?.observe(document.body);

      cleanups.push(() => {
        window.removeEventListener("scroll", request);
        window.removeEventListener("resize", remeasure);
        window.removeEventListener("load", remeasure);
        for (const node of scrollTargets) node.removeEventListener("scroll", request);
        resizeObserver?.disconnect();
        if (raf) cancelAnimationFrame(raf);
        if (mraf) cancelAnimationFrame(mraf);
      });
    }

    return () => cleanups.forEach(fn => fn());
  }, [pathname]);

  return null;
}
