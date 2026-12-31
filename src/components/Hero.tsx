"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { Profile } from "@/lib/types";
import { Flower, Sparkle, Squiggle } from "./Decor";

const notes = [
  "A little color goes a long way!",
  "Made with love (and lots of Canva!)",
  "Currently collecting new ideas ✦",
  "Design is my love language.",
];

function MagneticLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18 });
  const sy = useSpring(y, { stiffness: 220, damping: 18 });

  function move(event: React.MouseEvent<HTMLAnchorElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * 0.18);
    y.set((event.clientY - (rect.top + rect.height * 0.3)) * 0.18);
  }
  function leave() { x.set(0); y.set(0); }

  return (
    <motion.a href={href} className={className} style={{ x: sx, y: sy }} onMouseMove={move} onMouseLeave={leave} whileTap={{ scale: 0.96 }}>
      {children}
    </motion.a>
  );
}

export function Hero({ profile, stats }: { profile: Profile; stats?: { works: number; fields: number; ventures: number } }) {
  const reduce = useReducedMotion();
  const [note, setNote] = useState(0);
  const [showNote, setShowNote] = useState(false);
  const [spot, setSpot] = useState({ x: 0, y: 0, on: false });
  const first = profile.name.split(" ")[0];

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const artX = useSpring(mx, { stiffness: 70, damping: 18 });
  const artY = useSpring(my, { stiffness: 70, damping: 18 });
  const backX = useTransform(artX, value => value * -0.55);
  const backY = useTransform(artY, value => value * -0.55);
  const badgeX = useTransform(artX, value => value * 0.7);
  const badgeY = useTransform(artY, value => value * 0.7);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);
  const artScrollY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const doodleY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 190]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, reduce ? 1 : 0.55]);

  function moveArt(event: React.MouseEvent<HTMLElement>) {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mx.set((event.clientX - (rect.left + rect.width / 2)) / rect.width * 36);
    my.set((event.clientY - (rect.top + rect.height / 2)) / rect.height * 28);
  }
  function leaveArt() { mx.set(0); my.set(0); }

  function moveSpot(event: React.MouseEvent<HTMLElement>) {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setSpot({ x: event.clientX - rect.left, y: event.clientY - rect.top, on: true });
  }

  function talk() {
    setNote(value => (value + 1) % notes.length);
    setShowNote(true);
  }

  return (
    <motion.section
      id="home"
      className="hero"
      ref={heroRef}
      style={{ opacity: heroOpacity }}
      onMouseMove={moveSpot}
      onMouseLeave={() => setSpot(s => ({ ...s, on: false }))}
    >
      <div className="hero-bg-grid" aria-hidden="true"/>
      <div className="hero-blob hero-blob-a" aria-hidden="true"/>
      <div className="hero-blob hero-blob-b" aria-hidden="true"/>
      <div className="hero-halftone" aria-hidden="true"/>
      <span className="hero-ghost" aria-hidden="true">CREATE</span>
      {spot.on && <span className="cursor-sparkle" style={{ left: spot.x, top: spot.y }} aria-hidden="true"><Sparkle/></span>}

      <div className="hero-inner">
        <motion.div className="hero-copy" style={{ y: copyY }}>
          <motion.p className="kicker" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.05 }}>
            <span className="kicker-dot"/> CREATIVE PORTFOLIO <span className="kicker-sep">✦</span> 2026
          </motion.p>

          <motion.h1 className="hero-title" initial={reduce ? false : { opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}>
            <span className="hero-hi">Hi, I&apos;m</span>
            <span className="hero-name">{first}<span className="hero-bang">!</span></span>
          </motion.h1>

          <motion.div className="hero-role" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>
            <span className="hero-role-text">{profile.profession}</span>
            <Squiggle className="hero-role-squiggle"/>
          </motion.div>

          <motion.p className="hero-desc" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.28 }}>
            {profile.intro}
          </motion.p>

          <motion.div className="hero-actions" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.36 }}>
            <MagneticLink href="#works" className="button primary">
              Explore my works <Sparkles size={18}/>
            </MagneticLink>
            <MagneticLink href="#about" className="button secondary">
              Get to know me <ArrowDown size={17}/>
            </MagneticLink>
          </motion.div>

          {stats && (
            <motion.dl className="hero-stats" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.44 }}>
              <div className="hero-stat">
                <dt>Creative works</dt>
                <dd>{stats.works}<span>+</span></dd>
              </div>
              <div className="hero-stat">
                <dt>Creative fields</dt>
                <dd>{stats.fields}</dd>
              </div>
              <div className="hero-stat">
                <dt>Ventures &amp; teams</dt>
                <dd>{stats.ventures}</dd>
              </div>
            </motion.dl>
          )}
        </motion.div>

        <motion.div className="hero-art" style={{ y: artScrollY }} onMouseMove={moveArt} onMouseLeave={leaveArt}>
          <motion.div className="art-orbit" style={{ x: artX, y: artY }}>
            <motion.div className="art-dashed" style={{ x: backX, y: backY }} aria-hidden="true"><Sparkle/></motion.div>
            <motion.div className="art-back-paper" style={{ x: backX, y: backY }} aria-hidden="true"/>
            <div className="art-dots" aria-hidden="true"/>
            <Sparkle className="art-sparkle art-sparkle-a"/>
            <Sparkle className="art-sparkle art-sparkle-b"/>

            <motion.div className="orbit-badge" style={{ x: badgeX, y: badgeY }} aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <defs><path id="orbitPath" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"/></defs>
                <text><textPath href="#orbitPath">GRAPHIC DESIGN ✦ VISUAL CONTENT ✦ CREATIVE ✦</textPath></text>
                <circle cx="60" cy="60" r="21"/>
                <path d="M52 60h16m-6-6 6 6-6 6" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </motion.div>

            <div className="polaroid-float">
              <motion.figure className="polaroid" initial={{ rotate: -6 }} animate={{ rotate: -6 }} whileHover={reduce ? undefined : { rotate: -1.5, scale: 1.03 }} transition={{ type: "spring", stiffness: 220, damping: 16 }}>
                <span className="tape tape-top" aria-hidden="true"/>
                <div className="polaroid-photo">
                  <Image src={profile.photo} alt={`Foto ${profile.name}`} fill priority sizes="(max-width: 960px) 280px, 380px" className="polaroid-img"/>
                </div>
                <figcaption>
                  <span className="polaroid-name">{profile.name}</span>
                  <span className="polaroid-sub">creative soul ✦</span>
                </figcaption>
              </motion.figure>
            </div>

            <button type="button" className="hero-flower" onClick={talk} aria-label="Klik bunga untuk pesan kecil" aria-expanded={showNote}>
              <Flower/>
            </button>

            {showNote && (
              <motion.div key={note} className="flower-note" initial={reduce ? false : { opacity: 0, scale: 0.7, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 4 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
                {notes[note]}
              </motion.div>
            )}

            <motion.span className="art-label" style={{ x: badgeX, y: badgeY }} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.5 }} whileHover={reduce ? undefined : { rotate: 6, scale: 1.05 }}>
              <span className="art-label-star" aria-hidden="true">✦</span> open for collabs
            </motion.span>
          </motion.div>

          <motion.div className="art-doodle" style={{ y: doodleY }} aria-hidden="true">
            <svg viewBox="0 0 150 90" fill="none">
              <path d="M8 12c34 52 72 62 124 44" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 9"/>
              <path d="m116 42 20 13-22 9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </motion.div>
        </motion.div>
      </div>

      <motion.div className="hero-bottom" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.6 }}>
        <a className="hero-scroll" href="#about">
          <span className="hero-scroll-icon"><ArrowDown size={16}/></span>
          scroll to peek inside
        </a>
        <a className="hero-mail" href={`mailto:${profile.socials.email}`}>
          {profile.socials.email} <ArrowUpRight size={16}/>
        </a>
      </motion.div>
    </motion.section>
  );
}
