import { defaultProfile } from "@/config/profile";
import type { Certificate, Profile, Project } from "@/lib/types";
import seed from "@/data/projects.json";
import certificateSeed from "@/data/certificates.json";
import { normalizeCertificateRow } from "@/lib/admin";
import { getDatabase } from "@/lib/database";
import { normalizeProjects as normalizeCollectionProjects } from "@/lib/collections";

const QUERY_TIMEOUT_MS = 4000;

function withTimeout<T>(query: PromiseLike<T>, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} query timed out after ${QUERY_TIMEOUT_MS}ms`)), QUERY_TIMEOUT_MS);
    query.then(value => { clearTimeout(timer); resolve(value); }, error => { clearTimeout(timer); reject(error); });
  });
}

function normalizeProjects(projects: Project[]): Project[] {
  return normalizeCollectionProjects(projects).map(p => {
    const bundled = (seed as Project[]).find(item => item.slug === p.slug || item.title === p.title);
    const context = p.organization ? ` for ${p.organization}` : "";
    return {...p, description: p.description?.trim() || bundled?.description ||
      `${p.title} is a ${p.category.toLowerCase()} piece${context} presented in this portfolio.`};
  });
}

export async function getProjects(): Promise<Project[]> {
  const db = getDatabase();
  if (db) {
    try {
      const rows = await withTimeout(db`select id, slug, published, sort_order, data from portfolio.projects where published = true order by sort_order asc, id asc`, "projects");
      return normalizeProjects(rows.map(row => ({...row.data, id:row.id, slug:row.slug, published:row.published, order:row.sort_order}) as Project));
    } catch (error) {
      console.error("Portfolio database unavailable; using bundled projects:", error);
      return normalizeProjects(seed as Project[]);
    }
  }
  return normalizeProjects(seed as Project[]);
}

export async function getCertificates(): Promise<Certificate[]> {
  const db = getDatabase();
  if (db) {
    try {
      const rows = await withTimeout(db`select id, published, sort_order, data from portfolio.certificates where published = true order by sort_order asc, id asc`, "certificates");
      return rows.map(row => normalizeCertificateRow(row as Record<string, unknown>));
    } catch (error) {
      console.error("Portfolio database unavailable; using bundled certificates:", error);
    }
  }
  return (certificateSeed as Certificate[])
    .filter(c => c.published !== false)
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100));
}

export async function getProfile(): Promise<Profile> {
  let profile: Profile = defaultProfile;
  const db = getDatabase();
  if (db) {
    try {
      const rows = await withTimeout(db`select data from portfolio.site_profile where id = 'site' limit 1`, "profile");
      profile = rows[0] ? rows[0].data as Profile : defaultProfile;
    } catch (error) {
      console.error("Portfolio database unavailable; using bundled profile:", error);
    }
  }
  const socials = {...profile.socials};
  for (const key of ["instagram", "tiktok", "whatsapp", "email"] as const) {
    if (socials[key]?.toLowerCase() === defaultProfile.socials[key].toLowerCase() ||
      (key === "instagram" && /\/kushermyla(?:a)?(?:[/?]|$)/i.test(socials[key] || "")) ||
      (key === "tiktok" && /\/@kushermyla(?:[/?]|$)/i.test(socials[key] || ""))) {
      socials[key] = defaultProfile.socials[key];
    }
  }
  const experiences = profile.experiences.map(e => {
    const name = e.name.toLowerCase();
    if (name.includes("pl fm") && e.year === "2025") return {...e, year:"2025/2026"};
    if (name.includes("himo") && e.role === "Koordinator Sie Publikasi, Dekorasi, dan Dokumentasi")
      return {...e, role:"Koordinator Departemen Teknologi, Informasi, dan Komunikasi"};
    if ((name.includes("ossaga") || name.includes("osis sman 3 blitar")) && e.role === "Anggota Sie Publikasi, Dekorasi, dan Dokumentasi")
      return {...e, role:"Anggota Sie Teknologi, Informasi, dan Desain Grafis"};
    return e;
  });
  return {...profile, socials, experiences};
}
