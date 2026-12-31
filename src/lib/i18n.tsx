"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Profile } from "@/lib/types";
import { defaultProfile } from "@/config/profile";

export type Lang = "id" | "en";

const id = {
  "skip": "Langsung ke konten",
  "nav.home": "Beranda",
  "nav.about": "Tentang",
  "nav.journey": "Perjalanan",
  "nav.works": "Karya",
  "nav.certs": "Sertifikat",
  "nav.contact": "Ayo Ngobrol!",
  "nav.menuOpen": "Buka navigasi",
  "nav.menuClose": "Tutup navigasi",
  "nav.langLabel": "Pilih bahasa",
  "toast.adminOpen": "Membuka ruang admin ✦",

  "hero.kicker": "PORTOFOLIO KREATIF ✦ 2026",
  "hero.hi": "Hai, aku",
  "hero.ctaWorks": "Lihat karya saya",
  "hero.ctaAbout": "Kenalan denganku",
  "hero.statWorks": "Karya kreatif",
  "hero.statFields": "Bidang kreatif",
  "hero.statVentures": "Organisasi & tim",
  "hero.scroll": "gulir untuk lihat isi",
  "hero.badge": "terbuka untuk kolaborasi",
  "hero.photoAlt": "Foto Callista Kushermyla",
  "hero.creativeSoul": "jiwa kreatif ✦",
  "hero.flowerAria": "Klik bunga untuk pesan kecil",
  "hero.note0": "Sedikit warna bikin hari lebih seru!",
  "hero.note1": "Dibuat dengan cinta (dan banyak Canva!)",
  "hero.note2": "Sedang mengumpulkan ide baru ✦",
  "hero.note3": "Desain adalah bahasa cintaku.",

  "about.tag": "SCRAPBOOK PRIBADI",
  "about.title": "Tentang Saya",
  "about.photoAlt": "Callista sedang berkarya",
  "about.photoTag": "ini aku!",
  "about.sticker": "✦ pikiran penuh warna",
  "about.quote": "Desain adalah jembatan antara ide liar dan perasaan yang diingat orang.",
  "about.quoteSign": "— Callista",
  "about.interestsAria": "Minat",
  "about.ctaWorks": "Lihat karya saya",
  "about.ctaJourney": "ikuti perjalananku",

  "journey.tag": "JEJAK PERJALANAN",
  "journey.title": "Perjalanan",
  "journey.note": "setiap bab mengajarkan hal baru",
  "journey.chapters": "{n} bab",
  "journey.worksCount": "{n} karya terkait",
  "journey.start": "Mulai",
  "journey.now": "Sekarang",
  "journey.explore": "Jelajahi koleksi",
  "journey.related": "Lihat karya terkait",

  "works.tag": "ARSIP PILIHAN",
  "works.title": "Karya",
  "works.previewCopy": "Poster, feed, deck, dan karya gerak — kumpulan eksperimen visual yang dibuat untuk momen, tim, dan orang nyata.",
  "works.pageCopy": "Semua karya dalam satu rak rapi. Cari, filter kategori, atau jelajahi koleksi untuk menemukan yang kamu cari.",
  "works.shelfTitle": "Rak lengkap",
  "works.countOne": "{n} karya",
  "works.countMany": "{n} karya",
  "works.searchPh": "Cari judul, kategori, tools...",
  "works.searchSr": "Cari karya",
  "works.clearSearch": "Hapus pencarian",
  "works.all": "Semua",
  "works.collection": "Koleksi:",
  "works.viewAll": "Lihat semua karya",
  "works.filterAria": "Filter kategori",
  "works.loadMore": "Muat lebih banyak",
  "works.endNote": "Itu semua {n} karya di tampilan ini — terima kasih sudah menggulir!",
  "works.emptyTitle": "Belum ada karya yang cocok di sini.",
  "works.emptyCopy": "Coba kata kunci lain atau bersihkan filter untuk melihat semua karya.",
  "works.showAll": "Tampilkan semua karya",
  "works.showing": "Menampilkan {shown} dari {total} karya",
  "works.reset": "Reset filter",
  "works.open": "Lihat karya",
  "works.video": "video",
  "works.featured": "unggulan",
  "works.seeAll": "Lihat semua karya",
  "works.moreNote": "masih banyak lagi di rak lengkap",
  "works.backHome": "Kembali ke portofolio",

  "certs.tag": "BUKTI BELAJAR & BERTUMBUH",
  "certs.title": "Sertifikat",
  "certs.previewCopy": "Langkah kecil dari perjalanan — workshop, program, dan momen belajar yang lalu berubah jadi karya.",
  "certs.previewEmptyTitle": "Sertifikat segera hadir.",
  "certs.previewEmptyCopy": "Milestone baru akan segera dipajang di sini. Sementara itu, karya-karyanya sudah menunggu di rak.",
  "certs.pageCopy": "Langkah kecil dari perjalanan — workshop, program, dan momen belajar yang lalu berubah jadi karya.",
  "certs.countOne": "{n} sertifikat di rak",
  "certs.countMany": "{n} sertifikat di rak",
  "certs.seeAll": "Lihat semua sertifikat",
  "certs.openPreview": "Buka galeri sertifikat",
  "certs.zoom": "Perbesar",
  "certs.openAria": "Perbesar sertifikat {title}",
  "certs.close": "Tutup",
  "certs.prev": "Sebelumnya",
  "certs.next": "Berikutnya",
  "rail.prev": "Geser ke kiri",
  "rail.next": "Geser ke kanan",
  "seam.items": "DESAIN GRAFIS|VISUAL STORYTELLING|KONTEN DIGITAL|BRANDING|KARYA NYATA",
  "certs.emptyTag": "SEDANG DISIAPKAN",
  "certs.emptyTitle": "Rak sertifikat sedang disiapkan.",
  "certs.emptyCopy": "Milestone baru akan segera dipajang di sini. Sementara itu, ada banyak karya penuh warna yang menunggu di arsip.",
  "certs.exploreWorks": "Jelajahi karya",
  "certs.backAbout": "Kembali ke tentang",
  "certs.fallback": "Sertifikat",

  "contact.windowTitle": "new_message.txt",
  "contact.status": "terbuka untuk ngobrol",
  "contact.tag": "AYO BERKOLABORASI",
  "contact.title1": "Mari buat sesuatu",
  "contact.accent": "penuh warna",
  "contact.title2": "bersama!",
  "contact.copy": "Ada proyek, kolaborasi, atau ide liar yang ingin diwujudkan? Kotak masukku selalu terbuka — mari ubah jadi sesuatu yang diingat orang.",
  "contact.emailMe": "Kirim email",
  "contact.mailSubject": "Halo Callista — kolaborasi",
  "contact.mailBody": "Hai Callista,\n\nAku mau ngobrol soal ...\n\nSalam,\n",
  "contact.openingToast": "Membuka aplikasi email — siap kirim! ✦",
  "contact.doodle": "belum ada brief? tidak masalah — sapa saja dulu!",
  "contact.findMe": "Temukan aku di internet",

  "footer.hand": "tetap penasaran, tetap berwarna",
  "footer.big": "Mari buat sesuatu bersama",
  "footer.toTop": "Kembali ke atas",
  "footer.navAria": "Navigasi footer",
  "footer.copy": "Dibuat dengan banyak warna dan sepenuh hati.",

  "detail.back": "Kembali ke karya",
  "detail.featured": "pilihan unggulan",
  "detail.source": "Sumber",
  "detail.org": "Organisasi",
  "detail.year": "Tahun",
  "detail.role": "Peran",
  "detail.tools": "Tools",
  "detail.story": "CERITA KARYA",
  "detail.title1": "Deskripsi",
  "detail.title2": "desain.",
  "detail.madeWithCare": "✦ dibuat dengan teliti",
  "detail.prev": "Karya sebelumnya",
  "detail.next": "Karya berikutnya",
  "detail.startShelf": "Awal rak",
  "detail.endShelf": "Akhir rak",
  "detail.backAll": "Kembali ke semua karya",
  "detail.navAria": "Navigasi karya",
  "detail.moreAria": "Visual lainnya",

  "nf.tag": "ERROR 404",
  "nf.title1": "Ups, halaman ini",
  "nf.title2": "terbang jauh.",
  "nf.copy": "Halaman yang kamu cari mungkin sudah pindah, berganti nama, atau memang tak pernah ada. Sudut penuh warna dari arsip ini tetap di sini.",
  "nf.home": "Kembali ke arsip",
  "nf.works": "Lihat karya",
};

const en: Record<keyof typeof id, string> = {
  "skip": "Skip to content",
  "nav.home": "Home",
  "nav.about": "About",
  "nav.journey": "Journey",
  "nav.works": "Works",
  "nav.certs": "Certificates",
  "nav.contact": "Let's Talk!",
  "nav.menuOpen": "Open navigation",
  "nav.menuClose": "Close navigation",
  "nav.langLabel": "Choose language",
  "toast.adminOpen": "Opening the admin room ✦",

  "hero.kicker": "CREATIVE PORTFOLIO ✦ 2026",
  "hero.hi": "Hi, I'm",
  "hero.ctaWorks": "Explore my works",
  "hero.ctaAbout": "Get to know me",
  "hero.statWorks": "Creative works",
  "hero.statFields": "Creative fields",
  "hero.statVentures": "Ventures & teams",
  "hero.scroll": "scroll to peek inside",
  "hero.badge": "open for collabs",
  "hero.photoAlt": "Photo of Callista Kushermyla",
  "hero.creativeSoul": "creative soul ✦",
  "hero.flowerAria": "Click the flower for a little note",
  "hero.note0": "A little color goes a long way!",
  "hero.note1": "Made with love (and lots of Canva!)",
  "hero.note2": "Currently collecting new ideas ✦",
  "hero.note3": "Design is my love language.",

  "about.tag": "PERSONAL SCRAPBOOK",
  "about.title": "About Me",
  "about.photoAlt": "Callista at work",
  "about.photoTag": "that's me!",
  "about.sticker": "✦ colorful mind",
  "about.quote": "Design is the bridge between a wild idea and a feeling people remember.",
  "about.quoteSign": "— Callista",
  "about.interestsAria": "Interests",
  "about.ctaWorks": "See my works",
  "about.ctaJourney": "follow my journey",

  "journey.tag": "WHERE I'VE BEEN",
  "journey.title": "Journey",
  "journey.note": "every chapter taught me something new",
  "journey.chapters": "{n} chapters",
  "journey.worksCount": "{n} linked works",
  "journey.start": "Start",
  "journey.now": "Now",
  "journey.explore": "Explore the collection",
  "journey.related": "See related works",

  "works.tag": "SELECTED ARCHIVE",
  "works.title": "Works",
  "works.previewCopy": "Posters, feeds, decks, and motion pieces — a pile of visual experiments made for real moments, teams, and people.",
  "works.pageCopy": "Every piece on one tidy shelf. Search, filter by category, or explore a collection to find what you're looking for.",
  "works.shelfTitle": "The full shelf",
  "works.countOne": "{n} work",
  "works.countMany": "{n} works",
  "works.searchPh": "Search title, category, tools...",
  "works.searchSr": "Search works",
  "works.clearSearch": "Clear search",
  "works.all": "All",
  "works.collection": "Collection:",
  "works.viewAll": "View all works",
  "works.filterAria": "Filter by category",
  "works.loadMore": "Load more works",
  "works.endNote": "That's all {n} works in this view — thanks for scrolling!",
  "works.emptyTitle": "No works found here... yet.",
  "works.emptyCopy": "Try another keyword or clear the filters to see all works.",
  "works.showAll": "Show all works",
  "works.showing": "Showing {shown} of {total} works",
  "works.reset": "Reset filters",
  "works.open": "View work",
  "works.video": "video",
  "works.featured": "featured",
  "works.seeAll": "See all works",
  "works.moreNote": "plenty more on the full shelf",
  "works.backHome": "Back to portfolio",

  "certs.tag": "PROOF OF PLAY & GROWTH",
  "certs.title": "Certificates",
  "certs.previewCopy": "Little milestones from the journey — workshops, programs, and moments where I learned something new and turned it into work.",
  "certs.previewEmptyTitle": "Certificates coming soon.",
  "certs.previewEmptyCopy": "New milestones will be framed here soon. In the meantime, plenty of colorful projects are waiting on the shelf.",
  "certs.pageCopy": "Little milestones from the journey — workshops, programs, and moments where I learned something new and turned it into work.",
  "certs.countOne": "{n} certificate on the shelf",
  "certs.countMany": "{n} certificates on the shelf",
  "certs.seeAll": "See all certificates",
  "certs.openPreview": "Open certificate gallery",
  "certs.zoom": "Zoom in",
  "certs.openAria": "Zoom certificate {title}",
  "certs.close": "Close",
  "certs.prev": "Previous",
  "certs.next": "Next",
  "rail.prev": "Scroll left",
  "rail.next": "Scroll right",
  "seam.items": "GRAPHIC DESIGN|VISUAL STORYTELLING|DIGITAL CONTENT|BRANDING|REAL WORK",
  "certs.emptyTag": "WORK IN PROGRESS",
  "certs.emptyTitle": "The certificate shelf is warming up.",
  "certs.emptyCopy": "New milestones will be framed here soon. In the meantime, there are plenty of colorful projects waiting in the archive.",
  "certs.exploreWorks": "Explore the works",
  "certs.backAbout": "Back to about",
  "certs.fallback": "Certificate",

  "contact.windowTitle": "new_message.txt",
  "contact.status": "open to chats",
  "contact.tag": "LET'S COLLABORATE",
  "contact.title1": "Let's make something",
  "contact.accent": "colorful",
  "contact.title2": "together!",
  "contact.copy": "Have a project, a collaboration, or a wild idea in mind? My inbox is always open — let's turn it into something people remember.",
  "contact.emailMe": "Email me",
  "contact.mailSubject": "Hi Callista — collaboration",
  "contact.mailBody": "Hi Callista,\n\nI'd love to chat about ...\n\nBest,\n",
  "contact.openingToast": "Opening your email app — ready to send! ✦",
  "contact.doodle": "no brief? no problem — say hi anyway!",
  "contact.findMe": "Find me around the internet",

  "footer.hand": "stay curious, stay colorful",
  "footer.big": "Let's make something together",
  "footer.toTop": "Back to top",
  "footer.navAria": "Footer navigation",
  "footer.copy": "Made with too many colors and a lot of heart.",

  "detail.back": "Back to works",
  "detail.featured": "featured pick",
  "detail.source": "Source",
  "detail.org": "Organization",
  "detail.year": "Year",
  "detail.role": "Role",
  "detail.tools": "Tools",
  "detail.story": "THE STORY",
  "detail.title1": "Design",
  "detail.title2": "Description.",
  "detail.madeWithCare": "✦ made with care",
  "detail.prev": "Previous project",
  "detail.next": "Next project",
  "detail.startShelf": "Start of the shelf",
  "detail.endShelf": "End of the shelf",
  "detail.backAll": "Back to all works",
  "detail.navAria": "Project navigation",
  "detail.moreAria": "More visuals",

  "nf.tag": "ERROR 404",
  "nf.title1": "Oops, this page",
  "nf.title2": "flew away.",
  "nf.copy": "The page you're looking for may have moved, been renamed, or never existed. The colorful corner of the archive is still right here.",
  "nf.home": "Back to the archive",
  "nf.works": "Browse works",
};

const dict: Record<Lang, Record<keyof typeof id, string>> = { id, en };
export type TKey = keyof typeof id;

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
};

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");
  const langRef = useRef<Lang>("id");
  const busyRef = useRef(false);
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("cw_lang"); } catch { /* private mode */ }
    if (saved === "en") {
      langRef.current = "en";
      setLangState("en");
    }
    document.documentElement.lang = saved === "en" ? "en" : "id";
  }, []);

  const commit = useCallback((next: Lang) => {
    langRef.current = next;
    setLangState(next);
    try { localStorage.setItem("cw_lang", next); } catch { /* ignore */ }
    document.documentElement.lang = next;
  }, []);

  const setLang = useCallback((next: Lang) => {
    if (next === langRef.current || busyRef.current) return;
    const el = shellRef.current;
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !el || typeof el.animate !== "function") { commit(next); return; }
    busyRef.current = true;
    const out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: "ease", fill: "forwards" });
    out.onfinish = () => {
      out.cancel();
      commit(next);
      const inn = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: "cubic-bezier(.22, 1, .36, 1)" });
      inn.onfinish = () => { busyRef.current = false; };
      window.setTimeout(() => { busyRef.current = false; }, 460);
    };
  }, [commit]);

  const toggleLang = useCallback(() => setLang(langRef.current === "id" ? "en" : "id"), [setLang]);

  const value = useMemo<LangContextValue>(() => ({
    lang,
    setLang,
    toggleLang,
    t: (key, vars) => {
      let text = dict[lang][key] ?? dict.id[key] ?? key;
      if (vars) {
        for (const [name, val] of Object.entries(vars)) text = text.split(`{${name}}`).join(String(val));
      }
      return text;
    },
  }), [lang, setLang, toggleLang]);

  return (
    <LangContext.Provider value={value}>
      <a className="skip-link" href="#main">{value.t("skip")}</a>
      <div ref={shellRef} className="lang-shell">{children}</div>
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}

const defaultCopy: Record<"profession" | "intro" | "about", { id: string; en: string }> = {
  profession: {
    id: "Desainer Grafis & Kreator Konten Visual",
    en: defaultProfile.profession,
  },
  intro: {
    id: "Aku antusias pada desain grafis, komunikasi visual, dan konten digital — selalu senang mengubah ide menjadi visual yang menarik sambil menjelajahi kemungkinan kreatif baru.",
    en: defaultProfile.intro,
  },
  about: {
    id: "Hai! Aku suka mengubah ide menjadi visual yang mencolok. Selamat datang di dunianya yang penuh warna, tempat aku menekuni desain grafis dan bercerita lewat visual — bereksperimen dengan warna, ide, dan menghidupkan kreativitas lewat karya yang bermakna.",
    en: defaultProfile.about,
  },
};

export function localizeProfile(profile: Profile, lang: Lang): Profile {
  if (lang === "en") return profile;
  const pick = (key: "profession" | "intro" | "about") =>
    profile[key] === defaultCopy[key].en ? defaultCopy[key].id : profile[key];
  return { ...profile, profession: pick("profession"), intro: pick("intro"), about: pick("about") };
}
