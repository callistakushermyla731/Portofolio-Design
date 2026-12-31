"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Clapperboard, Copy,
  Lightbulb, Mail, MessageCircle, Music2, Palette, PenTool, Rocket, Send, Sparkles,
} from "lucide-react";
import type { Profile, Project } from "@/lib/types";
import { collections } from "@/lib/collections";
import { notify } from "./ToastHost";
import { BrandMark, Butterfly, DoodleArrow, Flower, Sparkle, Squiggle } from "./Decor";
import { Reveal } from "./Reveal";
import { TiltCard } from "./TiltCard";

const marqueeWords = ["DESIGN", "CREATE", "EXPLORE", "INSPIRE", "REPEAT"];

export function Marquee() {
  return (
    <div className="marquee-wrap" aria-hidden="true">
      <div className="marquee-band">
        <div className="marquee-track">
          {[0, 1].map(group => (
            <div className="marquee-group" key={group}>
              {[0, 1, 2, 3].map(cycle => (
                <span className="marquee-chunk" key={cycle}>
                  {marqueeWords.map(word => (
                    <span className="marquee-item" key={word}>{word}<Sparkle className="marquee-star"/></span>
                  ))}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function About({ profile, certCount = 0 }: { profile: Profile; certCount?: number }) {
  const photoRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: photoRef, offset: ["start end", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 34, reduce ? 0 : -34]);
  const flowerRotate = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -18, reduce ? 0 : 22]);

  return (
    <section id="about" className="about section-pad">
      <div className="about-stripe" aria-hidden="true"/>
      <DoodleArrow className="about-arrow"/>
      <span className="about-ghost" aria-hidden="true">ME</span>
      <div className="about-layout">
        <Reveal variant="left" className="about-visual">
          <motion.div className="about-picture" ref={photoRef} style={{ y: photoY }}>
            <span className="tape tape-about" aria-hidden="true"/>
            <div className="about-photo">
              <img src={profile.photo} alt={`${profile.name} sedang berkarya`} loading="lazy"/>
            </div>
            <motion.div className="about-flower" style={{ rotate: flowerRotate }} aria-hidden="true"><Flower/></motion.div>
            <span className="about-photo-tag">that&apos;s me!</span>
            <span className="about-sticker" aria-hidden="true">✦ colorful mind</span>
          </motion.div>
        </Reveal>

        <div className="about-content">
          <Reveal variant="up">
            <p className="section-tag">✦ PERSONAL SCRAPBOOK</p>
            <h2 className="section-title">About Me<span className="heading-dot">.</span></h2>
          </Reveal>
          <Reveal variant="up" delay={0.08}>
            <p className="section-copy">{profile.about}</p>
          </Reveal>
          <Reveal variant="up" delay={0.14}>
            <div className="sticky-note">
              <span className="sticky-pin" aria-hidden="true"/>
              <p>&ldquo;Design is the bridge between a wild idea and a feeling people remember.&rdquo;</p>
              <span className="sticky-sign">— Callista</span>
            </div>
          </Reveal>
          <Reveal variant="up" delay={0.2}>
            <div className="interest-tags" aria-label="Interests">
              {profile.interests.map((interest, index) => (
                <span key={interest} className={"interest-tag tag-tint-" + (index % 4)}><Sparkle/>{interest}</span>
              ))}
            </div>
          </Reveal>
          <Reveal variant="up" delay={0.26}>
            <div className="about-cta">
              <Link className="button primary" href="/certificates">
                View Certificates
                {certCount > 0 && <span className="button-count">{certCount}</span>}
                <ArrowUpRight size={18}/>
              </Link>
              <a className="text-link" href="#journey">follow my journey <ArrowDown size={16}/></a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Journey({ profile, projects }: { profile: Profile; projects: Project[] }) {
  const totalDocs = profile.experiences.reduce((sum, item) => sum + (item.documentation?.length || 0), 0);

  return (
    <section id="journey" className="journey section-pad">
      <div className="journey-grid-bg" aria-hidden="true"/>
      <span className="journey-route" aria-hidden="true"/>
      <div className="journey-heading-row">
        <Reveal variant="left">
          <p className="section-tag">✦ WHERE I&apos;VE BEEN</p>
          <h2 className="section-title">Journey<span className="heading-dot">.</span></h2>
        </Reveal>
        <Reveal variant="right" delay={0.12}>
          <div className="journey-summary">
            <span className="hand-note">every chapter taught me something new</span>
            <div className="journey-counts">
              <span><strong>{profile.experiences.length}</strong> chapters</span>
              <span><strong>{totalDocs}</strong> moments documented</span>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="journey-grid">
        {profile.experiences.map((experience, index) => {
          const collection = collections.find(item => item.match({ organization: experience.name }));
          const linked = projects.filter(project => experience.projectSlugs.includes(project.slug));
          const shots = [
            ...(experience.documentation || []).map((src, docIndex) => ({ src, alt: `Dokumentasi ${experience.name} ${docIndex + 1}` })),
            ...linked.filter(project => project.media[0]).map(project => ({ src: project.media[0].src, alt: `Karya ${project.title}` })),
          ].slice(0, 3);
          return (
            <Reveal key={experience.name} variant="tilt" delay={index * 0.08}>
              <TiltCard className="journey-tilt" max={5}>
                <article className={"journey-card accent-" + (index % 4)}>
                  <header className="journey-card-head">
                    <span className="journey-index">{String(index + 1).padStart(2, "0")}</span>
                    <span className="journey-year">{experience.year}</span>
                  </header>
                  <p className="journey-role">{experience.role}</p>
                  <h3>{experience.name}</h3>
                  <p className="journey-desc">{experience.description}</p>
                  {shots.length > 0 && (
                    <div className="journey-docs">
                      {shots.map(shot => (
                        <span key={shot.src + shot.alt} className="journey-doc">
                          <img src={shot.src} alt={shot.alt} loading="lazy"/>
                        </span>
                      ))}
                    </div>
                  )}
                  {collection ? (
                    <Link className="journey-link" href={`/?collection=${collection.id}#works`}>
                      Explore the collection <ArrowRight size={17}/>
                    </Link>
                  ) : (
                    <a className="journey-link" href="#works">See related works <ArrowRight size={17}/></a>
                  )}
                </article>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

const processSteps = [
  { icon: Lightbulb, title: "Explore", copy: "Dig into the brief, audience, and the feeling the visual should leave behind." },
  { icon: PenTool, title: "Shape", copy: "Sketch directions, pick type and color, then design with playful intention." },
  { icon: Rocket, title: "Deliver", copy: "Polish the details, export cleanly, and share ready-to-publish visuals." },
];

export function Toolkit({ profile }: { profile: Profile }) {
  return (
    <section id="toolkit" className="toolkit section-pad">
      <span className="toolkit-ghost" aria-hidden="true">TOOLS</span>
      <div className="toolkit-dots" aria-hidden="true"/>
      <div className="toolkit-heading-row">
        <Reveal variant="up">
          <p className="section-tag">✦ MY CREATIVE KIT</p>
          <h2 className="section-title">Toolkit<span className="heading-dot">.</span></h2>
        </Reveal>
        <Reveal variant="right" delay={0.1}>
          <p className="section-copy toolkit-copy">The tools change, the curiosity stays. Here is what I reach for when an idea needs to become something real.</p>
        </Reveal>
      </div>

      <div className="tools-showcase">
        {profile.tools.map((tool, index) => {
          const ToolIcon = index % 2 === 0 ? Palette : Clapperboard;
          return (
            <Reveal key={tool} variant="zoom" delay={index * 0.1}>
              <TiltCard className="tool-tilt" max={7}>
                <div className={"tool-card tool-tint-" + (index % 3)}>
                  <span className="tool-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="tool-icon"><ToolIcon size={34} strokeWidth={1.8}/></span>
                  <div className="tool-info">
                    <h3>{tool}</h3>
                    <p>{index % 2 === 0 ? "Layouts, illustration & visual systems" : "Motion, rhythm & story-driven edits"}</p>
                  </div>
                  <span className="tool-orbit" aria-hidden="true"/>
                </div>
              </TiltCard>
            </Reveal>
          );
        })}
        <Reveal variant="tilt" delay={0.2} className="toolkit-note-wrap">
          <div className="toolkit-note">
            <Sparkles size={22}/>
            <p>Always learning a new trick to make ideas move better.</p>
            <span className="hand-note">— still collecting skills</span>
          </div>
        </Reveal>
      </div>

      <Reveal variant="up">
        <h3 className="toolkit-subtitle"><span>✦</span> What I bring to the table</h3>
      </Reveal>
      <div className="skill-grid">
        {profile.skills.map((skill, index) => (
          <Reveal key={skill} variant="zoom" delay={index * 0.045} className="skill-cell">
            <motion.div className={"skill-chip skill-tint-" + (index % 4)} whileHover={{ rotate: index % 2 ? 1.2 : -1.2, scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <span className="skill-dot"/>{skill}
            </motion.div>
          </Reveal>
        ))}
      </div>

      <div className="process-strip">
        {processSteps.map((step, index) => (
          <Reveal key={step.title} variant="up" delay={index * 0.09}>
            <div className="process-card">
              <span className="process-icon"><step.icon size={22}/></span>
              <div>
                <span className="process-step">step {String(index + 1).padStart(2, "0")}</span>
                <h4>{step.title}</h4>
                <p>{step.copy}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Instagram({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5"/>
      <circle cx="12" cy="12" r="4"/>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
  );
}

function Linkedin({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S.02 4.88.02 3.5 1.13 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4v15h-4V8zm7 0h3.8v2.05h.06c.53-.95 1.83-2.55 3.77-2.55 4.03 0 4.77 2.48 4.77 5.7V23h-4v-8.1c0-1.93-.04-4.42-2.75-4.42-2.75 0-3.17 2.1-3.17 4.28V23H7.5V8z"/>
    </svg>
  );
}

const socialMeta: [keyof Profile["socials"], string, React.ComponentType<{ size?: number; className?: string }>][] = [
  ["instagram", "Instagram", Instagram],
  ["linkedin", "LinkedIn", Linkedin],
  ["tiktok", "TikTok", Music2],
  ["whatsapp", "WhatsApp", MessageCircle],
];

function safeUrl(value: string) {
  return /^https?:\/\//i.test(value) ? value : undefined;
}

export function Contact({ profile }: { profile: Profile }) {
  const { email } = profile.socials;
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      notify("Email berhasil disalin ✦");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify(email);
    }
  }

  return (
    <section id="contact" className="contact section-pad">
      <div className="contact-wave" aria-hidden="true"/>
      <Butterfly className="contact-butterfly contact-butterfly-a"/>
      <Butterfly className="contact-butterfly contact-butterfly-b"/>
      <span className="contact-ghost" aria-hidden="true">SAY HI</span>
      <div className="contact-window">
        <div className="window-bar">
          <div className="window-dots" aria-hidden="true"><span/><span/><span/></div>
          <span className="window-title">new_message.txt</span>
          <span className="window-status"><span className="status-dot"/> open to chats</span>
        </div>
        <div className="contact-body">
          <div className="contact-copy">
            <Reveal variant="up">
              <p className="section-tag">✦ LET&apos;S COLLABORATE</p>
              <h2 className="section-title">Let&apos;s make something<br/><span className="contact-title-accent">colorful</span> together!</h2>
            </Reveal>
            <Reveal variant="up" delay={0.1}>
              <p className="section-copy">Have a project, a collaboration, or a wild idea in mind? My inbox is always open — let&apos;s turn it into something people remember.</p>
            </Reveal>
            <Reveal variant="up" delay={0.18}>
              <div className="contact-actions">
                <a className="button primary" href={`mailto:${email}`}>Email me <Send size={17}/></a>
                <button type="button" className="button secondary copy-btn" onClick={copyEmail}>
                  {copied ? <>Copied! <Check size={17}/></> : <>Copy email <Copy size={17}/></>}
                </button>
              </div>
              <p className="contact-email-line"><Mail size={15}/> {email}</p>
            </Reveal>
            <Reveal variant="up" delay={0.24}>
              <div className="contact-doodle" aria-hidden="true">
                <Squiggle/><span className="hand-note">no brief? no problem — say hi anyway!</span>
              </div>
            </Reveal>
          </div>
          <Reveal variant="right" delay={0.14}>
            <div className="contact-card">
              <span className="tape tape-contact" aria-hidden="true"/>
              <p className="contact-card-title">Find me around the internet</p>
              <ul className="contact-socials">
                {socialMeta.map(([key, label, Icon], index) => {
                  const url = safeUrl(profile.socials[key]);
                  if (!url) return null;
                  return (
                    <li key={key}>
                      <a href={url} target="_blank" rel="noreferrer" className={"social-row social-tint-" + index}>
                        <span className="social-icon"><Icon size={19}/></span>
                        <span className="social-label">{label}</span>
                        <ArrowUpRight size={18} className="social-arrow"/>
                      </a>
                    </li>
                  );
                })}
              </ul>
              <div className="contact-stamp" aria-hidden="true"><Flower/></div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer({ profile, detail = false }: { profile: Profile; detail?: boolean }) {
  const year = new Date().getFullYear();
  const link = (id: string) => (detail ? `/#${id}` : `#${id}`);
  return (
    <footer className="site-footer">
      <div className="footer-marquee" aria-hidden="true">
        <div className="footer-marquee-track">
          {[0, 1].map(group => (
            <div className="footer-marquee-group" key={group}>
              {[0, 1, 2].map(item => (
                <span key={item}>LET&apos;S MAKE IT COLORFUL <Sparkle/></span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <p className="footer-hand">stay curious, stay colorful</p>
            <a className="footer-big" href={link("contact")}>Let&apos;s make something together <span className="footer-arrow"><ArrowUpRight/></span></a>
          </div>
          <a className="to-top" href={detail ? "/#home" : "#home"} aria-label="Back to top"><ArrowUp size={22}/></a>
        </div>
        <div className="footer-bottom">
          <a className="footer-brand" href={detail ? "/" : "#home"}>
            <BrandMark/>
            <span>Callista&apos;s Archive World</span>
          </a>
          <nav className="footer-links" aria-label="Footer">
            <a href={link("about")}>About</a>
            <a href={link("journey")}>Journey</a>
            <a href={link("works")}>Works</a>
            <a href={link("toolkit")}>Toolkit</a>
            <Link href="/certificates">Certificates</Link>
          </nav>
          <p className="footer-copy">© {year} {profile.name}. Made with too many colors and a lot of heart.</p>
        </div>
      </div>
    </footer>
  );
}
