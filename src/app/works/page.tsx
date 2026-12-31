import type { Metadata } from "next";
import { WorksView } from "@/components/WorksView";
import { getProfile, getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Works",
  description: "Explore the full archive of graphic design, visual content, and creative projects by Callista Kushermyla.",
};

export default async function WorksPage() {
  const [profile, projects] = await Promise.all([getProfile(), getProjects()]);
  return <WorksView profile={profile} projects={projects.filter(project => project.published)}/>;
}
