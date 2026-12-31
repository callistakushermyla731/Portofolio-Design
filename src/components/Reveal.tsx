"use client";
import { motion, useReducedMotion, type Variants } from "framer-motion";

type RevealVariant = "up" | "left" | "right" | "zoom" | "tilt" | "drop";

const build: Record<RevealVariant, Variants> = {
  up: { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } },
  left: { hidden: { opacity: 0, x: -36, rotate: -1.5 }, show: { opacity: 1, x: 0, rotate: 0 } },
  right: { hidden: { opacity: 0, x: 36, rotate: 1.5 }, show: { opacity: 1, x: 0, rotate: 0 } },
  zoom: { hidden: { opacity: 0, scale: 0.9 }, show: { opacity: 1, scale: 1 } },
  tilt: { hidden: { opacity: 0, y: 34, rotate: 2.5 }, show: { opacity: 1, y: 0, rotate: 0 } },
  drop: { hidden: { opacity: 0, y: -22, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1 } },
};

export function Reveal({ children, variant = "up", delay = 0, duration = 0.62, className, amount = 0.16 }: {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  amount?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={build[variant]}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
