"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import type { Profile } from "@/lib/types";
import { localizeProfile, useLang, type TKey } from "@/lib/i18n";
import { Flower, Sparkle, Squiggle } from "./Decor";

const noteKeys: TKey[] = ["hero.note0", "hero.note1", "hero.note2", "hero.note3"];

export function Hero({ profile, stats }: { profile: Profile; stats?: { works: number; fields: number; ventures: number } }) {
  const { t, lang } = useLang();
  const copy = localizeProfile(profile, lang);
  const reduce = useReducedMotion();
  const [note, setNote] = useState(0);
  const [showNote, setShowNote] = useState(false);
  const first = copy.name.split(" ")[0];

  const heroRef = useRef<HTMLElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const artX = useSpring(mx, { stiffness: 90, damping: 22, mass: 0.6 });
  const artY = useSpring(my, { stiffness: 90, damping: 22, mass: 0.6 });
  const backX = useTransform(artX, value => value * -0.5);
  const backY = useTransform(artY, value => value * -0.5);
  const badgeX = useTransform(artX, value => value * 0.6);
  const badgeY = useTransform(artY, value => value * 0.6);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -26]);
  const artScrollY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 46]);

  function moveArt(event: React.MouseEvent<HTMLElement>) {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mx.set((event.clientX - (rect.left + rect.width / 2)) / rect.width * 16);
    my.set((event.clientY - (rect.top + rect.height / 2)) / rect.height * 12);
  }
  function leaveArt() { mx.set(0); my.set(0); }

  function talk() {
    setNote(value => (value + 1) % noteKeys.length);
    setShowNote(true);
  }

  return (
    <section id="home" className="hero" ref={heroRef}>
      <div className="hero-bg-grid" aria-hidden="true"/>
      <div className="hero-blob hero-blob-a" aria-hidden="true" data-parallax="0.06"/>
      <div className="hero-blob hero-blob-b" aria-hidden="true" data-parallax="0.12"/>
      <div className="hero-halftone" aria-hidden="true"/>
      <span className="hero-ghost" aria-hidden="true" data-parallax="0.16">CREATE</span>

      <div className="hero-inner">
        <motion.div className="hero-copy" style={{ y: copyY }}>
          <p className="kicker hero-rise"><span className="kicker-dot"/> {t("hero.kicker")}</p>

          <h1 className="hero-title hero-rise" style={{ animationDelay: "0.06s" }}>
            <span className="hero-hi">{t("hero.hi")}</span>
            <span className="hero-name">{first}<span className="hero-bang">!</span></span>
          </h1>

          <div className="hero-role hero-rise" style={{ animationDelay: "0.12s" }}>
            <span className="hero-role-text">{copy.profession}</span>
            <Squiggle className="hero-role-squiggle"/>
          </div>

          <p className="hero-desc hero-rise" style={{ animationDelay: "0.18s" }}>{copy.intro}</p>

          <div className="hero-actions hero-rise" style={{ animationDelay: "0.24s" }}>
            <a href="#works" className="button primary">
              {t("hero.ctaWorks")} <Sparkles size={18}/>
            </a>
            <a href="#about" className="button secondary">
              {t("hero.ctaAbout")} <ArrowDown size={17}/>
            </a>
          </div>

          {stats && (
            <dl className="hero-stats hero-rise" style={{ animationDelay: "0.3s" }}>
              <div className="hero-stat">
                <dt>{t("hero.statWorks")}</dt>
                <dd>{stats.works}<span>+</span></dd>
              </div>
              <div className="hero-stat">
                <dt>{t("hero.statFields")}</dt>
                <dd>{stats.fields}</dd>
              </div>
              <div className="hero-stat">
                <dt>{t("hero.statVentures")}</dt>
                <dd>{stats.ventures}</dd>
              </div>
            </dl>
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
              <figure className="polaroid">
                <span className="tape tape-top" aria-hidden="true"/>
                <div className="polaroid-photo">
                  <Image src={copy.photo} alt={t("hero.photoAlt")} fill priority sizes="(max-width: 960px) 280px, 380px" className="polaroid-img"/>
                </div>
                <figcaption>
                  <span className="polaroid-name">{copy.name}</span>
                  <span className="polaroid-sub">{t("hero.creativeSoul")}</span>
                </figcaption>
              </figure>
            </div>

            <button type="button" className="hero-flower" onClick={talk} aria-label={t("hero.flowerAria")} aria-expanded={showNote}>
              <Flower/>
            </button>

            {showNote && <div key={note} className="flower-note">{t(noteKeys[note])}</div>}

            <span className="art-label"><span className="art-label-star" aria-hidden="true">✦</span> {t("hero.badge")}</span>
          </motion.div>

          <div className="art-doodle" aria-hidden="true">
            <svg viewBox="0 0 150 90" fill="none">
              <path d="M8 12c34 52 72 62 124 44" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 9"/>
              <path d="m116 42 20 13-22 9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </motion.div>
      </div>

      <div className="hero-bottom">
        <a className="hero-scroll" href="#about">
          <span className="hero-scroll-icon"><ArrowDown size={16}/></span>
          {t("hero.scroll")}
        </a>
        <a className="hero-mail" href={`mailto:${copy.socials.email}`}>
          {copy.socials.email} <ArrowUpRight size={16}/>
        </a>
      </div>
    </section>
  );
}
