"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark } from "./Decor";
import { useLang, type TKey } from "@/lib/i18n";

const sections: { id: string; key: TKey }[] = [
  { id: "home", key: "nav.home" },
  { id: "about", key: "nav.about" },
  { id: "journey", key: "nav.journey" },
];

function SecretButterfly() {
  const router = useRouter();
  const { t } = useLang();
  const stamps = useRef<number[]>([]);
  const [unlocking, setUnlocking] = useState(false);

  function tap() {
    if (unlocking) return;
    const now = performance.now();
    const recent = stamps.current.filter(time => now - time <= 1500);
    recent.push(now);
    stamps.current = recent;
    if (recent.length >= 5) {
      stamps.current = [];
      setUnlocking(true);
      window.dispatchEvent(new CustomEvent("cw:toast", { detail: t("toast.adminOpen") }));
      window.setTimeout(() => router.push("/admin"), 320);
    }
  }

  return (
    <button type="button" className={"butterfly-btn" + (unlocking ? " is-unlocking" : "")} onClick={tap} aria-label="Kupu-kupu Callista" title="Kupu-kupu Callista">
      <BrandMark/>
    </button>
  );
}

function LangToggle() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang-toggle" role="group" aria-label={t("nav.langLabel")}>
      <button type="button" className={"lang-btn" + (lang === "id" ? " is-on" : "")} aria-pressed={lang === "id"} onClick={() => setLang("id")}>ID</button>
      <button type="button" className={"lang-btn" + (lang === "en" ? " is-on" : "")} aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
    </div>
  );
}

export function Navigation({ detail = false }: { detail?: boolean }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const pathname = usePathname();
  const progressRef = useRef<HTMLSpanElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      const progress = max > 0 ? Math.min(1, root.scrollTop / max) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
      setScrolled(root.scrollTop > 24);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (detail) return;
    const ids = [...sections.map(item => item.id), "works", "certificates", "contact"];
    const nodes = ids.map(id => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!nodes.length) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setActive(visible.target.id);
    }, { rootMargin: "-32% 0px -52% 0px", threshold: [0.01, 0.2, 0.5] });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [detail]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const onWorks = pathname.startsWith("/works");
  const onCerts = pathname.startsWith("/certificates");
  const worksActive = onWorks || (!detail && active === "works");
  const certsActive = onCerts || (!detail && active === "certificates");
  const homeHref = (id: string) => (detail ? "/#" + id : "#" + id);

  return (
    <header className={"site-header" + (scrolled ? " is-scrolled" : "")}>
      <div className="nav-inner">
        <div className="brand-cluster">
          <SecretButterfly/>
          {detail ? (
            <Link className="brand" href="/" onClick={close}><span>Callista&apos;s<span className="brand-rest"> Archive World</span></span></Link>
          ) : (
            <a className="brand" href="#home" onClick={close}><span>Callista&apos;s<span className="brand-rest"> Archive World</span></span></a>
          )}
        </div>

        <nav className={open ? "nav-links open" : "nav-links"} aria-label="Main navigation">
          {sections.map(({ id, key }) => (
            <span key={id} className="nav-item">
              {detail ? (
                <Link href={homeHref(id)} onClick={close}>{t(key)}</Link>
              ) : (
                <a href={homeHref(id)} className={active === id ? "is-active" : ""} aria-current={active === id ? "location" : undefined} onClick={close}>{t(key)}</a>
              )}
            </span>
          ))}
          <span className="nav-item">
            <Link href="/works" className={worksActive ? "is-active" : ""} aria-current={worksActive ? "page" : undefined} onClick={close}>{t("nav.works")}</Link>
          </span>
          <span className="nav-item">
            <Link href="/certificates" className={certsActive ? "is-active" : ""} aria-current={certsActive ? "page" : undefined} onClick={close}>{t("nav.certs")}</Link>
          </span>
          <Link className="mobile-contact" href="/#contact" onClick={close}>{t("nav.contact")}</Link>
        </nav>

        <div className="nav-actions">
          <LangToggle/>
          {detail ? (
            <Link className="nav-contact" href="/#contact">{t("nav.contact")} <ArrowUpRight size={17}/></Link>
          ) : (
            <a className="nav-contact" href="#contact">{t("nav.contact")} <ArrowUpRight size={17}/></a>
          )}
          <button type="button" className="menu-toggle" aria-label={open ? t("nav.menuClose") : t("nav.menuOpen")} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X/> : <Menu/>}
          </button>
        </div>
      </div>

      {open && (
        <>
          <div className="mobile-menu">
            {sections.map(({ id, key }, index) => (
              detail ? (
                <Link key={id} href={homeHref(id)} onClick={close}><span>{String(index + 1).padStart(2, "0")}</span>{t(key)}<ArrowUpRight size={18}/></Link>
              ) : (
                <a key={id} href={homeHref(id)} onClick={close}><span>{String(index + 1).padStart(2, "0")}</span>{t(key)}<ArrowUpRight size={18}/></a>
              )
            ))}
            <Link href="/works" onClick={close}><span>04</span>{t("nav.works")}<ArrowUpRight size={18}/></Link>
            <Link href="/certificates" onClick={close}><span>05</span>{t("nav.certs")}<ArrowUpRight size={18}/></Link>
            <Link href={detail ? "/#contact" : "#contact"} className="mobile-contact" onClick={close}>{t("nav.contact")} <ArrowUpRight size={18}/></Link>
          </div>
          <button type="button" className="menu-scrim" aria-label={t("nav.menuClose")} onClick={close}/>
        </>
      )}

      <span ref={progressRef} className="scroll-progress" aria-hidden="true"/>
    </header>
  );
}
