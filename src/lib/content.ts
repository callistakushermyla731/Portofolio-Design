import { createClient } from "next-sanity";
import { defaultProfile } from "@/config/profile";
import type { Profile, Project } from "@/lib/types";
import seed from "@/data/projects.json";
import { getDatabase } from "@/lib/database";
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
    const rows = await db`select id, slug, published, sort_order, data from portfolio.projects where published = true order by sort_order asc, id asc`;
    return rows.map(row => ({...row.data, id:row.id, slug:row.slug, published:row.published, order:row.sort_order}) as Project);
  }
  if (!client) return seed as Project[];
  return client.fetch<Project[]>(projectQuery);
}
export async function getProfile(): Promise<Profile> {
  const db = getDatabase();
  if (db) {
    const rows = await db`select data from portfolio.site_profile where id = 'site' limit 1`;
    return rows[0] ? rows[0].data as Profile : defaultProfile;
  }
  if (!client) return defaultProfile;
  const profile = await client.fetch<Profile | null>(`*[_type == "siteProfile" && !(_id in path("drafts.**"))][0]{
    name, profession, intro, about, education, interests, skills, tools, socials, "photo":photo.asset->url,
    experiences[]{name, year, role, description, projectSlugs, "documentation":documentation[].asset->url}
  }`);
  return profile ? {...defaultProfile, ...Object.fromEntries(Object.entries(profile).filter(([,v])=>v != null))} as Profile : defaultProfile;
}
