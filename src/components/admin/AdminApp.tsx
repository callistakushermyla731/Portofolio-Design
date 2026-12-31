"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, ArrowRight, ArrowUpRight, Award, Eye, EyeOff, ExternalLink, LayoutGrid,
  Loader2, Lock, LogOut, Pencil, Plus, RefreshCw, Search, Sparkles, Trash2, X,
} from "lucide-react";
import type { Certificate, Project } from "@/lib/types";
import { notify } from "@/components/ToastHost";
import { AdminForm, type FormTarget } from "./AdminForm";

type SessionState = "loading" | "anon" | "authed";
type DeleteTarget = { kind: "project" | "certificate"; id: string; title: string };

async function apiError(response: Response, fallback: string) {
  const data = await response.json().catch(() => ({}));
  return data.error || fallback;
}

function LoginScreen({ configured, onAuthed }: { configured: boolean; onAuthed: () => void }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (!password) { setError("Password belum diisi."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setError(await apiError(response, "Gagal masuk. Coba lagi."));
        return;
      }
      setPassword("");
      notify("Selamat datang kembali ✦");
      onAuthed();
    } catch {
      setError("Koneksi terputus. Periksa internet lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="main" className="admin-gate">
      <div className="admin-gate-grid" aria-hidden="true"/>
      <div className="admin-gate-blob" aria-hidden="true"/>
      <div className="admin-gate-card">
        <aside className="admin-gate-art">
          <a href="/" className="admin-gate-back"><span>←</span> Kembali ke portofolio</a>
          <div className="admin-gate-brand">
            <img src="/butterfly.svg" alt=""/>
            <span>Callista&apos;s Archive <em>Admin Studio</em></span>
          </div>
          <h1>Ruang kerja untuk semua <span>karya warna</span>.</h1>
          <p>Tambahkan, rapikan, dan terbitkan portofolio serta sertifikat dari satu tempat yang simpel.</p>
          <ul className="admin-gate-points">
            <li><span>✦</span> Kelola karya &amp; sertifikat</li>
            <li><span>✦</span> Unggah gambar langsung</li>
            <li><span>✦</span> Atur tayang atau draft</li>
          </ul>
          <span className="admin-gate-star admin-gate-star-a" aria-hidden="true">✦</span>
          <span className="admin-gate-star admin-gate-star-b" aria-hidden="true">✦</span>
        </aside>

        <section className="admin-gate-form">
          <span className="admin-eyebrow">✦ ADMIN ACCESS</span>
          <h2>Masuk ke dasbor</h2>
          <p className="admin-gate-sub">Masukkan password admin yang sudah diatur di environment Vercel.</p>
          {!configured && (
            <div className="admin-error" role="alert">ADMIN_PASSWORD belum diatur di environment Vercel. Tambahkan variable tersebut lalu redeploy.</div>
          )}
          <form onSubmit={submit} noValidate>
            <label htmlFor="admin-pass">Password admin</label>
            <div className="admin-pass-wrap">
              <Lock size={17}/>
              <input
                id="admin-pass"
                type={show ? "text" : "password"}
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Masukkan password..."
                autoFocus
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShow(value => !value)} aria-label={show ? "Sembunyikan password" : "Tampilkan password"} title={show ? "Sembunyikan" : "Tampilkan"}>
                {show ? <EyeOff size={17}/> : <Eye size={17}/>}
              </button>
            </div>
            {error && <div className="admin-error" role="alert">{error}</div>}
            <button type="submit" className="button primary admin-login-btn" disabled={busy || !configured}>
              {busy ? <><Loader2 size={17} className="spin"/> Memeriksa...</> : <>Masuk ke dasbor <ArrowRight size={17}/></>}
            </button>
          </form>
          <p className="admin-gate-hint">Tips: klik kupu-kupu di header website 5 kali cepat juga membuka halaman ini.</p>
        </section>
      </div>
    </main>
  );
}

function Thumb({ project }: { project: Project }) {
  const media = project.media[0];
  if (!media) return <span className="admin-thumb admin-thumb-empty"><Sparkles size={18}/></span>;
  if (media.kind === "video") return <span className="admin-thumb"><video src={media.src} muted playsInline preload="metadata"/></span>;
  return <span className="admin-thumb"><img src={media.src} alt="" loading="lazy"/></span>;
}

export function AdminApp() {
  const [session, setSession] = useState<SessionState>("loading");
  const [configured, setConfigured] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<"projects" | "certificates">("projects");
  const [query, setQuery] = useState("");
  const [formTarget, setFormTarget] = useState<FormTarget | null>(null);
  const [deleting, setDeleting] = useState<DeleteTarget | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!alive) return;
        setConfigured(Boolean(data.configured));
        setSession(data.authenticated ? "authed" : "anon");
      })
      .catch(() => { if (alive) { setConfigured(false); setSession("anon"); } });
    return () => { alive = false; };
  }, []);

  const logout = useCallback(async (expired = false) => {
    if (!expired) await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    setSession("anon");
    setProjects([]);
    setCertificates([]);
    setFormTarget(null);
    setDeleting(null);
    if (expired) notify("Sesi berakhir. Silakan masuk lagi.");
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [projectRes, certRes] = await Promise.all([
        fetch("/api/admin/projects", { cache: "no-store" }),
        fetch("/api/admin/certificates", { cache: "no-store" }),
      ]);
      if (projectRes.status === 401 || certRes.status === 401) { void logout(true); return; }
      if (!projectRes.ok) throw new Error(await apiError(projectRes, "Gagal memuat portofolio."));
      if (!certRes.ok) throw new Error(await apiError(certRes, "Gagal memuat sertifikat."));
      const [projectData, certData] = await Promise.all([projectRes.json(), certRes.json()]);
      setProjects(Array.isArray(projectData.projects) ? projectData.projects : []);
      setCertificates(Array.isArray(certData.certificates) ? certData.certificates : []);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Gagal memuat data. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (session === "authed") void loadData();
  }, [session, loadData]);

  const filteredProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...projects]
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
      .filter(project => !needle || [project.title, project.category, project.organization, project.source, project.year].filter(Boolean).join(" ").toLowerCase().includes(needle));
  }, [projects, query]);

  const filteredCertificates = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...certificates]
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
      .filter(cert => !needle || [cert.title, cert.issuer, cert.date].filter(Boolean).join(" ").toLowerCase().includes(needle));
  }, [certificates, query]);

  const stats = useMemo(() => ({
    total: projects.length,
    live: projects.filter(project => project.published).length,
    drafts: projects.filter(project => !project.published).length,
    certs: certificates.length,
    certsLive: certificates.filter(cert => cert.published).length,
  }), [projects, certificates]);

  async function toggleProject(project: Project) {
    if (busyId) return;
    setBusyId(project.id);
    try {
      const response = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...project, published: !project.published }),
      });
      if (response.status === 401) { void logout(true); return; }
      if (!response.ok) throw new Error(await apiError(response, "Gagal memperbarui status karya."));
      const data = await response.json();
      setProjects(list => list.map(item => (item.id === project.id ? data.project as Project : item)));
      notify(data.project.published ? "Karya ditayangkan ✦" : "Karya dipindah ke draft");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Gagal memperbarui status karya.");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleCertificate(certificate: Certificate) {
    if (busyId) return;
    setBusyId(certificate.id);
    try {
      const response = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...certificate, published: !certificate.published }),
      });
      if (response.status === 401) { void logout(true); return; }
      if (!response.ok) throw new Error(await apiError(response, "Gagal memperbarui status sertifikat."));
      const data = await response.json();
      setCertificates(list => list.map(item => (item.id === certificate.id ? data.certificate as Certificate : item)));
      notify(data.certificate.published ? "Sertifikat ditayangkan ✦" : "Sertifikat dipindah ke draft");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Gagal memperbarui status sertifikat.");
    } finally {
      setBusyId(null);
    }
  }

  function handleSaved(target: FormTarget, saved: Project | Certificate) {
    if (target.kind === "project") {
      const project = saved as Project;
      const existing = target.project;
      setProjects(list => (list.some(item => item.id === project.id) ? list.map(item => (item.id === project.id ? project : item)) : [...list, project]));
      notify(existing ? "Karya berhasil diperbarui ✦" : "Karya baru berhasil ditambahkan ✦");
    } else {
      const certificate = saved as Certificate;
      const existing = target.certificate;
      setCertificates(list => (list.some(item => item.id === certificate.id) ? list.map(item => (item.id === certificate.id ? certificate : item)) : [...list, certificate]));
      notify(existing ? "Sertifikat berhasil diperbarui ✦" : "Sertifikat baru berhasil ditambahkan ✦");
    }
    setFormTarget(null);
  }

  async function confirmDelete() {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    setDeleteError("");
    const endpoint = deleting.kind === "project" ? "/api/admin/projects" : "/api/admin/certificates";
    try {
      const response = await fetch(`${endpoint}?id=${encodeURIComponent(deleting.id)}`, { method: "DELETE" });
      if (response.status === 401) { setDeleting(null); void logout(true); return; }
      if (!response.ok) { setDeleteError(await apiError(response, "Gagal menghapus. Coba lagi.")); return; }
      if (deleting.kind === "project") setProjects(list => list.filter(item => item.id !== deleting.id));
      else setCertificates(list => list.filter(item => item.id !== deleting.id));
      notify(`${deleting.kind === "project" ? "Karya" : "Sertifikat"} berhasil dihapus`);
      setDeleting(null);
    } catch {
      setDeleteError("Koneksi terputus saat menghapus. Coba lagi.");
    } finally {
      setDeleteBusy(false);
    }
  }

  if (session === "loading") {
    return (
      <main id="main" className="admin-loading">
        <div className="admin-loading-card">
          <img src="/butterfly.svg" alt=""/>
          <Loader2 size={22} className="spin"/>
          <p>Menyiapkan ruang kerja...</p>
        </div>
      </main>
    );
  }

  if (session === "anon") {
    return <LoginScreen configured={configured} onAuthed={() => setSession("authed")}/>;
  }

  const tabCount = tab === "projects" ? filteredProjects.length : filteredCertificates.length;

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <a className="admin-brand" href="/">
          <img src="/butterfly.svg" alt=""/>
          <span>Callista&apos;s Archive <em>Admin Studio</em></span>
        </a>
        <div className="admin-topbar-actions">
          <a className="admin-ghost-btn" href="/" target="_blank" rel="noreferrer"><ExternalLink size={16}/> Lihat website</a>
          <button type="button" className="admin-ghost-btn" onClick={() => { void logout(false); }}><LogOut size={16}/> Keluar</button>
        </div>
      </header>

      <main id="main" className="admin-main">
        <section className="admin-hero">
          <div className="admin-hero-copy">
            <span className="admin-eyebrow">✦ RUANG KERJA PRIBADI</span>
            <h1>Halo, Callista! <span className="admin-hero-star" aria-hidden="true">✦</span></h1>
            <p>Kelola karya dan sertifikat portofolio dari satu tempat. Perubahan langsung tayang di website.</p>
          </div>
          <div className="admin-stats" aria-label="Ringkasan data">
            <div className="admin-stat stat-pink">
              <span className="admin-stat-label">Total karya</span>
              <strong>{loading ? "…" : stats.total}</strong>
              <small>{stats.live} tayang · {stats.drafts} draft</small>
            </div>
            <div className="admin-stat stat-yellow">
              <span className="admin-stat-label">Karya tayang</span>
              <strong>{loading ? "…" : stats.live}</strong>
              <small>terlihat pengunjung</small>
            </div>
            <div className="admin-stat stat-mint">
              <span className="admin-stat-label">Sertifikat</span>
              <strong>{loading ? "…" : stats.certs}</strong>
              <small>{stats.certsLive} tayang</small>
            </div>
            <div className="admin-stat stat-sky">
              <span className="admin-stat-label">Draft</span>
              <strong>{loading ? "…" : stats.drafts}</strong>
              <small>siap ditinjau</small>
            </div>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-tabs" role="tablist" aria-label="Kelola data">
            <button type="button" role="tab" aria-selected={tab === "projects"} className={"admin-tab" + (tab === "projects" ? " is-active" : "")} onClick={() => { setTab("projects"); setQuery(""); }}>
              <LayoutGrid size={18}/> Portofolio <span className="admin-tab-count">{projects.length}</span>
            </button>
            <button type="button" role="tab" aria-selected={tab === "certificates"} className={"admin-tab" + (tab === "certificates" ? " is-active" : "")} onClick={() => { setTab("certificates"); setQuery(""); }}>
              <Award size={18}/> Sertifikat <span className="admin-tab-count">{certificates.length}</span>
            </button>
          </div>

          <div className="admin-toolbar">
            <label className="admin-search">
              <Search size={17}/>
              <span className="sr-only">Cari data</span>
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={tab === "projects" ? "Cari judul, kategori, organisasi..." : "Cari judul atau penerbit..."}/>
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian"><X size={15}/></button>}
            </label>
            <button type="button" className="button primary admin-add-btn" onClick={() => setFormTarget(tab === "projects" ? { kind: "project", project: null } : { kind: "certificate", certificate: null })}>
              <Plus size={18}/> Tambah {tab === "projects" ? "karya" : "sertifikat"}
            </button>
          </div>

          <div className="admin-list-head">
            <span>{tab === "projects" ? "Daftar karya" : "Daftar sertifikat"}</span>
            <span>{tabCount} data{query ? " ditemukan" : ""}</span>
          </div>

          {loading ? (
            <div className="admin-skeleton" aria-label="Memuat data">
              {[0, 1, 2, 3].map(row => <div className="admin-skeleton-row" key={row}><span/><div><i/><i/></div></div>)}
            </div>
          ) : loadError ? (
            <div className="admin-state">
              <span className="admin-state-icon"><AlertTriangle size={26}/></span>
              <h3>Data belum bisa dimuat</h3>
              <p>{loadError}</p>
              <button type="button" className="button secondary" onClick={() => { void loadData(); }}><RefreshCw size={16}/> Coba lagi</button>
            </div>
          ) : tab === "projects" ? (
            filteredProjects.length === 0 ? (
              <div className="admin-state">
                <span className="admin-state-icon"><Sparkles size={26}/></span>
                <h3>{query ? "Tidak ada karya yang cocok" : "Belum ada karya"}</h3>
                <p>{query ? "Coba kata kunci lain atau kosongkan pencarian." : "Mulai isi rak portofolio dengan karya pertamamu."}</p>
                {query
                  ? <button type="button" className="button secondary" onClick={() => setQuery("")}>Reset pencarian</button>
                  : <button type="button" className="button primary" onClick={() => setFormTarget({ kind: "project", project: null })}><Plus size={17}/> Tambah karya pertama</button>}
              </div>
            ) : (
              <ul className="admin-list">
                {filteredProjects.map(project => (
                  <li key={project.id} className={"admin-row" + (project.published ? "" : " is-draft")}>
                    <Thumb project={project}/>
                    <div className="admin-row-main">
                      <div className="admin-row-title">
                        <strong>{project.title}</strong>
                        <span className={"admin-badge " + (project.published ? "is-live" : "is-draft")}><i/>{project.published ? "Tayang" : "Draft"}</span>
                        {project.featured && <span className="admin-badge is-featured">✦ Unggulan</span>}
                      </div>
                      <div className="admin-row-meta">
                        <span>{project.category}</span>
                        {project.organization && <span>· {project.organization}</span>}
                        {project.year && <span>· {project.year}</span>}
                        <span>· {project.media.length} media</span>
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <label className="admin-mini-switch" title={project.published ? "Klik untuk jadikan draft" : "Klik untuk tayangkan"}>
                        <input type="checkbox" checked={project.published} onChange={() => { void toggleProject(project); }} disabled={busyId === project.id} aria-label={`Ubah status tayang ${project.title}`}/>
                        <span>{busyId === project.id ? <Loader2 size={12} className="spin"/> : <i/>}</span>
                      </label>
                      <button type="button" className="admin-action" onClick={() => setFormTarget({ kind: "project", project })}><Pencil size={15}/> Edit</button>
                      <button type="button" className="admin-action danger" onClick={() => { setDeleteError(""); setDeleting({ kind: "project", id: project.id, title: project.title }); }}><Trash2 size={15}/> Hapus</button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : (
            filteredCertificates.length === 0 ? (
              <div className="admin-state">
                <span className="admin-state-icon"><Award size={26}/></span>
                <h3>{query ? "Tidak ada sertifikat yang cocok" : "Belum ada sertifikat"}</h3>
                <p>{query ? "Coba kata kunci lain atau kosongkan pencarian." : "Tambahkan sertifikat pertamamu agar tampil di halaman Certificates."}</p>
                {query
                  ? <button type="button" className="button secondary" onClick={() => setQuery("")}>Reset pencarian</button>
                  : <button type="button" className="button primary" onClick={() => setFormTarget({ kind: "certificate", certificate: null })}><Plus size={17}/> Tambah sertifikat pertama</button>}
              </div>
            ) : (
              <ul className="admin-list">
                {filteredCertificates.map(certificate => (
                  <li key={certificate.id} className={"admin-row admin-row-cert" + (certificate.published ? "" : " is-draft")}>
                    <span className="admin-thumb admin-thumb-cert"><img src={certificate.image} alt="" loading="lazy"/></span>
                    <div className="admin-row-main">
                      <div className="admin-row-title">
                        <strong>{certificate.title}</strong>
                        <span className={"admin-badge " + (certificate.published ? "is-live" : "is-draft")}><i/>{certificate.published ? "Tayang" : "Draft"}</span>
                      </div>
                      <div className="admin-row-meta">
                        <span>{certificate.issuer || "Tanpa penerbit"}</span>
                        {certificate.date && <span>· {certificate.date}</span>}
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <label className="admin-mini-switch" title={certificate.published ? "Klik untuk jadikan draft" : "Klik untuk tayangkan"}>
                        <input type="checkbox" checked={certificate.published} onChange={() => { void toggleCertificate(certificate); }} disabled={busyId === certificate.id} aria-label={`Ubah status tayang ${certificate.title}`}/>
                        <span>{busyId === certificate.id ? <Loader2 size={12} className="spin"/> : <i/>}</span>
                      </label>
                      <button type="button" className="admin-action" onClick={() => setFormTarget({ kind: "certificate", certificate })}><Pencil size={15}/> Edit</button>
                      <button type="button" className="admin-action danger" onClick={() => { setDeleteError(""); setDeleting({ kind: "certificate", id: certificate.id, title: certificate.title }); }}><Trash2 size={15}/> Hapus</button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          )}
        </section>

        <footer className="admin-foot">
          <span>✦ Perubahan tersimpan langsung ke Supabase dan tayang di website.</span>
          <a href="/" target="_blank" rel="noreferrer">Buka portofolio <ArrowUpRight size={15}/></a>
        </footer>
      </main>

      {formTarget && <AdminForm target={formTarget} onClose={() => setFormTarget(null)} onSaved={handleSaved}/>}

      {deleting && (
        <div className="admin-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !deleteBusy) setDeleting(null); }}>
          <div className="confirm-card" role="alertdialog" aria-modal="true" aria-label="Konfirmasi hapus">
            <span className="confirm-icon"><Trash2 size={24}/></span>
            <h3>Hapus {deleting.kind === "project" ? "karya" : "sertifikat"} ini?</h3>
            <p><strong>{deleting.title}</strong> akan dihapus permanen dari database dan tidak bisa dikembalikan.</p>
            {deleteError && <div className="admin-error" role="alert">{deleteError}</div>}
            <div className="confirm-actions">
              <button type="button" className="button secondary" onClick={() => setDeleting(null)} disabled={deleteBusy}>Batal</button>
              <button type="button" className="button danger-btn" onClick={() => { void confirmDelete(); }} disabled={deleteBusy}>
                {deleteBusy ? <><Loader2 size={16} className="spin"/> Menghapus...</> : "Ya, hapus permanen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
