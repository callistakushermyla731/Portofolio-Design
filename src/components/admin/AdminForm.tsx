"use client";
import { useEffect, useState } from "react";
import { ImagePlus, Link2, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { categories, type Certificate, type Category, type Media, type Project } from "@/lib/types";
import { notify } from "@/components/ToastHost";

export type FormTarget =
  | { kind: "project"; project: Project | null }
  | { kind: "certificate"; certificate: Certificate | null };

type DraftMedia = { key: string; src: string; alt: string; kind: "image" | "video" };

const videoPattern = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;
const sourceSuggestions = ["Event Project", "Organization", "Personal Project", "Personal Commission"];

function makeKey() {
  return `row-${Math.random().toString(36).slice(2, 10)}`;
}

async function postUpload(file: File): Promise<{ url?: string; error?: string; expired?: boolean }> {
  if (file.size > 4 * 1024 * 1024) return { error: "Ukuran gambar maksimal 4 MB. Kompres dulu sebelum diunggah." };
  const form = new FormData();
  form.append("file", file);
  try {
    const response = await fetch("/api/admin/upload", { method: "POST", body: form });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) return { error: "Sesi berakhir. Silakan masuk lagi.", expired: true };
    if (!response.ok) return { error: data.error || "Gagal mengunggah gambar." };
    return { url: data.url };
  } catch {
    return { error: "Koneksi terputus saat mengunggah. Coba lagi." };
  }
}

function AutoGrowToggle({ checked, onChange, title, description }: { checked: boolean; onChange: (value: boolean) => void; title: string; description: string }) {
  return (
    <label className={"admin-toggle" + (checked ? " is-on" : "")}>
      <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)}/>
      <span className="admin-toggle-track" aria-hidden="true"><span/></span>
      <span className="admin-toggle-text"><strong>{title}</strong><small>{description}</small></span>
    </label>
  );
}

function ProjectForm({ project, onClose, onSaved }: { project: Project | null; onClose: () => void; onSaved: (saved: Project) => void }) {
  const [title, setTitle] = useState(project?.title || "");
  const [category, setCategory] = useState<Category>(project?.category || "Social Media Design");
  const [source, setSource] = useState(project?.source || "Personal Project");
  const [organization, setOrganization] = useState(project?.organization || "");
  const [year, setYear] = useState(project?.year || "");
  const [role, setRole] = useState(project?.role || "");
  const [tools, setTools] = useState(project?.tools?.join(", ") || "");
  const [description, setDescription] = useState(project?.description || "");
  const [featured, setFeatured] = useState(project?.featured || false);
  const [published, setPublished] = useState(project?.published ?? true);
  const [media, setMedia] = useState<DraftMedia[]>(() => {
    const existing = project?.media?.length ? project.media : [{ src: "", alt: "", kind: "image" as const }];
    return existing.map(item => ({ key: makeKey(), src: item.src, alt: item.alt || "", kind: item.kind === "video" ? "video" : "image" }));
  });
  const [busyRow, setBusyRow] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateMedia(key: string, patch: Partial<DraftMedia>) {
    setMedia(rows => rows.map(row => (row.key === key ? { ...row, ...patch } : row)));
  }

  function addRow() {
    setMedia(rows => [...rows, { key: makeKey(), src: "", alt: "", kind: "image" }]);
  }

  function removeRow(key: string) {
    setMedia(rows => (rows.length <= 1 ? rows : rows.filter(row => row.key !== key)));
  }

  async function handleUpload(key: string, file: File | undefined) {
    if (!file) return;
    setError("");
    setBusyRow(key);
    const result = await postUpload(file);
    setBusyRow(null);
    if (result.url) {
      updateMedia(key, { src: result.url, kind: "image", alt: media.find(row => row.key === key)?.alt || title || file.name.replace(/\.[^.]+$/, "") });
      notify("Gambar berhasil diunggah ✦");
    } else {
      if (result.expired) onClose();
      setError(result.error || "Gagal mengunggah gambar.");
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!title.trim()) { setError("Judul karya wajib diisi."); return; }
    const cleanMedia: Media[] = media
      .map(row => ({ src: row.src.trim(), alt: row.alt.trim() || title.trim(), kind: row.kind }))
      .filter(row => row.src);
    if (cleanMedia.length === 0) { setError("Tambahkan minimal satu gambar atau video karya."); return; }
    if (cleanMedia.some(row => !/^\/[A-Za-z0-9/_\-.%]+$/.test(row.src) && !/^https?:\/\/[^\s"'<>]+$/i.test(row.src))) {
      setError("URL media harus diawali / (aset lokal) atau http(s):// — atau gunakan tombol Unggah.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: project?.id,
          title: title.trim(),
          category,
          source: source.trim(),
          organization: organization.trim(),
          year: year.trim(),
          role: role.trim(),
          tools: tools.split(",").map(tool => tool.trim()).filter(Boolean),
          description: description.trim(),
          media: cleanMedia,
          featured,
          published,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { onClose(); window.location.reload(); return; }
      if (!response.ok) { setError(data.error || "Gagal menyimpan karya. Coba lagi."); return; }
      onSaved(data.project as Project);
    } catch {
      setError("Koneksi terputus saat menyimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      {error && <div className="admin-error" role="alert">{error}</div>}

      <section className="form-section">
        <h3 className="form-section-title"><span>01</span> Informasi utama</h3>
        <div className="form-field">
          <label htmlFor="pf-title">Judul karya <em>*</em></label>
          <input id="pf-title" value={title} onChange={event => setTitle(event.target.value)} placeholder="Contoh: Poster Open Recruitment HIMO 2024" maxLength={200} autoFocus/>
          <small>Nama yang tampil di kartu karya dan halaman detail.</small>
        </div>
        <div className="form-grid-2">
          <div className="form-field">
            <label htmlFor="pf-category">Kategori</label>
            <select id="pf-category" value={category} onChange={event => setCategory(event.target.value as Category)}>
              {categories.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="pf-source">Sumber karya</label>
            <input id="pf-source" list="pf-source-list" value={source} onChange={event => setSource(event.target.value)} placeholder="Event Project" maxLength={120}/>
            <datalist id="pf-source-list">{sourceSuggestions.map(item => <option key={item} value={item}/>)}</datalist>
          </div>
          <div className="form-field">
            <label htmlFor="pf-org">Organisasi / klien</label>
            <input id="pf-org" value={organization} onChange={event => setOrganization(event.target.value)} placeholder="HIMO SMA Blitar Raya" maxLength={200}/>
          </div>
          <div className="form-field">
            <label htmlFor="pf-year">Tahun</label>
            <input id="pf-year" value={year} onChange={event => setYear(event.target.value)} placeholder="2024" maxLength={40}/>
          </div>
          <div className="form-field">
            <label htmlFor="pf-role">Peran</label>
            <input id="pf-role" value={role} onChange={event => setRole(event.target.value)} placeholder="Graphic Designer" maxLength={200}/>
          </div>
          <div className="form-field">
            <label htmlFor="pf-tools">Tools</label>
            <input id="pf-tools" value={tools} onChange={event => setTools(event.target.value)} placeholder="Canva, CapCut" maxLength={300}/>
            <small>Pisahkan dengan koma.</small>
          </div>
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section-title"><span>02</span> Media karya <em>*</em></h3>
        <p className="form-hint">Gambar pertama dipakai sebagai sampul kartu. Unggah berkas (maks 4 MB) atau tempel URL aset/eksternal. Untuk video, isi URL berakhiran .mp4/.webm.</p>
        <div className="media-rows">
          {media.map((row, index) => (
            <div className="media-row" key={row.key}>
              <div className="media-preview">
                {row.src ? (
                  row.kind === "video" && videoPattern.test(row.src)
                    ? <video src={row.src} muted playsInline preload="metadata"/>
                    : <img src={row.src} alt=""/>
                ) : <ImagePlus size={22}/>}
                <span className="media-row-num">{index === 0 ? "Sampul" : String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="media-fields">
                <div className="media-field-line">
                  <label className={"admin-upload-btn" + (busyRow === row.key ? " is-busy" : "")}>
                    {busyRow === row.key ? <Loader2 size={15} className="spin"/> : <Upload size={15}/>}
                    {busyRow === row.key ? "Mengunggah..." : "Unggah gambar"}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={busyRow !== null} onChange={event => { void handleUpload(row.key, event.target.files?.[0]); event.target.value = ""; }}/>
                  </label>
                  <span className="media-or">atau</span>
                  <div className="media-url">
                    <Link2 size={15}/>
                    <input value={row.src} onChange={event => {
                      const value = event.target.value;
                      updateMedia(row.key, { src: value, ...(videoPattern.test(value) ? { kind: "video" as const } : {}) });
                    }} placeholder="/assets/a002.webp atau https://..." aria-label={`URL media ${index + 1}`}/>
                  </div>
                </div>
                <div className="media-field-line">
                  <input className="media-alt" value={row.alt} onChange={event => updateMedia(row.key, { alt: event.target.value })} placeholder="Teks alternatif (deskripsi singkat gambar)" aria-label={`Teks alternatif media ${index + 1}`} maxLength={300}/>
                  <label className="media-kind" aria-label={`Jenis media ${index + 1}`}>
                    <select value={videoPattern.test(row.src) ? "video" : row.kind} onChange={event => updateMedia(row.key, { kind: event.target.value as "image" | "video" })}>
                      <option value="image">Gambar</option>
                      <option value="video">Video</option>
                    </select>
                  </label>
                  <button type="button" className="icon-btn danger" onClick={() => removeRow(row.key)} disabled={media.length <= 1} aria-label={`Hapus media ${index + 1}`} title={media.length <= 1 ? "Minimal satu media" : "Hapus media"}>
                    <Trash2 size={16}/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="admin-add-media" onClick={addRow}><Plus size={16}/> Tambah media lain</button>
      </section>

      <section className="form-section">
        <h3 className="form-section-title"><span>03</span> Deskripsi &amp; publikasi</h3>
        <div className="form-field">
          <label htmlFor="pf-desc">Deskripsi karya</label>
          <textarea id="pf-desc" value={description} onChange={event => setDescription(event.target.value)} rows={4} placeholder="Ceritakan singkat ide, tujuan, dan hasil visualnya..." maxLength={4000}/>
          <small>{description.length}/4000 karakter — tampil di bagian “Design Description”.</small>
        </div>
        <div className="toggle-group">
          <AutoGrowToggle checked={published} onChange={setPublished} title="Tayang di website" description="Matikan untuk menyimpan sebagai draft."/>
          <AutoGrowToggle checked={featured} onChange={setFeatured} title="Jadikan unggulan" description="Karya unggulan muncul di deretan pilihan atas."/>
        </div>
      </section>

      <div className="admin-form-actions">
        <button type="button" className="button secondary" onClick={onClose} disabled={saving}>Batal</button>
        <button type="submit" className="button primary" disabled={saving || busyRow !== null}>
          {saving ? <><Loader2 size={17} className="spin"/> Menyimpan...</> : project ? "Simpan perubahan" : "Terbitkan karya"}
        </button>
      </div>
    </form>
  );
}

function CertificateForm({ certificate, onClose, onSaved }: { certificate: Certificate | null; onClose: () => void; onSaved: (saved: Certificate) => void }) {
  const [title, setTitle] = useState(certificate?.title || "");
  const [issuer, setIssuer] = useState(certificate?.issuer || "");
  const [date, setDate] = useState(certificate?.date || "");
  const [image, setImage] = useState(certificate?.image || "");
  const [published, setPublished] = useState(certificate?.published ?? true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setError("");
    setUploading(true);
    const result = await postUpload(file);
    setUploading(false);
    if (result.url) { setImage(result.url); notify("Gambar sertifikat berhasil diunggah ✦"); }
    else { if (result.expired) onClose(); setError(result.error || "Gagal mengunggah gambar."); }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!title.trim()) { setError("Judul sertifikat wajib diisi."); return; }
    if (!image.trim()) { setError("Gambar sertifikat wajib diisi — unggah berkas atau tempel URL."); return; }
    if (!/^\/[A-Za-z0-9/_\-.%]+$/.test(image.trim()) && !/^https?:\/\/[^\s"'<>]+$/i.test(image.trim())) {
      setError("URL gambar harus diawali / (aset lokal) atau http(s):// — atau gunakan tombol Unggah.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: certificate?.id, title: title.trim(), issuer: issuer.trim(), date: date.trim(), image: image.trim(), published }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { onClose(); window.location.reload(); return; }
      if (!response.ok) { setError(data.error || "Gagal menyimpan sertifikat. Coba lagi."); return; }
      onSaved(data.certificate as Certificate);
    } catch {
      setError("Koneksi terputus saat menyimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      {error && <div className="admin-error" role="alert">{error}</div>}
      <section className="form-section">
        <h3 className="form-section-title"><span>01</span> Detail sertifikat</h3>
        <div className="form-field">
          <label htmlFor="cf-title">Judul sertifikat <em>*</em></label>
          <input id="cf-title" value={title} onChange={event => setTitle(event.target.value)} placeholder="Contoh: Sertifikat Pelatihan Desain Grafis" maxLength={200} autoFocus/>
        </div>
        <div className="form-grid-2">
          <div className="form-field">
            <label htmlFor="cf-issuer">Penerbit</label>
            <input id="cf-issuer" value={issuer} onChange={event => setIssuer(event.target.value)} placeholder="Nama lembaga / penyelenggara" maxLength={200}/>
          </div>
          <div className="form-field">
            <label htmlFor="cf-date">Tanggal / tahun</label>
            <input id="cf-date" value={date} onChange={event => setDate(event.target.value)} placeholder="2025 atau Feb 2025" maxLength={80}/>
          </div>
        </div>
      </section>
      <section className="form-section">
        <h3 className="form-section-title"><span>02</span> Gambar sertifikat <em>*</em></h3>
        <div className="cert-upload">
          <div className="cert-upload-preview">
            {image ? <img src={image} alt="Pratinjau sertifikat"/> : <span><ImagePlus size={26}/>Belum ada gambar</span>}
          </div>
          <div className="cert-upload-fields">
            <label className={"admin-upload-btn" + (uploading ? " is-busy" : "")}>
              {uploading ? <Loader2 size={15} className="spin"/> : <Upload size={15}/>}
              {uploading ? "Mengunggah..." : "Unggah gambar"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={uploading} onChange={event => { void handleUpload(event.target.files?.[0]); event.target.value = ""; }}/>
            </label>
            <div className="media-url">
              <Link2 size={15}/>
              <input value={image} onChange={event => setImage(event.target.value)} placeholder="/assets/sertifikat.webp atau https://..." aria-label="URL gambar sertifikat"/>
            </div>
            <p className="form-hint">Format JPG, PNG, WEBP, GIF, atau AVIF. Maksimal 4 MB.</p>
          </div>
        </div>
      </section>
      <section className="form-section">
        <h3 className="form-section-title"><span>03</span> Publikasi</h3>
        <AutoGrowToggle checked={published} onChange={setPublished} title="Tayang di halaman Certificates" description="Matikan untuk menyimpan sebagai draft."/>
      </section>
      <div className="admin-form-actions">
        <button type="button" className="button secondary" onClick={onClose} disabled={saving}>Batal</button>
        <button type="submit" className="button primary" disabled={saving || uploading}>
          {saving ? <><Loader2 size={17} className="spin"/> Menyimpan...</> : certificate ? "Simpan perubahan" : "Terbitkan sertifikat"}
        </button>
      </div>
    </form>
  );
}

export function AdminForm({ target, onClose, onSaved }: {
  target: FormTarget;
  onClose: () => void;
  onSaved: (target: FormTarget, saved: Project | Certificate) => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const isProject = target.kind === "project";
  const heading = isProject
    ? (target.project ? "Edit karya" : "Tambah karya baru")
    : (target.certificate ? "Edit sertifikat" : "Tambah sertifikat baru");

  return (
    <div className="admin-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="admin-modal" role="dialog" aria-modal="true" aria-label={heading}>
        <header className="admin-modal-head">
          <div>
            <span className="admin-modal-tag">{isProject ? "✦ PORTOFOLIO" : "✦ CERTIFICATE"}</span>
            <h2>{heading}</h2>
          </div>
          <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Tutup formulir"><X size={20}/></button>
        </header>
        <div className="admin-modal-body">
          {isProject && target.kind === "project"
            ? <ProjectForm project={target.project} onClose={onClose} onSaved={saved => onSaved(target, saved)}/>
            : target.kind === "certificate" && <CertificateForm certificate={target.certificate} onClose={onClose} onSaved={saved => onSaved(target, saved)}/>}
        </div>
      </div>
    </div>
  );
}
