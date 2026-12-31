import { createClient } from "next-sanity";
import { defaultProfile } from "@/config/profile";
import type { Certificate, Profile, Project } from "@/lib/types";
import seed from "@/data/projects.json";
import certificateSeed from "@/data/certificates.json";
import { normalizeCertificateRow } from "@/lib/admin";
import { getDatabase } from "@/lib/database";
import { normalizeProjects as normalizeCollectionProjects } from "@/lib/collections";
function normalizeProjects(projects: Project[]): Project[] {
  return normalizeCollectionProjects(projects).map(p => {
    const bundled = (seed as Project[]).find(item => item.slug === p.slug || item.title === p.title);
    const context = p.organization ? ` for ${p.organization}` : "";
    return {...p, description: p.description?.trim() || bundled?.description ||
      `${p.title} is a ${p.category.toLowerCase()} piece${context} presented in this portfolio.`};
  });
}
export const sanityConfigured = Boolean(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID);
const client = sanityConfigured ? createClient({
  projectId:process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset:process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion:"2025-02-19", useCdn:false, perspective:"published",
}) : null;
const projectQuery = `*[_type == "project" && published == true && !(_id in path("drafts.**"))] | order(order asc) {
  "id":_id, title, "slug":slug.current, category, source, organization, year, role, tools,
  description, objective, process, result, featured, published, order,
  "media":media[]{alt, "src":coalesce(image.asset->url, video.asset->url), "poster":poster.asset->url, "kind":select(defined(video.asset) => "video", "image")}
}`;
export async function getProjects(): Promise<Project[]> {
  const db = getDatabase();
  if (db) {
    try {
      const rows = await db`select id, slug, published, sort_order, data from portfolio.projects where published = true order by sort_order asc, id asc`;
      return normalizeProjects(rows.map(row => ({...row.data, id:row.id, slug:row.slug, published:row.published, order:row.sort_order}) as Project));
    } catch (error) {
      console.error("Portfolio database unavailable; using bundled projects:", error);
      return normalizeProjects(seed as Project[]);
    }
  }
  if (!client) return normalizeProjects(seed as Project[]);
  return normalizeProjects(await client.fetch<Project[]>(projectQuery));
}
export async function getCertificates(): Promise<Certificate[]> {
  const db = getDatabase();
  if (db) {
    try {
      const rows = await db`select id, published, sort_order, data from portfolio.certificates where published = true order by sort_order asc, id asc`;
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
      const rows = await db`select data from portfolio.site_profile where id = 'site' limit 1`;
      profile = rows[0] ? rows[0].data as Profile : defaultProfile;
    } catch (error) {
      console.error("Portfolio database unavailable; using bundled profile:", error);
    }
  } else if (client) {
    const published = await client.fetch<Profile | null>(`*[_type == "siteProfile" && !(_id in path("drafts.**"))][0]{
      name, profession, intro, about, education, interests, skills, tools, socials, "photo":photo.asset->url,
      experiences[]{name, year, role, description, projectSlugs, "documentation":documentation[].asset->url}
    }`);
    if (published) profile = {...defaultProfile, ...Object.fromEntries(Object.entries(published).filter(([,v])=>v != null))} as Profile;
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
