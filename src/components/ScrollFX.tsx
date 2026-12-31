"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollFX() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups: Array<() => void> = [];

    const sections = Array.from(document.querySelectorAll<HTMLElement>(".home-main > section, .home-main + .site-footer"));
    if (sections.length && typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle("loops-paused", !entry.isIntersecting);
      }, { rootMargin: "8% 0px" });
      sections.forEach(section => io.observe(section));
      cleanups.push(() => io.disconnect());
    }

    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    if (els.length) {
      type Item = { el: HTMLElement; center: number; speed: number };
      let items: Item[] = [];
      let raf = 0;
      let mraf = 0;

      const measure = () => {
        const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        items = els.map(el => {
          const rect = el.getBoundingClientRect();
          const speed = Number.parseFloat(el.dataset.parallax || "0.1") || 0;
          return { el, center: rect.top + scrollY + rect.height / 2, speed };
        });
      };

      const update = () => {
        raf = 0;
        const vh = window.innerHeight;
        const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        const viewCenter = scrollY + vh / 2;
        for (const item of items) {
          const delta = viewCenter - item.center;
          if (Math.abs(delta) > vh * 1.6) continue;
          const offset = Math.max(-150, Math.min(150, delta * item.speed));
          item.el.style.translate = `0 ${offset.toFixed(1)}px`;
        }
      };

      const request = () => { if (!raf) raf = requestAnimationFrame(update); };
      const remeasure = () => {
        if (mraf) return;
        mraf = requestAnimationFrame(() => { mraf = 0; measure(); request(); });
      };

      measure();
      request();
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", remeasure);
      window.addEventListener("load", remeasure);
      const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(remeasure) : null;
      resizeObserver?.observe(document.body);

      cleanups.push(() => {
        window.removeEventListener("scroll", request);
        window.removeEventListener("resize", remeasure);
        window.removeEventListener("load", remeasure);
        resizeObserver?.disconnect();
        if (raf) cancelAnimationFrame(raf);
        if (mraf) cancelAnimationFrame(mraf);
      });
    }

    return () => cleanups.forEach(fn => fn());
  }, [pathname]);

  return null;
}
