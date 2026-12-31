"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark, Sparkle } from "./Decor";

const links: [string, string][] = [
  ["Home", "home"],
  ["About", "about"],
  ["Journey", "journey"],
  ["Works", "works"],
  ["Toolkit", "toolkit"],
];

function SecretButterfly() {
  const router = useRouter();
  const stamps = useRef<number[]>([]);
  const [pulse, setPulse] = useState(0);
  const [unlocking, setUnlocking] = useState(false);

  function tap() {
    if (unlocking) return;
    const now = performance.now();
    const recent = stamps.current.filter(t => now - t <= 1500);
    recent.push(now);
    stamps.current = recent;
    setPulse(p => p + 1);
    if (recent.length >= 5) {
      stamps.current = [];
      setUnlocking(true);
      window.dispatchEvent(new CustomEvent("cw:toast", { detail: "Membuka ruang admin ✦" }));
      window.setTimeout(() => router.push("/admin"), 420);
    }
  }

  return (
    <button type="button" className={"butterfly-btn" + (unlocking ? " is-unlocking" : "")} onClick={tap} aria-label="Kupu-kupu Callista" title="Kupu-kupu Callista">
      <BrandMark/>
      {pulse > 0 && <span key={pulse} className="bf-ring" aria-hidden="true"/>}
      <span key={"pop-" + pulse} className="bf-pop" aria-hidden="true"><Sparkle/></span>
    </button>
  );
}

export function Navigation({ detail = false }: { detail?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (detail) return;
    const ids = [...links.map(([, id]) => id), "contact"];
    const sections = ids.map(id => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setActive(visible.target.id);
    }, { rootMargin: "-32% 0px -52% 0px", threshold: [0.01, 0.2, 0.5] });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [detail]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const homeHref = (id: string) => (detail ? "/#" + id : "#" + id);
  const anchor = (id: string) => detail ? <Link href={homeHref(id)} onClick={() => setOpen(false)}>{labelFor(id)}</Link> : <a href={homeHref(id)} className={active === id ? "is-active" : ""} aria-current={active === id ? "location" : undefined} onClick={() => setOpen(false)}>{labelFor(id)}</a>;
  function labelFor(id: string) { return links.find(([, value]) => value === id)?.[0] || id; }
  const contactHref = homeHref("contact");

  return (
    <header className={"site-header" + (scrolled ? " is-scrolled" : "")}>
      <div className="nav-inner">
        <div className="brand-cluster">
          <SecretButterfly/>
          {detail ? (
            <Link className="brand" href="/" onClick={() => setOpen(false)}><span>{"Callista's Archive World"}</span></Link>
          ) : (
            <a className="brand" href="#home" onClick={() => setOpen(false)}><span>{"Callista's Archive World"}</span></a>
          )}
        </div>

        <nav className={open ? "nav-links open" : "nav-links"} aria-label="Main navigation">
          {links.map(([,,], index) => <span key={index} className="nav-item">{anchor(links[index][1])}</span>)}
          <Link href="/certificates" className={"nav-cert" + (pathname.startsWith("/certificates") ? " is-active" : "")} onClick={() => setOpen(false)}>Certificates</Link>
          {detail && <Link className="mobile-contact" href={contactHref} onClick={() => setOpen(false)}>Let&apos;s Talk!</Link>}
          {!detail && <a className="mobile-contact" href="#contact" onClick={() => setOpen(false)}>Let&apos;s Talk!</a>}
        </nav>

        {detail ? (
          <Link className="nav-contact" href={contactHref}>Let&apos;s Talk! <ArrowUpRight size={17}/></Link>
        ) : (
          <a className="nav-contact" href="#contact">Let&apos;s Talk! <ArrowUpRight size={17}/></a>
        )}
        <button type="button" className="menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="mobile-menu" initial={reduce ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.24 }}>
            {links.map(([label, id], index) => (
              detail
                ? <Link key={id} href={homeHref(id)} onClick={() => setOpen(false)}><span>{String(index + 1).padStart(2, "0")}</span>{label}<ArrowUpRight size={18}/></Link>
                : <a key={id} href={homeHref(id)} onClick={() => setOpen(false)}><span>{String(index + 1).padStart(2, "0")}</span>{label}<ArrowUpRight size={18}/></a>
            ))}
            <Link href="/certificates" onClick={() => setOpen(false)}><span>06</span>Certificates<ArrowUpRight size={18}/></Link>
            {detail ? <Link href={contactHref} className="mobile-contact" onClick={() => setOpen(false)}>Let&apos;s Talk! <ArrowUpRight size={18}/></Link> : <a href="#contact" className="mobile-contact" onClick={() => setOpen(false)}>Let&apos;s Talk! <ArrowUpRight size={18}/></a>}
          </motion.div>
        )}
      </AnimatePresence>

      {!detail && open && <button type="button" className="menu-scrim" aria-label="Close navigation" onClick={() => setOpen(false)}/>}
      <motion.span className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true"/>
    </header>
  );
}
