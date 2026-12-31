import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { WorksPreview } from "@/components/WorksPreview";
import { CertificatesPreview } from "@/components/CertificatesPreview";
import { About, Journey, Contact, Footer } from "@/components/Sections";
import { SeamMarquee } from "@/components/SeamMarquee";
import { getCertificates, getProfile, getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [profile, projects, certificates] = await Promise.all([getProfile(), getProjects(), getCertificates()]);
  const published = projects.filter(project => project.published);
  const stats = {
    works: published.length,
    fields: new Set(published.map(project => project.category)).size,
    ventures: new Set(published.map(project => project.organization).filter(Boolean)).size || profile.experiences.length,
  };
  return (
    <>
      <Navigation/>
      <main id="main" className="home-main">
        <Hero profile={profile} stats={stats}/>
        <SeamMarquee tone="pink"/>
        <About profile={profile} worksCount={published.length}/>
        <SeamMarquee tone="sky" flip/>
        <Journey profile={profile} projects={published}/>
        <SeamMarquee tone="yellow"/>
        <WorksPreview projects={published}/>
        <SeamMarquee tone="peach" flip/>
        <CertificatesPreview certificates={certificates}/>
        <SeamMarquee tone="mint"/>
        <Contact profile={profile}/>
        <SeamMarquee tone="pink" flip/>
      </main>
      <Footer profile={profile}/>
    </>
  );
}
