"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Mail, MessageCircle, Music2, Send } from "lucide-react";
import type { Profile, Project } from "@/lib/types";
import { collections } from "@/lib/collections";
import { localizeProfile, useLang } from "@/lib/i18n";
import { notify } from "./ToastHost";
import { BrandMark, Butterfly, DoodleArrow, Flower, Sparkle, Squiggle } from "./Decor";
import { Reveal } from "./Reveal";
import { TiltCard } from "./TiltCard";

export function About({ profile, worksCount = 0 }: { profile: Profile; worksCount?: number }) {
  const { t, lang } = useLang();
  const copy = localizeProfile(profile, lang);
  return (
    <section id="about" className="about section-pad">
      <div className="about-stripe" aria-hidden="true"/>
      <DoodleArrow className="about-arrow"/>
      <span className="about-ghost" aria-hidden="true">ME</span>
      <div className="about-layout">
        <Reveal variant="left" className="about-visual">
          <div className="about-picture">
            <span className="tape tape-about" aria-hidden="true"/>
            <div className="about-photo">
              <img src={copy.photo} alt={t("about.photoAlt")} loading="lazy"/>
            </div>
            <div className="about-flower" aria-hidden="true"><Flower/></div>
            <span className="about-photo-tag">{t("about.photoTag")}</span>
            <span className="about-sticker" aria-hidden="true">{t("about.sticker")}</span>
          </div>
        </Reveal>

        <div className="about-content">
          <Reveal variant="up">
            <p className="section-tag">✦ {t("about.tag")}</p>
            <h2 className="section-title">{t("about.title")}<span className="heading-dot">.</span></h2>
          </Reveal>
          <Reveal variant="up" delay={0.08}>
            <p className="section-copy">{copy.about}</p>
          </Reveal>
          <Reveal variant="up" delay={0.14}>
            <div className="sticky-note">
              <span className="sticky-pin" aria-hidden="true"/>
              <p>&ldquo;{t("about.quote")}&rdquo;</p>
              <span className="sticky-sign">{t("about.quoteSign")}</span>
            </div>
          </Reveal>
          <Reveal variant="up" delay={0.2}>
            <div className="interest-tags" aria-label={t("about.interestsAria")}>
              {copy.interests.map((interest, index) => (
                <span key={interest} className={"interest-tag tag-tint-" + (index % 4)}><Sparkle/>{interest}</span>
              ))}
            </div>
          </Reveal>
          <Reveal variant="up" delay={0.26}>
            <div className="about-cta">
              <Link className="button primary" href="/works">
                {t("about.ctaWorks")}
                {worksCount > 0 && <span className="button-count">{worksCount}</span>}
                <ArrowUpRight size={18}/>
              </Link>
              <a className="text-link" href="#journey">{t("about.ctaJourney")} <ArrowDown size={16}/></a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Journey({ profile, projects }: { profile: Profile; projects: Project[] }) {
  const { t } = useLang();
  const totalDocs = profile.experiences.reduce((sum, item) => sum + (item.documentation?.length || 0), 0);

  return (
    <section id="journey" className="journey section-pad">
      <div className="journey-grid-bg" aria-hidden="true"/>
      <span className="journey-route" aria-hidden="true"/>
      <div className="journey-heading-row">
        <Reveal variant="left">
          <p className="section-tag">✦ {t("journey.tag")}</p>
          <h2 className="section-title">{t("journey.title")}<span className="heading-dot">.</span></h2>
        </Reveal>
        <Reveal variant="right" delay={0.12}>
          <div className="journey-summary">
            <span className="hand-note">{t("journey.note")}</span>
            <div className="journey-counts">
              <span><strong>{profile.experiences.length}</strong>{t("journey.chapters", { n: "" })}</span>
              <span><strong>{totalDocs}</strong>{t("journey.moments", { n: "" })}</span>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="journey-grid">
        {profile.experiences.map((experience, index) => {
          const collection = collections.find(item => item.match({ organization: experience.name }));
          const linked = projects.filter(project => experience.projectSlugs.includes(project.slug));
          const shots = [
            ...(experience.documentation || []).map((src, docIndex) => ({ src, alt: `${experience.name} ${docIndex + 1}` })),
            ...linked.filter(project => project.media[0]).map(project => ({ src: project.media[0].src, alt: project.title })),
          ].slice(0, 3);
          return (
            <Reveal key={experience.name} variant="up" delay={Math.min(index, 3) * 0.07} className="journey-cell">
              <TiltCard className="journey-tilt">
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
                    <Link className="journey-link" href={`/works?collection=${collection.id}#works-archive`}>
                      {t("journey.explore")} <ArrowRight size={17}/>
                    </Link>
                  ) : (
                    <Link className="journey-link" href="/works">
                      {t("journey.related")} <ArrowRight size={17}/>
                    </Link>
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
  const { t } = useLang();
  const { email } = profile.socials;
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      notify(t("contact.copiedToast"));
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
          <span className="window-title">{t("contact.windowTitle")}</span>
          <span className="window-status"><span className="status-dot"/> {t("contact.status")}</span>
        </div>
        <div className="contact-body">
          <div className="contact-copy">
            <Reveal variant="up">
              <p className="section-tag">✦ {t("contact.tag")}</p>
              <h2 className="section-title">{t("contact.title1")}<br/><span className="contact-title-accent">{t("contact.accent")}</span> {t("contact.title2")}</h2>
            </Reveal>
            <Reveal variant="up" delay={0.1}>
              <p className="section-copy">{t("contact.copy")}</p>
            </Reveal>
            <Reveal variant="up" delay={0.18}>
              <div className="contact-actions">
                <a className="button primary" href={`mailto:${email}`}>{t("contact.emailMe")} <Send size={17}/></a>
                <button type="button" className="button secondary copy-btn" onClick={copyEmail}>
                  {copied ? <>{t("contact.copied")} <Check size={17}/></> : <>{t("contact.copyEmail")} <Copy size={17}/></>}
                </button>
              </div>
              <p className="contact-email-line"><Mail size={15}/> {email}</p>
            </Reveal>
            <Reveal variant="up" delay={0.24}>
              <div className="contact-doodle" aria-hidden="true">
                <Squiggle/><span className="hand-note">{t("contact.doodle")}</span>
              </div>
            </Reveal>
          </div>
          <Reveal variant="right" delay={0.14}>
            <div className="contact-card">
              <span className="tape tape-contact" aria-hidden="true"/>
              <p className="contact-card-title">{t("contact.findMe")}</p>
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
  const { t } = useLang();
  const year = new Date().getFullYear();
  const link = (id: string) => (detail ? `/#${id}` : `#${id}`);
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-lead">
            <p className="footer-hand">{t("footer.hand")}</p>
            <a className="footer-big" href={link("contact")}>{t("footer.big")} <span className="footer-arrow"><ArrowUpRight/></span></a>
          </div>
          <a className="to-top" href={detail ? "/#home" : "#home"} aria-label={t("footer.toTop")}><ArrowUp size={22}/></a>
        </div>
        <div className="footer-bottom">
          <a className="footer-brand" href={detail ? "/" : "#home"}>
            <BrandMark/>
            <span>Callista&apos;s Archive World</span>
          </a>
          <nav className="footer-links" aria-label={t("footer.navAria")}>
            <a href={link("about")}>{t("nav.about")}</a>
            <a href={link("journey")}>{t("nav.journey")}</a>
            <Link href="/works">{t("nav.works")}</Link>
            <Link href="/certificates">{t("nav.certs")}</Link>
          </nav>
          <p className="footer-copy">© {year} {profile.name}. {t("footer.copy")}</p>
        </div>
      </div>
    </footer>
  );
}
