import type { Project } from "./types";

type CollectionInput = { organization?: string; source?: string; category?: string };

export const collections = [
  { id: "ossaga", label: "OSIS SMAN 3 Blitar (OSSAGA)", match: (p: CollectionInput) => /OSIS SMAN 3 Blitar|OSSAGA/i.test(p.organization || "") },
  { id: "himo", label: "HIMO SMA Blitar Raya", match: (p: CollectionInput) => /HIMO/i.test(p.organization || "") },
  { id: "campus-expo", label: "Campus Expo SMAN 3 Blitar", match: (p: CollectionInput) => /Campus Expo/i.test(p.organization || "") },
  { id: "pl-fm", label: "UKM Radio PL FM Politeknik Negeri Malang", match: (p: CollectionInput) => /PL FM/i.test(p.organization || "") },
  { id: "request", label: "Design by Request", match: (p: CollectionInput) => p.source === "Personal Commission" || p.category === "Design by Request" },
  { id: "other", label: "Other Events", match: (p: CollectionInput) => !/OSIS SMAN 3 Blitar|OSSAGA|HIMO|Campus Expo|PL FM/i.test(p.organization || "") && p.source !== "Personal Commission" && p.category !== "Design by Request" },
] as const;

export function normalizeProjects(projects: Project[]): Project[] {
  return projects
    .filter(p => p.slug !== "himo-id-card-pengurus-himo-sma-blitar-raya-2")
    .map(p => ({
      ...p,
      title: p.title.replace(/Independent Design(?: Projects)?/gi, "Design by Request"),
      media: p.media.map(m => ({ ...m, alt: (m.alt || "").replace(/Independent Design(?: Projects)?/gi, "Design by Request") })),
      category: (p.category as string) === "Independent Design Projects" ? "Design by Request" : p.category,
      source: p.source === "Independent Design" ? "Design by Request" : p.source,
    }));
}
