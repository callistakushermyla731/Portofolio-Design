"use client";
import { useRef } from "react";

export function TiltCard({ children, className = "", max = 6, shine = true }: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  shine?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function move(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", ((0.5 - py) * max).toFixed(2) + "deg");
    el.style.setProperty("--ry", ((px - 0.5) * max).toFixed(2) + "deg");
    el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
  }

  function leave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    <div ref={ref} className={(shine ? "tilt tilt-shine " : "tilt ") + className} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </div>
  );
}
