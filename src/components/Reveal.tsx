"use client";
import { useEffect, useRef, useState } from "react";

type RevealVariant = "up" | "left" | "right" | "zoom";

export function Reveal({ children, variant = "up", delay = 0, duration = 0.55, className, amount = 0.12 }: {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) {
        setShown(true);
        observer.disconnect();
      }
    }, { threshold: amount, rootMargin: "0px 0px -4% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [amount]);

  return (
    <div
      ref={ref}
      className={`reveal reveal-${variant}${shown ? " is-in" : ""}${className ? " " + className : ""}`}
      style={{ transitionDelay: `${delay}s`, transitionDuration: `${duration}s` }}
    >
      {children}
    </div>
  );
}
