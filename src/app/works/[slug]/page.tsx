import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navigation } from "@/components/Navigation";
import { ProjectDetail } from "@/components/ProjectDetail";
import { Footer } from "@/components/Sections";
import { getProfile, getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find(item => item.slug === slug && item.published);
  return project
    ? {
        title: project.title,
        description: project.description || project.category + " by Callista Kushermyla",
        openGraph: { title: project.title, description: project.description || project.category },
      }
    : { title: "Project not found" };
}

export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  const [projects, profile] = await Promise.all([getProjects(), getProfile()]);
  const published = projects.filter(item => item.published);
  const index = published.findIndex(item => item.slug === slug);
  if (index === -1) notFound();
  const project = published[index];
  const prev = index > 0 ? published[index - 1] : null;
  const next = index < published.length - 1 ? published[index + 1] : null;

  return (
    <>
      <Navigation detail/>
      <main id="main">
        <ProjectDetail project={project} prev={prev} next={next}/>
      </main>
      <Footer profile={profile} detail/>
    </>
  );
}
